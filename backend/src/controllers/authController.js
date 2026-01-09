/**
 * Authentication Controller
 * Handles user registration, login, and Instagram OAuth
 */

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { prisma } = require('../utils/database');
const { ApiError } = require('../middleware/errorHandler');
const logger = require('../utils/logger');
const instagramService = require('../services/instagramService');

/**
 * Generate JWT tokens
 */
const generateTokens = (userId) => {
  const accessToken = jwt.sign(
    { userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  const refreshToken = jwt.sign(
    { userId },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d' }
  );

  return { accessToken, refreshToken };
};

/**
 * Set auth cookies
 */
const setAuthCookies = (res, accessToken, refreshToken) => {
  const isProduction = process.env.NODE_ENV === 'production';
  
  res.cookie('accessToken', accessToken, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'strict' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  });

  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'strict' : 'lax',
    maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
  });
};

/**
 * Register new user
 */
exports.register = async (req, res, next) => {
  try {
    const { email, password, name } = req.body;

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      throw new ApiError(409, 'User with this email already exists');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        name,
        monthlyResetDate: new Date(new Date().setMonth(new Date().getMonth() + 1))
      },
      select: {
        id: true,
        email: true,
        name: true,
        plan: true,
        createdAt: true
      }
    });

    // Generate tokens
    const { accessToken, refreshToken } = generateTokens(user.id);
    setAuthCookies(res, accessToken, refreshToken);

    logger.info(`New user registered: ${email}`);

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: {
        user,
        accessToken
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Login user
 */
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        name: true,
        passwordHash: true,
        plan: true,
        createdAt: true
      }
    });

    if (!user || !user.passwordHash) {
      throw new ApiError(401, 'Invalid email or password');
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    if (!isValidPassword) {
      throw new ApiError(401, 'Invalid email or password');
    }

    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() }
    });

    // Generate tokens
    const { accessToken, refreshToken } = generateTokens(user.id);
    setAuthCookies(res, accessToken, refreshToken);

    // Remove passwordHash from response
    const { passwordHash, ...userData } = user;

    logger.info(`User logged in: ${email}`);

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: userData,
        accessToken
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Logout user
 */
exports.logout = async (req, res, next) => {
  try {
    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');

    res.json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Refresh access token
 */
exports.refreshToken = async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.refreshToken || req.body?.refreshToken;

    if (!refreshToken) {
      throw new ApiError(401, 'Refresh token required');
    }

    // Verify refresh token
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);

    // Check if user still exists
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId }
    });

    if (!user) {
      throw new ApiError(401, 'User not found');
    }

    // Generate new tokens
    const tokens = generateTokens(user.id);
    setAuthCookies(res, tokens.accessToken, tokens.refreshToken);

    res.json({
      success: true,
      message: 'Token refreshed',
      data: {
        accessToken: tokens.accessToken
      }
    });
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return next(new ApiError(401, 'Invalid or expired refresh token'));
    }
    next(error);
  }
};

/**
 * Get Instagram OAuth URL
 */
exports.getInstagramAuthUrl = async (req, res, next) => {
  try {
    const state = jwt.sign(
      { userId: req.user.id },
      process.env.JWT_SECRET,
      { expiresIn: '10m' }
    );

    // Instagram OAuth URL with required scopes
    const scopes = [
      'instagram_basic',
      'instagram_manage_messages',
      'instagram_manage_comments',
      'pages_show_list',
      'pages_manage_metadata',
      'pages_messaging'
    ].join(',');

    const authUrl = `https://www.facebook.com/v18.0/dialog/oauth?` +
      `client_id=${process.env.META_APP_ID}` +
      `&redirect_uri=${encodeURIComponent(process.env.INSTAGRAM_REDIRECT_URI)}` +
      `&scope=${encodeURIComponent(scopes)}` +
      `&response_type=code` +
      `&state=${state}`;

    res.json({
      success: true,
      data: {
        authUrl
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Instagram OAuth callback
 */
exports.instagramCallback = async (req, res, next) => {
  try {
    const { code, state, error, error_description } = req.query;

    // Handle OAuth errors
    if (error) {
      logger.error(`Instagram OAuth error: ${error} - ${error_description}`);
      return res.redirect(`${process.env.FRONTEND_URL}/settings/instagram?error=${encodeURIComponent(error_description || error)}`);
    }

    if (!code || !state) {
      return res.redirect(`${process.env.FRONTEND_URL}/settings/instagram?error=missing_params`);
    }

    // Verify state token
    let decoded;
    try {
      decoded = jwt.verify(state, process.env.JWT_SECRET);
    } catch (err) {
      return res.redirect(`${process.env.FRONTEND_URL}/settings/instagram?error=invalid_state`);
    }

    // Exchange code for access token
    const tokenData = await instagramService.exchangeCodeForToken(code);

    // Get Instagram account info
    const accountInfo = await instagramService.getAccountInfo(tokenData.access_token);

    // Save or update Instagram account
    const instagramAccount = await prisma.instagramAccount.upsert({
      where: { instagramId: accountInfo.id },
      create: {
        userId: decoded.userId,
        instagramId: accountInfo.id,
        username: accountInfo.username,
        name: accountInfo.name,
        profilePictureUrl: accountInfo.profile_picture_url,
        followersCount: accountInfo.followers_count || 0,
        accountType: accountInfo.account_type,
        accessToken: tokenData.access_token,
        accessTokenExpiresAt: tokenData.expires_at ? new Date(Date.now() + tokenData.expires_at * 1000) : null,
        facebookPageId: accountInfo.page_id,
        facebookPageName: accountInfo.page_name
      },
      update: {
        username: accountInfo.username,
        name: accountInfo.name,
        profilePictureUrl: accountInfo.profile_picture_url,
        followersCount: accountInfo.followers_count || 0,
        accessToken: tokenData.access_token,
        accessTokenExpiresAt: tokenData.expires_at ? new Date(Date.now() + tokenData.expires_at * 1000) : null,
        facebookPageId: accountInfo.page_id,
        facebookPageName: accountInfo.page_name,
        isActive: true,
        lastSyncAt: new Date()
      }
    });

    logger.info(`Instagram account connected: @${accountInfo.username} for user ${decoded.userId}`);

    // Redirect to frontend with success
    res.redirect(`${process.env.FRONTEND_URL}/settings/instagram?success=true&account=${accountInfo.username}`);
  } catch (error) {
    logger.error('Instagram OAuth callback error:', error);
    res.redirect(`${process.env.FRONTEND_URL}/settings/instagram?error=${encodeURIComponent(error.message)}`);
  }
};

/**
 * Disconnect Instagram account
 */
exports.disconnectInstagram = async (req, res, next) => {
  try {
    const { accountId } = req.params;

    const account = await prisma.instagramAccount.findFirst({
      where: {
        id: accountId,
        userId: req.user.id
      }
    });

    if (!account) {
      throw new ApiError(404, 'Instagram account not found');
    }

    // Delete the account (cascades to automations, etc.)
    await prisma.instagramAccount.delete({
      where: { id: accountId }
    });

    logger.info(`Instagram account disconnected: @${account.username} for user ${req.user.id}`);

    res.json({
      success: true,
      message: 'Instagram account disconnected'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get current user
 */
exports.getCurrentUser = async (req, res, next) => {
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
            isActive: true,
            connectedAt: true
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
