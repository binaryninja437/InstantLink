/**
 * Webhook Controller
 * Handles incoming Meta webhooks for Instagram
 */

const crypto = require('crypto');
const { prisma } = require('../utils/database');
const logger = require('../utils/logger');
const automationService = require('../services/automationService');

/**
 * Verify webhook (Meta sends GET request to verify)
 */
exports.verifyWebhook = async (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  logger.info('Webhook verification request received', { mode, token: token?.substring(0, 10) + '...' });

  if (mode === 'subscribe' && token === process.env.META_WEBHOOK_VERIFY_TOKEN) {
    logger.info('Webhook verified successfully');
    return res.status(200).send(challenge);
  }

  logger.warn('Webhook verification failed');
  res.status(403).send('Verification failed');
};

/**
 * Verify webhook signature from Meta
 */
const verifySignature = (req) => {
  const signature = req.headers['x-hub-signature-256'];
  if (!signature) {
    return false;
  }

  const expectedSignature = 'sha256=' + crypto
    .createHmac('sha256', process.env.META_APP_SECRET)
    .update(req.body)
    .digest('hex');

  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  );
};

/**
 * Handle incoming webhook events
 */
exports.handleWebhook = async (req, res) => {
  try {
    // Verify signature (req.body is raw buffer from express.raw())
    if (process.env.NODE_ENV === 'production' && !verifySignature(req)) {
      logger.warn('Invalid webhook signature');
      return res.status(401).send('Invalid signature');
    }

    // Parse the JSON body
    const body = JSON.parse(req.body.toString());

    // Log webhook for debugging
    await prisma.webhookLog.create({
      data: {
        eventType: body.object || 'unknown',
        payload: body,
        processed: false
      }
    });

    logger.info('Webhook received', { object: body.object, entryCount: body.entry?.length });

    // Always respond quickly to Meta (they expect 200 within 20 seconds)
    res.status(200).send('EVENT_RECEIVED');

    // Process events asynchronously
    if (body.object === 'instagram') {
      processInstagramEvents(body.entry || []);
    } else if (body.object === 'page') {
      processPageEvents(body.entry || []);
    }
  } catch (error) {
    logger.error('Webhook handling error:', error);
    res.status(200).send('EVENT_RECEIVED'); // Still send 200 to prevent retries
  }
};

/**
 * Process Instagram-specific webhook events
 */
async function processInstagramEvents(entries) {
  for (const entry of entries) {
    const instagramAccountId = entry.id;
    const changes = entry.changes || [];
    const messaging = entry.messaging || [];

    // Handle comment events
    for (const change of changes) {
      if (change.field === 'comments') {
        await handleCommentEvent(instagramAccountId, change.value);
      } else if (change.field === 'mentions') {
        await handleMentionEvent(instagramAccountId, change.value);
      }
    }

    // Handle messaging events
    for (const message of messaging) {
      await handleMessagingEvent(instagramAccountId, message);
    }
  }
}

/**
 * Process Page webhook events (for messaging)
 */
async function processPageEvents(entries) {
  for (const entry of entries) {
    const pageId = entry.id;
    const messaging = entry.messaging || [];

    for (const message of messaging) {
      // Check if this is an Instagram message
      if (message.sender?.id && message.recipient?.id) {
        await handleMessagingEvent(pageId, message);
      }
    }
  }
}

/**
 * Handle comment events
 */
async function handleCommentEvent(instagramAccountId, commentData) {
  try {
    logger.info('Processing comment event', { 
      instagramAccountId, 
      commentId: commentData.id,
      text: commentData.text?.substring(0, 50)
    });

    // Only process new comments (not edits or deletes)
    if (commentData.verb !== 'add') {
      return;
    }

    // Find the Instagram account in our database
    const instagramAccount = await prisma.instagramAccount.findUnique({
      where: { instagramId: instagramAccountId },
      include: {
        user: true,
        automations: {
          where: { isActive: true }
        }
      }
    });

    if (!instagramAccount) {
      logger.warn('Instagram account not found for webhook', { instagramAccountId });
      return;
    }

    // Check if we have any active automations
    if (instagramAccount.automations.length === 0) {
      return;
    }

    // Get commenter info
    const commenterId = commentData.from?.id;
    const commenterUsername = commentData.from?.username;
    const commentText = commentData.text;
    const mediaId = commentData.media?.id;

    if (!commenterId || !commentText) {
      return;
    }

    // Process through automation service
    await automationService.processComment({
      instagramAccount,
      commentId: commentData.id,
      commentText,
      commenterId,
      commenterUsername,
      mediaId
    });
  } catch (error) {
    logger.error('Error handling comment event:', error);
  }
}

/**
 * Handle story mention events
 */
async function handleMentionEvent(instagramAccountId, mentionData) {
  try {
    logger.info('Processing mention event', { instagramAccountId, mentionId: mentionData.id });

    // Find the Instagram account
    const instagramAccount = await prisma.instagramAccount.findUnique({
      where: { instagramId: instagramAccountId },
      include: {
        automations: {
          where: { 
            isActive: true,
            // Could filter for story-specific automations here
          }
        }
      }
    });

    if (!instagramAccount) {
      return;
    }

    // TODO: Handle story mention automation
    // For MVP, we'll focus on comments first
  } catch (error) {
    logger.error('Error handling mention event:', error);
  }
}

/**
 * Handle messaging events (DMs, postbacks)
 */
async function handleMessagingEvent(accountId, messageData) {
  try {
    const senderId = messageData.sender?.id;
    const messageText = messageData.message?.text;

    logger.info('Processing messaging event', { 
      accountId, 
      senderId,
      hasText: !!messageText 
    });

    // Handle postbacks (button clicks)
    if (messageData.postback) {
      await handlePostback(accountId, senderId, messageData.postback);
      return;
    }

    // Handle regular messages
    if (messageText) {
      // TODO: Implement keyword-based DM responses
      // For MVP, focus on comment-triggered DMs
    }
  } catch (error) {
    logger.error('Error handling messaging event:', error);
  }
}

/**
 * Handle postback (button click) events
 */
async function handlePostback(accountId, senderId, postback) {
  try {
    const payload = postback.payload;
    
    logger.info('Postback received', { accountId, senderId, payload });

    // Track click analytics
    if (payload.startsWith('LINK_CLICK:')) {
      const dmLogId = payload.replace('LINK_CLICK:', '');
      await prisma.dmLog.update({
        where: { id: dmLogId },
        data: { clickedAt: new Date() }
      });
    }
  } catch (error) {
    logger.error('Error handling postback:', error);
  }
}

/**
 * Get webhook status (for debugging)
 */
exports.getStatus = async (req, res) => {
  try {
    // Get recent webhook logs
    const recentLogs = await prisma.webhookLog.findMany({
      orderBy: { receivedAt: 'desc' },
      take: 10,
      select: {
        id: true,
        eventType: true,
        processed: true,
        error: true,
        receivedAt: true,
        processedAt: true
      }
    });

    // Get counts
    const [totalCount, processedCount, errorCount] = await Promise.all([
      prisma.webhookLog.count(),
      prisma.webhookLog.count({ where: { processed: true } }),
      prisma.webhookLog.count({ where: { error: { not: null } } })
    ]);

    res.json({
      success: true,
      data: {
        status: 'active',
        verifyToken: process.env.META_WEBHOOK_VERIFY_TOKEN ? 'configured' : 'missing',
        stats: {
          total: totalCount,
          processed: processedCount,
          errors: errorCount
        },
        recentLogs
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
