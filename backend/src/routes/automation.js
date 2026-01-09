/**
 * Automation Routes
 * CRUD operations for DM automations
 */

const express = require('express');
const router = express.Router();
const { body, param, query } = require('express-validator');
const automationController = require('../controllers/automationController');
const { authenticate, checkRateLimits } = require('../middleware/auth');

// All routes require authentication
router.use(authenticate);

// Validation middleware
const validate = (req, res, next) => {
  const { validationResult } = require('express-validator');
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

/**
 * GET /api/automations
 * Get all automations for current user
 */
router.get('/', [
  query('accountId').optional().isUUID(),
  query('isActive').optional().isBoolean().toBoolean(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  query('offset').optional().isInt({ min: 0 }).toInt()
], automationController.getAutomations);

/**
 * GET /api/automations/:id
 * Get specific automation
 */
router.get('/:id', [
  param('id').isUUID().withMessage('Valid automation ID required')
], automationController.getAutomation);

/**
 * POST /api/automations
 * Create new automation
 */
router.post('/', [
  body('instagramAccountId').isUUID().withMessage('Instagram account ID required'),
  body('keywords').isArray({ min: 1 }).withMessage('At least one keyword required'),
  body('keywords.*').isString().trim().isLength({ min: 1, max: 50 }),
  body('dmMessage').isString().trim().isLength({ min: 1, max: 1000 }).withMessage('DM message required (max 1000 chars)'),
  body('dmLink').optional().isURL().withMessage('Valid URL required'),
  body('name').optional().isString().trim().isLength({ max: 100 }),
  body('useFuzzyMatch').optional().isBoolean(),
  body('includeButton').optional().isBoolean(),
  body('buttonText').optional().isString().trim().isLength({ max: 30 }),
  body('askForFollow').optional().isBoolean(),
  body('collectEmail').optional().isBoolean(),
  body('publicReply').optional().isString().trim().isLength({ max: 300 }),
  body('targetType').optional().isIn(['SPECIFIC_POST', 'ALL_POSTS', 'NEXT_POST']),
  body('instagramPostId').optional().isUUID()
], validate, checkRateLimits, automationController.createAutomation);

/**
 * PUT /api/automations/:id
 * Update automation
 */
router.put('/:id', [
  param('id').isUUID().withMessage('Valid automation ID required'),
  body('keywords').optional().isArray({ min: 1 }),
  body('keywords.*').optional().isString().trim().isLength({ min: 1, max: 50 }),
  body('dmMessage').optional().isString().trim().isLength({ min: 1, max: 1000 }),
  body('dmLink').optional().isURL(),
  body('name').optional().isString().trim().isLength({ max: 100 }),
  body('useFuzzyMatch').optional().isBoolean(),
  body('includeButton').optional().isBoolean(),
  body('buttonText').optional().isString().trim().isLength({ max: 30 }),
  body('askForFollow').optional().isBoolean(),
  body('collectEmail').optional().isBoolean(),
  body('publicReply').optional().isString().trim().isLength({ max: 300 }),
  body('isActive').optional().isBoolean()
], validate, automationController.updateAutomation);

/**
 * DELETE /api/automations/:id
 * Delete automation
 */
router.delete('/:id', [
  param('id').isUUID().withMessage('Valid automation ID required')
], automationController.deleteAutomation);

/**
 * POST /api/automations/:id/toggle
 * Toggle automation active status
 */
router.post('/:id/toggle', [
  param('id').isUUID().withMessage('Valid automation ID required')
], automationController.toggleAutomation);

/**
 * GET /api/automations/:id/stats
 * Get automation statistics
 */
router.get('/:id/stats', [
  param('id').isUUID().withMessage('Valid automation ID required'),
  query('period').optional().isIn(['7d', '30d', '90d', 'all'])
], automationController.getAutomationStats);

module.exports = router;
