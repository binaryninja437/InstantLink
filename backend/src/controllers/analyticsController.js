/**
 * Analytics Controller
 * Dashboard statistics and reports
 */

const { prisma } = require('../utils/database');
const { ApiError } = require('../middleware/errorHandler');

/**
 * Get dashboard overview
 */
exports.getDashboard = async (req, res, next) => {
  try {
    const { period = '30d' } = req.query;
    const dateFilter = getDateFilter(period);

    const [
      totalDms,
      totalContacts,
      activeAutomations,
      dmsByStatus,
      recentDms
    ] = await Promise.all([
      // Total DMs in period
      prisma.dmLog.count({
        where: {
          userId: req.user.id,
          triggeredAt: { gte: dateFilter }
        }
      }),
      
      // New contacts in period
      prisma.contact.count({
        where: {
          userId: req.user.id,
          createdAt: { gte: dateFilter }
        }
      }),
      
      // Active automations
      prisma.automation.count({
        where: {
          userId: req.user.id,
          isActive: true
        }
      }),
      
      // DMs by status
      prisma.dmLog.groupBy({
        by: ['status'],
        where: {
          userId: req.user.id,
          triggeredAt: { gte: dateFilter }
        },
        _count: true
      }),
      
      // Recent DMs
      prisma.dmLog.findMany({
        where: { userId: req.user.id },
        orderBy: { triggeredAt: 'desc' },
        take: 10,
        select: {
          id: true,
          triggerKeyword: true,
          status: true,
          triggeredAt: true,
          sentAt: true,
          contact: {
            select: { username: true }
          },
          automation: {
            select: { name: true }
          }
        }
      })
    ]);

    // Calculate success rate
    const sent = dmsByStatus.find(s => s.status === 'SENT')?._count || 0;
    const delivered = dmsByStatus.find(s => s.status === 'DELIVERED')?._count || 0;
    const failed = dmsByStatus.find(s => s.status === 'FAILED')?._count || 0;
    const successRate = totalDms > 0 
      ? Math.round(((sent + delivered) / totalDms) * 100) 
      : 0;

    res.json({
      success: true,
      data: {
        period,
        overview: {
          totalDms,
          totalContacts,
          activeAutomations,
          successRate
        },
        dmsByStatus: dmsByStatus.reduce((acc, item) => {
          acc[item.status.toLowerCase()] = item._count;
          return acc;
        }, {}),
        recentDms
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get DM statistics
 */
exports.getDmStats = async (req, res, next) => {
  try {
    const { period = '30d', accountId } = req.query;
    const dateFilter = getDateFilter(period);

    const where = {
      userId: req.user.id,
      triggeredAt: { gte: dateFilter }
    };

    if (accountId) {
      where.instagramAccountId = accountId;
    }

    // Get daily DM counts
    const dailyStats = await prisma.$queryRawUnsafe(`
      SELECT 
        DATE(triggered_at) as date,
        COUNT(*) as total,
        SUM(CASE WHEN status IN ('SENT', 'DELIVERED') THEN 1 ELSE 0 END) as successful,
        SUM(CASE WHEN status = 'FAILED' THEN 1 ELSE 0 END) as failed,
        SUM(CASE WHEN clicked_at IS NOT NULL THEN 1 ELSE 0 END) as clicked
      FROM "DmLog"
      WHERE user_id = $1
        AND triggered_at >= $2
        ${accountId ? `AND instagram_account_id = $3` : ''}
      GROUP BY DATE(triggered_at)
      ORDER BY date DESC
    `, req.user.id, dateFilter, ...(accountId ? [accountId] : []));

    // Get top performing keywords
    const topKeywords = await prisma.dmLog.groupBy({
      by: ['triggerKeyword'],
      where,
      _count: true,
      orderBy: { _count: { triggerKeyword: 'desc' } },
      take: 10
    });

    // Get hourly distribution
    const hourlyDistribution = await prisma.$queryRawUnsafe(`
      SELECT 
        EXTRACT(HOUR FROM triggered_at) as hour,
        COUNT(*) as count
      FROM "DmLog"
      WHERE user_id = $1
        AND triggered_at >= $2
      GROUP BY EXTRACT(HOUR FROM triggered_at)
      ORDER BY hour
    `, req.user.id, dateFilter);

    res.json({
      success: true,
      data: {
        period,
        dailyStats,
        topKeywords: topKeywords.map(k => ({
          keyword: k.triggerKeyword,
          count: k._count
        })),
        hourlyDistribution
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get contact statistics
 */
exports.getContactStats = async (req, res, next) => {
  try {
    const { period = '30d' } = req.query;
    const dateFilter = getDateFilter(period);

    const [totalContacts, newContacts, topContacts] = await Promise.all([
      prisma.contact.count({
        where: { userId: req.user.id }
      }),
      
      prisma.contact.count({
        where: {
          userId: req.user.id,
          createdAt: { gte: dateFilter }
        }
      }),
      
      prisma.contact.findMany({
        where: { userId: req.user.id },
        orderBy: { interactionCount: 'desc' },
        take: 10,
        select: {
          id: true,
          username: true,
          name: true,
          interactionCount: true,
          firstInteractionAt: true,
          lastInteractionAt: true,
          email: true,
          isFollower: true
        }
      })
    ]);

    // Contacts with email
    const contactsWithEmail = await prisma.contact.count({
      where: {
        userId: req.user.id,
        email: { not: null }
      }
    });

    res.json({
      success: true,
      data: {
        period,
        totalContacts,
        newContacts,
        contactsWithEmail,
        emailCaptureRate: totalContacts > 0 
          ? Math.round((contactsWithEmail / totalContacts) * 100) 
          : 0,
        topContacts
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get automation performance
 */
exports.getAutomationStats = async (req, res, next) => {
  try {
    const { period = '30d' } = req.query;
    const dateFilter = getDateFilter(period);

    const automations = await prisma.automation.findMany({
      where: { userId: req.user.id },
      select: {
        id: true,
        name: true,
        keywords: true,
        isActive: true,
        triggerCount: true,
        dmsSentCount: true,
        clicksCount: true,
        createdAt: true,
        instagramAccount: {
          select: { username: true }
        },
        _count: {
          select: {
            dmLogs: {
              where: { triggeredAt: { gte: dateFilter } }
            }
          }
        }
      },
      orderBy: { dmsSentCount: 'desc' }
    });

    // Calculate click rate for each
    const automationStats = automations.map(auto => ({
      ...auto,
      clickRate: auto.dmsSentCount > 0 
        ? Math.round((auto.clicksCount / auto.dmsSentCount) * 100) 
        : 0,
      periodDms: auto._count.dmLogs
    }));

    res.json({
      success: true,
      data: {
        period,
        automations: automationStats
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Export analytics data
 */
exports.exportData = async (req, res, next) => {
  try {
    const { type, period = '30d' } = req.query;
    const dateFilter = getDateFilter(period);

    let data;
    let filename;

    if (type === 'dms' || type === 'all') {
      data = await prisma.dmLog.findMany({
        where: {
          userId: req.user.id,
          triggeredAt: { gte: dateFilter }
        },
        select: {
          triggerKeyword: true,
          commentText: true,
          dmMessage: true,
          dmLink: true,
          status: true,
          triggeredAt: true,
          sentAt: true,
          clickedAt: true,
          contact: {
            select: { username: true, email: true }
          },
          automation: {
            select: { name: true }
          }
        },
        orderBy: { triggeredAt: 'desc' }
      });
      filename = `instantlink-dms-${period}.csv`;
    }

    if (type === 'contacts' || type === 'all') {
      const contacts = await prisma.contact.findMany({
        where: { userId: req.user.id },
        select: {
          username: true,
          name: true,
          email: true,
          isFollower: true,
          interactionCount: true,
          firstInteractionAt: true,
          lastInteractionAt: true
        },
        orderBy: { lastInteractionAt: 'desc' }
      });

      if (type === 'contacts') {
        data = contacts;
        filename = `instantlink-contacts-${period}.csv`;
      } else {
        data = { dms: data, contacts };
        filename = `instantlink-export-${period}.json`;
      }
    }

    // Convert to CSV if single type
    if (type !== 'all') {
      const csv = convertToCSV(data);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      return res.send(csv);
    }

    // Return JSON for full export
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.json(data);
  } catch (error) {
    next(error);
  }
};

/**
 * Helper: Get date filter based on period
 */
function getDateFilter(period) {
  const now = new Date();
  switch (period) {
    case '7d':
      return new Date(now - 7 * 24 * 60 * 60 * 1000);
    case '30d':
      return new Date(now - 30 * 24 * 60 * 60 * 1000);
    case '90d':
      return new Date(now - 90 * 24 * 60 * 60 * 1000);
    case 'all':
      return new Date(0);
    default:
      return new Date(now - 30 * 24 * 60 * 60 * 1000);
  }
}

/**
 * Helper: Convert array of objects to CSV
 */
function convertToCSV(data) {
  if (!data || data.length === 0) return '';

  // Flatten nested objects
  const flattenObject = (obj, prefix = '') => {
    return Object.keys(obj).reduce((acc, key) => {
      const pre = prefix.length ? `${prefix}_` : '';
      if (typeof obj[key] === 'object' && obj[key] !== null && !Array.isArray(obj[key]) && !(obj[key] instanceof Date)) {
        Object.assign(acc, flattenObject(obj[key], pre + key));
      } else {
        acc[pre + key] = obj[key];
      }
      return acc;
    }, {});
  };

  const flatData = data.map(item => flattenObject(item));
  const headers = [...new Set(flatData.flatMap(obj => Object.keys(obj)))];

  const rows = flatData.map(obj => 
    headers.map(header => {
      let value = obj[header];
      if (value === null || value === undefined) return '';
      if (value instanceof Date) return value.toISOString();
      if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
        return `"${value.replace(/"/g, '""')}"`;
      }
      return value;
    }).join(',')
  );

  return [headers.join(','), ...rows].join('\n');
}
