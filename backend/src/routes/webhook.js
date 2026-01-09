/**
 * Webhook Routes
 * Handles incoming webhooks from Meta (Instagram)
 */

const express = require('express');
const router = express.Router();
const webhookController = require('../controllers/webhookController');

/**
 * GET /api/webhook/instagram
 * Instagram webhook verification (Meta sends GET to verify endpoint)
 */
router.get('/instagram', webhookController.verifyWebhook);

/**
 * POST /api/webhook/instagram
 * Instagram webhook events (comments, messages, etc.)
 * Note: Body is raw for signature verification (handled in index.js)
 */
router.post('/instagram', webhookController.handleWebhook);

/**
 * GET /api/webhook/status
 * Check webhook status (for debugging)
 */
router.get('/status', webhookController.getStatus);

module.exports = router;
