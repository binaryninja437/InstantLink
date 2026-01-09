/**
 * Analytics Routes
 * Dashboard statistics and reports
 */

const express = require('express');
const router = express.Router();
const { query } = require('express-validator');
const analyticsController = require('../controllers/analyticsController');
const { authenticate } = require('../middleware/auth');

// All routes require authentication
router.use(authenticate);

/**
 * GET /api/analytics/dashboard
 * Get dashboard overview stats
 */
router.get('/dashboard', [
  query('period').optional().isIn(['7d', '30d', '90d', 'all']).default('30d')
], analyticsController.getDashboard);

/**
 * GET /api/analytics/dms
 * Get DM sending statistics
 */
router.get('/dms', [
  query('period').optional().isIn(['7d', '30d', '90d', 'all']).default('30d'),
  query('accountId').optional().isUUID()
], analyticsController.getDmStats);

/**
 * GET /api/analytics/contacts
 * Get contact/lead statistics
 */
router.get('/contacts', [
  query('period').optional().isIn(['7d', '30d', '90d', 'all']).default('30d')
], analyticsController.getContactStats);

/**
 * GET /api/analytics/automations
 * Get automation performance comparison
 */
router.get('/automations', [
  query('period').optional().isIn(['7d', '30d', '90d', 'all']).default('30d')
], analyticsController.getAutomationStats);

/**
 * GET /api/analytics/export
 * Export analytics data as CSV
 */
router.get('/export', [
  query('type').isIn(['dms', 'contacts', 'all']).withMessage('Export type required'),
  query('period').optional().isIn(['7d', '30d', '90d', 'all']).default('30d')
], analyticsController.exportData);

module.exports = router;
