/**
 * DM Queue Service
 * Handles rate-limited DM sending using Bull queue
 * Instagram limit: 200 DMs per hour per account
 */

const Queue = require('bull');
const { prisma } = require('../utils/database');
const logger = require('../utils/logger');
const instagramService = require('./instagramService');

// Redis connection URL
const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

// Create the queue
const dmQueue = new Queue('dm-sending', REDIS_URL, {
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 5000 // Start with 5 second delay
    },
    removeOnComplete: 100, // Keep last 100 completed jobs
    removeOnFail: 500 // Keep last 500 failed jobs for debugging
  }
});

// Rate limiting: 200 DMs per hour = ~3.3 DMs per minute
// We'll be conservative and do 150/hour = 2.5/minute
const DMS_PER_HOUR = 150;
const DELAY_BETWEEN_DMS = Math.ceil(3600000 / DMS_PER_HOUR); // ~24 seconds

// Track DMs sent per account per hour
const accountDmCounts = new Map();

/**
 * Add a DM to the queue
 */
exports.addToQueue = async ({ dmLogId, instagramAccountId, pageId, accessToken, recipientId, message, link, buttonText, includeButton }) => {
  try {
    // Calculate delay based on account's recent DM count
    const delay = calculateDelay(instagramAccountId);

    const job = await dmQueue.add({
      dmLogId,
      instagramAccountId,
      pageId,
      accessToken,
      recipientId,
      message,
      link,
      buttonText,
      includeButton
    }, {
      delay,
      jobId: `dm-${dmLogId}` // Prevent duplicates
    });

    logger.info('DM added to queue', { 
      jobId: job.id, 
      dmLogId, 
      delay: `${delay}ms`,
      recipientId 
    });

    return job;
  } catch (error) {
    logger.error('Error adding DM to queue:', error);
    throw error;
  }
};

/**
 * Calculate delay for next DM based on rate limits
 */
function calculateDelay(instagramAccountId) {
  const now = Date.now();
  const hourAgo = now - 3600000;
  
  // Get or initialize account tracking
  if (!accountDmCounts.has(instagramAccountId)) {
    accountDmCounts.set(instagramAccountId, []);
  }

  const timestamps = accountDmCounts.get(instagramAccountId);
  
  // Remove timestamps older than 1 hour
  const recentTimestamps = timestamps.filter(ts => ts > hourAgo);
  accountDmCounts.set(instagramAccountId, recentTimestamps);

  // If we're approaching the limit, add delay
  if (recentTimestamps.length >= DMS_PER_HOUR) {
    // Calculate when the oldest DM will "expire" from the hour window
    const oldestTimestamp = Math.min(...recentTimestamps);
    const waitTime = oldestTimestamp + 3600000 - now + 1000; // +1s buffer
    return Math.max(waitTime, DELAY_BETWEEN_DMS);
  }

  // Normal delay between DMs
  const lastTimestamp = recentTimestamps.length > 0 
    ? Math.max(...recentTimestamps) 
    : now - DELAY_BETWEEN_DMS;
  
  const nextAllowedTime = lastTimestamp + DELAY_BETWEEN_DMS;
  const delay = Math.max(0, nextAllowedTime - now);

  // Record this planned send time
  recentTimestamps.push(now + delay);

  return delay;
}

/**
 * Process DM jobs
 */
dmQueue.process(async (job) => {
  const { dmLogId, instagramAccountId, pageId, accessToken, recipientId, message, link, buttonText, includeButton } = job.data;

  logger.info('Processing DM job', { jobId: job.id, dmLogId });

  try {
    // Update status to SENDING
    await prisma.dmLog.update({
      where: { id: dmLogId },
      data: { status: 'SENDING' }
    });

    let result;

    // Send with or without link button
    if (link && includeButton) {
      result = await instagramService.sendMessageWithLink(
        accessToken,
        pageId,
        recipientId,
        message,
        link,
        buttonText || 'Get Link'
      );
    } else {
      // If there's a link but no button, append it to the message
      const finalMessage = link ? `${message}\n\n${link}` : message;
      result = await instagramService.sendDirectMessage(
        accessToken,
        pageId,
        recipientId,
        finalMessage
      );
    }

    // Update status to SENT
    await prisma.dmLog.update({
      where: { id: dmLogId },
      data: { 
        status: 'SENT',
        sentAt: new Date()
      }
    });

    // Update user's DM count
    const dmLog = await prisma.dmLog.findUnique({
      where: { id: dmLogId },
      select: { userId: true, automationId: true }
    });

    if (dmLog) {
      await prisma.user.update({
        where: { id: dmLog.userId },
        data: { dmsSentThisMonth: { increment: 1 } }
      });

      // Update automation stats
      if (dmLog.automationId) {
        await prisma.automation.update({
          where: { id: dmLog.automationId },
          data: { dmsSentCount: { increment: 1 } }
        });
      }
    }

    logger.info('DM sent successfully', { jobId: job.id, dmLogId, messageId: result.messageId });

    return result;
  } catch (error) {
    logger.error('Error sending DM:', { jobId: job.id, dmLogId, error: error.message });

    // Check if it's a rate limit error
    const isRateLimit = error.message.includes('Rate limit') || 
                        error.message.includes('too many');

    // Update status
    await prisma.dmLog.update({
      where: { id: dmLogId },
      data: { 
        status: isRateLimit ? 'RATE_LIMITED' : 'FAILED',
        errorMessage: error.message
      }
    });

    // If rate limited, throw to trigger retry with backoff
    if (isRateLimit) {
      throw error;
    }

    // For other errors, we might not want to retry
    if (error.message.includes('Cannot message this user')) {
      // Don't retry - user has blocked or window closed
      return { success: false, reason: error.message };
    }

    throw error;
  }
});

/**
 * Event handlers for monitoring
 */
dmQueue.on('completed', (job, result) => {
  logger.debug('DM job completed', { jobId: job.id });
});

dmQueue.on('failed', (job, err) => {
  logger.error('DM job failed', { 
    jobId: job.id, 
    error: err.message,
    attempts: job.attemptsMade 
  });
});

dmQueue.on('stalled', (job) => {
  logger.warn('DM job stalled', { jobId: job.id });
});

/**
 * Get queue statistics
 */
exports.getQueueStats = async () => {
  const [waiting, active, completed, failed, delayed] = await Promise.all([
    dmQueue.getWaitingCount(),
    dmQueue.getActiveCount(),
    dmQueue.getCompletedCount(),
    dmQueue.getFailedCount(),
    dmQueue.getDelayedCount()
  ]);

  return {
    waiting,
    active,
    completed,
    failed,
    delayed,
    total: waiting + active + delayed
  };
};

/**
 * Get pending jobs for an account
 */
exports.getPendingJobsForAccount = async (instagramAccountId) => {
  const jobs = await dmQueue.getJobs(['waiting', 'delayed', 'active']);
  return jobs.filter(job => job.data.instagramAccountId === instagramAccountId);
};

/**
 * Clear failed jobs
 */
exports.clearFailedJobs = async () => {
  await dmQueue.clean(0, 'failed');
  logger.info('Failed jobs cleared');
};

/**
 * Pause/Resume queue
 */
exports.pauseQueue = async () => {
  await dmQueue.pause();
  logger.info('DM queue paused');
};

exports.resumeQueue = async () => {
  await dmQueue.resume();
  logger.info('DM queue resumed');
};

/**
 * Graceful shutdown
 */
exports.shutdown = async () => {
  await dmQueue.close();
  logger.info('DM queue closed');
};

module.exports.dmQueue = dmQueue;
