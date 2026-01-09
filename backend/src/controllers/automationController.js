/**
 * Automation Controller
 * CRUD operations for DM automations
 */

const { prisma } = require('../utils/database');
const { ApiError } = require('../middleware/errorHandler');
const logger = require('../utils/logger');

/**
 * Get all automations for current user
 */
exports.getAutomations = async (req, res, next) => {
  try {
    const { accountId, isActive, limit = 50, offset = 0 } = req.query;

    const where = { userId: req.user.id };
    if (accountId) where.instagramAccountId = accountId;
    if (isActive !== undefined) where.isActive = isActive;

    const [automations, total] = await Promise.all([
      prisma.automation.findMany({
        where,
        include: {
          instagramAccount: {
            select: { id: true, username: true, profilePictureUrl: true }
          },
          instagramPost: {
            select: { id: true, instagramMediaId: true, caption: true, thumbnailUrl: true }
          }
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset
      }),
      prisma.automation.count({ where })
    ]);

    res.json({
      success: true,
      data: {
        automations,
        pagination: {
          total,
          limit,
          offset,
          hasMore: offset + automations.length < total
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single automation
 */
exports.getAutomation = async (req, res, next) => {
  try {
    const automation = await prisma.automation.findFirst({
      where: {
        id: req.params.id,
        userId: req.user.id
      },
      include: {
        instagramAccount: {
          select: { id: true, username: true, profilePictureUrl: true }
        },
        instagramPost: {
          select: { id: true, instagramMediaId: true, caption: true, thumbnailUrl: true, permalink: true }
        },
        _count: {
          select: { dmLogs: true }
        }
      }
    });

    if (!automation) {
      throw new ApiError(404, 'Automation not found');
    }

    res.json({
      success: true,
      data: { automation }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create new automation
 */
exports.createAutomation = async (req, res, next) => {
  try {
    const {
      instagramAccountId,
      keywords,
      dmMessage,
      dmLink,
      name,
      useFuzzyMatch = true,
      includeButton = true,
      buttonText = 'Get Link',
      askForFollow = false,
      collectEmail = false,
      publicReply,
      targetType = 'SPECIFIC_POST',
      instagramPostId
    } = req.body;

    // Verify Instagram account belongs to user
    const instagramAccount = await prisma.instagramAccount.findFirst({
      where: {
        id: instagramAccountId,
        userId: req.user.id
      }
    });

    if (!instagramAccount) {
      throw new ApiError(404, 'Instagram account not found');
    }

    // Verify post if specified
    if (instagramPostId) {
      const post = await prisma.instagramPost.findFirst({
        where: {
          id: instagramPostId,
          instagramAccountId
        }
      });

      if (!post) {
        throw new ApiError(404, 'Post not found');
      }
    }

    // Check limits for free plan
    if (req.user.plan === 'FREE') {
      const automationCount = await prisma.automation.count({
        where: { userId: req.user.id }
      });

      if (automationCount >= 5) {
        throw new ApiError(403, 'Free plan limited to 5 automations. Upgrade to Pro for unlimited.');
      }
    }

    // Create automation
    const automation = await prisma.automation.create({
      data: {
        userId: req.user.id,
        instagramAccountId,
        instagramPostId,
        name: name || `Automation for ${keywords[0]}`,
        keywords,
        useFuzzyMatch,
        dmMessage,
        dmLink,
        includeButton,
        buttonText,
        askForFollow,
        collectEmail,
        publicReply,
        targetType,
        isActive: true
      },
      include: {
        instagramAccount: {
          select: { id: true, username: true }
        }
      }
    });

    logger.info('Automation created', { 
      automationId: automation.id, 
      userId: req.user.id,
      keywords 
    });

    res.status(201).json({
      success: true,
      message: 'Automation created successfully',
      data: { automation }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update automation
 */
exports.updateAutomation = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Verify ownership
    const existing = await prisma.automation.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!existing) {
      throw new ApiError(404, 'Automation not found');
    }

    // Update fields
    const updateData = {};
    const allowedFields = [
      'name', 'keywords', 'useFuzzyMatch', 'dmMessage', 'dmLink',
      'includeButton', 'buttonText', 'askForFollow', 'collectEmail',
      'publicReply', 'isActive'
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    }

    const automation = await prisma.automation.update({
      where: { id },
      data: updateData,
      include: {
        instagramAccount: {
          select: { id: true, username: true }
        }
      }
    });

    logger.info('Automation updated', { automationId: id, userId: req.user.id });

    res.json({
      success: true,
      message: 'Automation updated successfully',
      data: { automation }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete automation
 */
exports.deleteAutomation = async (req, res, next) => {
  try {
    const { id } = req.params;

    const existing = await prisma.automation.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!existing) {
      throw new ApiError(404, 'Automation not found');
    }

    await prisma.automation.delete({ where: { id } });

    logger.info('Automation deleted', { automationId: id, userId: req.user.id });

    res.json({
      success: true,
      message: 'Automation deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Toggle automation active status
 */
exports.toggleAutomation = async (req, res, next) => {
  try {
    const { id } = req.params;

    const existing = await prisma.automation.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!existing) {
      throw new ApiError(404, 'Automation not found');
    }

    const automation = await prisma.automation.update({
      where: { id },
      data: { isActive: !existing.isActive }
    });

    res.json({
      success: true,
      message: `Automation ${automation.isActive ? 'activated' : 'deactivated'}`,
      data: { automation }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get automation statistics
 */
exports.getAutomationStats = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { period = '30d' } = req.query;

    const automation = await prisma.automation.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!automation) {
      throw new ApiError(404, 'Automation not found');
    }

    // Calculate date range
    const now = new Date();
    const dateFilter = {
      '7d': new Date(now - 7 * 24 * 60 * 60 * 1000),
      '30d': new Date(now - 30 * 24 * 60 * 60 * 1000),
      '90d': new Date(now - 90 * 24 * 60 * 60 * 1000),
      'all': new Date(0)
    }[period];

    // Get DM stats
    const dmStats = await prisma.dmLog.groupBy({
      by: ['status'],
      where: {
        automationId: id,
        triggeredAt: { gte: dateFilter }
      },
      _count: true
    });

    // Get daily breakdown
    const dailyStats = await prisma.$queryRaw`
      SELECT 
        DATE(triggered_at) as date,
        COUNT(*) as total,
        SUM(CASE WHEN status = 'SENT' OR status = 'DELIVERED' THEN 1 ELSE 0 END) as sent,
        SUM(CASE WHEN clicked_at IS NOT NULL THEN 1 ELSE 0 END) as clicked
      FROM dm_logs
      WHERE automation_id = ${id}
        AND triggered_at >= ${dateFilter}
      GROUP BY DATE(triggered_at)
      ORDER BY date DESC
      LIMIT 30
    `;

    res.json({
      success: true,
      data: {
        automation: {
          id: automation.id,
          name: automation.name,
          triggerCount: automation.triggerCount,
          dmsSentCount: automation.dmsSentCount,
          clicksCount: automation.clicksCount
        },
        period,
        dmStats: dmStats.reduce((acc, stat) => {
          acc[stat.status.toLowerCase()] = stat._count;
          return acc;
        }, {}),
        dailyStats
      }
    });
  } catch (error) {
    next(error);
  }
};
