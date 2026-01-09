/**
 * Instagram Routes
 * Handles Instagram account management and post fetching
 */

const express = require('express');
const router = express.Router();
const { param, query } = require('express-validator');
const instagramController = require('../controllers/instagramController');
const { authenticate } = require('../middleware/auth');

// All routes require authentication
router.use(authenticate);

/**
 * GET /api/instagram/accounts
 * Get all connected Instagram accounts for current user
 */
router.get('/accounts', instagramController.getAccounts);

/**
 * GET /api/instagram/accounts/:accountId
 * Get specific Instagram account details
 */
router.get('/accounts/:accountId', [
  param('accountId').isUUID().withMessage('Valid account ID required')
], instagramController.getAccountDetails);

/**
 * POST /api/instagram/accounts/:accountId/sync
 * Sync Instagram account data (refresh profile, posts)
 */
router.post('/accounts/:accountId/sync', [
  param('accountId').isUUID().withMessage('Valid account ID required')
], instagramController.syncAccount);

/**
 * GET /api/instagram/accounts/:accountId/posts
 * Get posts for an Instagram account
 */
router.get('/accounts/:accountId/posts', [
  param('accountId').isUUID().withMessage('Valid account ID required'),
  query('limit').optional().isInt({ min: 1, max: 50 }).toInt(),
  query('cursor').optional().isString()
], instagramController.getPosts);

/**
 * GET /api/instagram/accounts/:accountId/posts/:postId
 * Get specific post details
 */
router.get('/accounts/:accountId/posts/:postId', [
  param('accountId').isUUID().withMessage('Valid account ID required'),
  param('postId').isUUID().withMessage('Valid post ID required')
], instagramController.getPostDetails);

module.exports = router;
