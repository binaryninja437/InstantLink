/**
 * User Controller
 * User profile and settings management
 */

const bcrypt = require('bcryptjs');
const { prisma } = require('../utils/database');
const { ApiError } = require('../middleware/errorHandler');
const logger = require('../utils/logger');

/**
 * Get user profile with all details
 */
exports.getProfile = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        email: true,
        name: true,
        avatarUrl: true,
        plan: true,
        dmsSentThisMonth: true,
        contactsCount: true,
        monthlyResetDate: true,
        createdAt: true,
        lastLoginAt: true,
        instagramAccounts: {
          select: {
            id: true,
            username: true,
            name: true,
            profilePictureUrl: true,
            followersCount: true,
            isActive: true
          }
        },
        _count: {
          select: {
            automations: true,
            contacts: true,
            dmLogs: true
          }
        }
      }
    });

    res.json({
      success: true,
      data: { user }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update user profile
 */
exports.updateProfile = async (req, res, next) => {
  try {
    const { name, email } = req.body;
    const updateData = {};

    if (name !== undefined) {
      updateData.name = name;
    }

    if (email && email !== req.user.email) {
      // Check if email is already taken
      const existing = await prisma.user.findUnique({
        where: { email }
      });

      if (existing) {
        throw new ApiError(409, 'Email already in use');
      }

      updateData.email = email;
    }

    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        avatarUrl: true,
        plan: true
      }
    });

    logger.info('Profile updated', { userId: req.user.id });

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: { user }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Change password
 */
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { passwordHash: true }
    });

    if (!user.passwordHash) {
      throw new ApiError(400, 'No password set for this account');
    }

    // Verify current password
    const isValid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isValid) {
      throw new ApiError(401, 'Current password is incorrect');
    }

    // Hash new password
    const passwordHash = await bcrypt.hash(newPassword, 12);

    await prisma.user.update({
      where: { id: req.user.id },
      data: { passwordHash }
    });

    logger.info('Password changed', { userId: req.user.id });

    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get usage statistics
 */
exports.getUsage = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        plan: true,
        dmsSentThisMonth: true,
        contactsCount: true,
        monthlyResetDate: true
      }
    });

    // Get detailed stats
    const [totalDms, totalContacts, totalAutomations] = await Promise.all([
      prisma.dmLog.count({ where: { userId: req.user.id } }),
      prisma.contact.count({ where: { userId: req.user.id } }),
      prisma.automation.count({ where: { userId: req.user.id } })
    ]);

    // Get this month's stats
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const thisMonthDms = await prisma.dmLog.count({
      where: {
        userId: req.user.id,
        triggeredAt: { gte: startOfMonth }
      }
    });

    res.json({
      success: true,
      data: {
        plan: user.plan,
        usage: {
          dmsSentThisMonth: user.dmsSentThisMonth,
          contactsCount: user.contactsCount,
          monthlyResetDate: user.monthlyResetDate
        },
        totals: {
          dms: totalDms,
          contacts: totalContacts,
          automations: totalAutomations
        },
        thisMonth: {
          dms: thisMonthDms
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get plan limits
 */
exports.getLimits = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        plan: true,
        dmsSentThisMonth: true,
        contactsCount: true,
        monthlyResetDate: true
      }
    });

    const limits = {
      FREE: {
        dmsPerMonth: 1000,
        contacts: 1000,
        automations: 5,
        instagramAccounts: 1
      },
      PRO: {
        dmsPerMonth: Infinity,
        contacts: Infinity,
        automations: Infinity,
        instagramAccounts: 3
      },
      ENTERPRISE: {
        dmsPerMonth: Infinity,
        contacts: Infinity,
        automations: Infinity,
        instagramAccounts: Infinity
      }
    };

    const planLimits = limits[user.plan];
    const automationCount = await prisma.automation.count({
      where: { userId: req.user.id }
    });
    const accountCount = await prisma.instagramAccount.count({
      where: { userId: req.user.id }
    });

    res.json({
      success: true,
      data: {
        plan: user.plan,
        limits: planLimits,
        current: {
          dmsThisMonth: user.dmsSentThisMonth,
          contacts: user.contactsCount,
          automations: automationCount,
          instagramAccounts: accountCount
        },
        remaining: {
          dms: Math.max(0, planLimits.dmsPerMonth - user.dmsSentThisMonth),
          contacts: Math.max(0, planLimits.contacts - user.contactsCount),
          automations: Math.max(0, planLimits.automations - automationCount),
          instagramAccounts: Math.max(0, planLimits.instagramAccounts - accountCount)
        },
        resetDate: user.monthlyResetDate
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete user account
 */
exports.deleteAccount = async (req, res, next) => {
  try {
    const { confirmEmail } = req.body;

    if (confirmEmail !== req.user.email) {
      throw new ApiError(400, 'Email confirmation does not match');
    }

    // Delete user and all related data (cascades)
    await prisma.user.delete({
      where: { id: req.user.id }
    });

    logger.info('Account deleted', { userId: req.user.id, email: confirmEmail });

    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');

    res.json({
      success: true,
      message: 'Account deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};
