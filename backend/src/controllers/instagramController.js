/**
 * Instagram Controller
 * Handles Instagram account and post management
 */

const { prisma } = require('../utils/database');
const { ApiError } = require('../middleware/errorHandler');
const logger = require('../utils/logger');
const instagramService = require('../services/instagramService');

/**
 * Get all connected Instagram accounts
 */
exports.getAccounts = async (req, res, next) => {
  try {
    const accounts = await prisma.instagramAccount.findMany({
      where: { userId: req.user.id },
      select: {
        id: true,
        instagramId: true,
        username: true,
        name: true,
        profilePictureUrl: true,
        followersCount: true,
        accountType: true,
        isActive: true,
        connectedAt: true,
        lastSyncAt: true,
        _count: {
          select: {
            automations: true,
            posts: true
          }
        }
      },
      orderBy: { connectedAt: 'desc' }
    });

    res.json({
      success: true,
      data: { accounts }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get specific account details
 */
exports.getAccountDetails = async (req, res, next) => {
  try {
    const account = await prisma.instagramAccount.findFirst({
      where: {
        id: req.params.accountId,
        userId: req.user.id
      },
      include: {
        automations: {
          select: {
            id: true,
            name: true,
            keywords: true,
            isActive: true,
            triggerCount: true,
            dmsSentCount: true
          }
        },
        _count: {
          select: { posts: true, dmLogs: true }
        }
      }
    });

    if (!account) {
      throw new ApiError(404, 'Instagram account not found');
    }

    // Remove sensitive data
    const { accessToken, ...safeAccount } = account;

    res.json({
      success: true,
      data: { account: safeAccount }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Sync Instagram account data
 */
exports.syncAccount = async (req, res, next) => {
  try {
    const account = await prisma.instagramAccount.findFirst({
      where: {
        id: req.params.accountId,
        userId: req.user.id
      }
    });

    if (!account) {
      throw new ApiError(404, 'Instagram account not found');
    }

    // Refresh account info from Instagram
    const accountInfo = await instagramService.getAccountInfo(account.accessToken);

    // Update account
    const updatedAccount = await prisma.instagramAccount.update({
      where: { id: account.id },
      data: {
        username: accountInfo.username,
        name: accountInfo.name,
        profilePictureUrl: accountInfo.profile_picture_url,
        followersCount: accountInfo.followers_count || 0,
        lastSyncAt: new Date()
      },
      select: {
        id: true,
        username: true,
        name: true,
        profilePictureUrl: true,
        followersCount: true,
        lastSyncAt: true
      }
    });

    // Sync recent posts
    const { media } = await instagramService.getMedia(account.accessToken, account.instagramId, 25);

    for (const item of media) {
      await prisma.instagramPost.upsert({
        where: { instagramMediaId: item.id },
        create: {
          instagramAccountId: account.id,
          instagramMediaId: item.id,
          mediaType: mapMediaType(item.media_type),
          caption: item.caption,
          mediaUrl: item.media_url,
          thumbnailUrl: item.thumbnail_url,
          permalink: item.permalink,
          commentsCount: item.comments_count || 0,
          likesCount: item.like_count || 0,
          postedAt: item.timestamp ? new Date(item.timestamp) : null
        },
        update: {
          caption: item.caption,
          commentsCount: item.comments_count || 0,
          likesCount: item.like_count || 0
        }
      });
    }

    logger.info('Instagram account synced', { accountId: account.id, postsCount: media.length });

    res.json({
      success: true,
      message: 'Account synced successfully',
      data: {
        account: updatedAccount,
        postsSynced: media.length
      }
    });
  } catch (error) {
    logger.error('Sync error:', error);
    
    // Check if token is expired
    if (error.message.includes('token') || error.message.includes('Session')) {
      await prisma.instagramAccount.update({
        where: { id: req.params.accountId },
        data: { isActive: false }
      });
      
      throw new ApiError(401, 'Instagram access expired. Please reconnect your account.');
    }
    
    next(error);
  }
};

/**
 * Get posts for an account
 */
exports.getPosts = async (req, res, next) => {
  try {
    const { accountId } = req.params;
    const { limit = 25, cursor } = req.query;

    const account = await prisma.instagramAccount.findFirst({
      where: {
        id: accountId,
        userId: req.user.id
      }
    });

    if (!account) {
      throw new ApiError(404, 'Instagram account not found');
    }

    // Get posts from database
    const where = { instagramAccountId: accountId };
    if (cursor) {
      where.createdAt = { lt: new Date(cursor) };
    }

    const posts = await prisma.instagramPost.findMany({
      where,
      orderBy: { postedAt: 'desc' },
      take: limit + 1, // Get one extra to check for more
      include: {
        _count: {
          select: { automations: true }
        }
      }
    });

    const hasMore = posts.length > limit;
    if (hasMore) posts.pop();

    res.json({
      success: true,
      data: {
        posts,
        pagination: {
          hasMore,
          nextCursor: hasMore ? posts[posts.length - 1].createdAt.toISOString() : null
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get specific post details
 */
exports.getPostDetails = async (req, res, next) => {
  try {
    const { accountId, postId } = req.params;

    const account = await prisma.instagramAccount.findFirst({
      where: {
        id: accountId,
        userId: req.user.id
      }
    });

    if (!account) {
      throw new ApiError(404, 'Instagram account not found');
    }

    const post = await prisma.instagramPost.findFirst({
      where: {
        id: postId,
        instagramAccountId: accountId
      },
      include: {
        automations: {
          select: {
            id: true,
            name: true,
            keywords: true,
            isActive: true,
            triggerCount: true
          }
        }
      }
    });

    if (!post) {
      throw new ApiError(404, 'Post not found');
    }

    res.json({
      success: true,
      data: { post }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Map Instagram media type to our enum
 */
function mapMediaType(igType) {
  const mapping = {
    'IMAGE': 'IMAGE',
    'VIDEO': 'VIDEO',
    'CAROUSEL_ALBUM': 'CAROUSEL',
    'REEL': 'REEL',
    'STORY': 'STORY'
  };
  return mapping[igType] || 'IMAGE';
}
