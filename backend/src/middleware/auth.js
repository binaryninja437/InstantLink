/**
 * JWT Authentication Middleware
 */

const jwt = require('jsonwebtoken');
const { prisma } = require('../utils/database');
const { ApiError } = require('./errorHandler');
const logger = require('../utils/logger');

/**
 * Verify JWT token and attach user to request
 */
const authenticate = async (req, res, next) => {
  try {
    // Get token from header or cookie
    let token = null;
    
    if (req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies?.accessToken) {
      token = req.cookies.accessToken;
    }

    if (!token) {
      throw new ApiError(401, 'Authentication required');
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Get user from database
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        name: true,
        plan: true,
        dmsSentThisMonth: true,
        contactsCount: true,
        monthlyResetDate: true,
        createdAt: true
      }
    });

    if (!user) {
      throw new ApiError(401, 'User not found');
    }

    // Attach user to request
    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return next(new ApiError(401, 'Invalid or expired token'));
    }
    next(error);
  }
};

/**
 * Optional authentication - attaches user if token exists but doesn't require it
 */
const optionalAuth = async (req, res, next) => {
  try {
    let token = null;
    
    if (req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies?.accessToken) {
      token = req.cookies.accessToken;
    }

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        select: {
          id: true,
          email: true,
          name: true,
          plan: true
        }
      });
      req.user = user;
    }
    
    next();
  } catch (error) {
    // Silently continue without user
    next();
  }
};

/**
 * Check if user has required plan level
 */
const requirePlan = (...allowedPlans) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Authentication required'));
    }

    if (!allowedPlans.includes(req.user.plan)) {
      return next(new ApiError(403, `This feature requires ${allowedPlans.join(' or ')} plan`));
    }

    next();
  };
};

/**
 * Check rate limits for free plan
 */
const checkRateLimits = async (req, res, next) => {
  try {
    if (!req.user) {
      return next(new ApiError(401, 'Authentication required'));
    }

    const user = req.user;
    
    // Reset monthly counters if needed
    const now = new Date();
    const resetDate = new Date(user.monthlyResetDate);
    
    if (now >= resetDate) {
      // Reset counters
      const nextResetDate = new Date(now);
      nextResetDate.setMonth(nextResetDate.getMonth() + 1);
      
      await prisma.user.update({
        where: { id: user.id },
        data: {
          dmsSentThisMonth: 0,
          monthlyResetDate: nextResetDate
        }
      });
      
      user.dmsSentThisMonth = 0;
    }

    // Check limits based on plan
    const limits = {
      FREE: { dms: 1000, contacts: 1000 },
      PRO: { dms: Infinity, contacts: Infinity },
      ENTERPRISE: { dms: Infinity, contacts: Infinity }
    };

    const userLimits = limits[user.plan];
    
    req.limits = {
      dmsRemaining: userLimits.dms - user.dmsSentThisMonth,
      contactsRemaining: userLimits.contacts - user.contactsCount,
      plan: user.plan
    };

    next();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  authenticate,
  optionalAuth,
  requirePlan,
  checkRateLimits
};
