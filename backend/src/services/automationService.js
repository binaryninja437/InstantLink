/**
 * Automation Service
 * Handles keyword matching and DM sending logic
 */

const Fuse = require('fuse.js');
const { prisma } = require('../utils/database');
const logger = require('../utils/logger');
const instagramService = require('./instagramService');
const dmQueueService = require('./dmQueueService');

/**
 * Process an incoming comment and trigger automations
 */
exports.processComment = async ({ instagramAccount, commentId, commentText, commenterId, commenterUsername, mediaId }) => {
  try {
    logger.info('Processing comment for automation', {
      accountId: instagramAccount.id,
      commentText: commentText.substring(0, 100),
      mediaId
    });

    // Get all active automations for this account
    let automations = instagramAccount.automations;

    // If we have a mediaId, filter to matching automations
    if (mediaId) {
      const post = await prisma.instagramPost.findUnique({
        where: { instagramMediaId: mediaId }
      });

      if (post) {
        automations = automations.filter(auto => {
          return auto.targetType === 'ALL_POSTS' || 
                 auto.instagramPostId === post.id ||
                 auto.targetType === 'NEXT_POST';
        });
      }
    }

    // Check each automation for keyword matches
    for (const automation of automations) {
      const matchResult = matchKeywords(commentText, automation.keywords, automation.useFuzzyMatch);

      if (matchResult.matched) {
        logger.info('Keyword matched!', {
          automationId: automation.id,
          keyword: matchResult.keyword,
          score: matchResult.score
        });

        // Check if we already sent a DM to this user for this automation today
        const existingDm = await prisma.dmLog.findFirst({
          where: {
            automationId: automation.id,
            contact: {
              instagramUserId: commenterId
            },
            triggeredAt: {
              gte: new Date(Date.now() - 24 * 60 * 60 * 1000)
            },
            status: {
              in: ['SENT', 'DELIVERED', 'QUEUED', 'SENDING']
            }
          }
        });

        if (existingDm) {
          logger.info('Already sent DM to this user in last 24h, skipping');
          continue;
        }

        // Queue the DM
        await queueDmForComment({
          automation,
          instagramAccount,
          commentId,
          commentText,
          commenterId,
          commenterUsername,
          matchedKeyword: matchResult.keyword
        });

        break;
      }
    }
  } catch (error) {
    logger.error('Error processing comment:', error);
    throw error;
  }
};

/**
 * Match keywords against comment text
 */
function matchKeywords(commentText, keywords, useFuzzyMatch = true) {
  const normalizedComment = commentText.toLowerCase().trim();

  // First, try exact matching
  for (const keyword of keywords) {
    const normalizedKeyword = keyword.toLowerCase().trim();
    const wordBoundaryRegex = new RegExp(`\\b${escapeRegex(normalizedKeyword)}\\b`, 'i');
    if (wordBoundaryRegex.test(normalizedComment)) {
      return { matched: true, keyword, score: 1.0, method: 'exact' };
    }
  }

  if (!useFuzzyMatch) {
    return { matched: false };
  }

  // Fuzzy matching using Fuse.js
  const commentWords = normalizedComment
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 2);

  const fuse = new Fuse(commentWords, {
    threshold: 0.4,
    distance: 100,
    minMatchCharLength: 3
  });

  for (const keyword of keywords) {
    const normalizedKeyword = keyword.toLowerCase().trim();
    const results = fuse.search(normalizedKeyword);
    
    if (results.length > 0 && results[0].score < 0.4) {
      return {
        matched: true,
        keyword,
        score: 1 - results[0].score,
        method: 'fuzzy',
        matchedWord: results[0].item
      };
    }
  }

  return { matched: false };
}

/**
 * Queue a DM to be sent
 */
async function queueDmForComment({ automation, instagramAccount, commentId, commentText, commenterId, commenterUsername, matchedKeyword }) {
  try {
    const contact = await prisma.contact.upsert({
      where: {
        userId_instagramUserId: {
          userId: instagramAccount.userId,
          instagramUserId: commenterId
        }
      },
      create: {
        userId: instagramAccount.userId,
        instagramUserId: commenterId,
        username: commenterUsername
      },
      update: {
        username: commenterUsername,
        lastInteractionAt: new Date(),
        interactionCount: { increment: 1 }
      }
    });

    let dmMessage = automation.dmMessage;
    
    const user = await prisma.user.findUnique({
      where: { id: instagramAccount.userId }
    });

    if (user.plan === 'FREE') {
      dmMessage += '\n\n(Sent via InstantLink)';
    }

    const dmLog = await prisma.dmLog.create({
      data: {
        userId: instagramAccount.userId,
        instagramAccountId: instagramAccount.id,
        automationId: automation.id,
        contactId: contact.id,
        triggerType: 'COMMENT',
        triggerKeyword: matchedKeyword,
        commentText,
        commentId,
        dmMessage,
        dmLink: automation.dmLink,
        status: 'QUEUED'
      }
    });

    await prisma.automation.update({
      where: { id: automation.id },
      data: { triggerCount: { increment: 1 } }
    });

    await dmQueueService.addToQueue({
      dmLogId: dmLog.id,
      instagramAccountId: instagramAccount.id,
      pageId: instagramAccount.facebookPageId,
      accessToken: instagramAccount.accessToken,
      recipientId: commenterId,
      message: dmMessage,
      link: automation.dmLink,
      buttonText: automation.buttonText,
      includeButton: automation.includeButton
    });

    if (automation.publicReply) {
      try {
        await instagramService.replyToComment(
          instagramAccount.accessToken,
          commentId,
          automation.publicReply
        );
      } catch (error) {
        logger.warn('Failed to post public reply:', error.message);
      }
    }

    logger.info('DM queued successfully', { dmLogId: dmLog.id, recipient: commenterUsername });
    return dmLog;
  } catch (error) {
    logger.error('Error queueing DM:', error);
    throw error;
  }
}

function escapeRegex(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

exports.testKeywordMatch = (commentText, keywords, useFuzzyMatch = true) => {
  return matchKeywords(commentText, keywords, useFuzzyMatch);
};
