/**
 * Instagram Service
 * Handles all Instagram Graph API interactions
 */

const axios = require('axios');
const logger = require('../utils/logger');

const GRAPH_API_VERSION = 'v18.0';
const GRAPH_API_BASE = `https://graph.facebook.com/${GRAPH_API_VERSION}`;

/**
 * Exchange OAuth code for access token
 */
exports.exchangeCodeForToken = async (code) => {
  try {
    const response = await axios.get(`${GRAPH_API_BASE}/oauth/access_token`, {
      params: {
        client_id: process.env.META_APP_ID,
        client_secret: process.env.META_APP_SECRET,
        redirect_uri: process.env.INSTAGRAM_REDIRECT_URI,
        code
      }
    });

    const { access_token, token_type, expires_in } = response.data;

    // Exchange for long-lived token
    const longLivedResponse = await axios.get(`${GRAPH_API_BASE}/oauth/access_token`, {
      params: {
        grant_type: 'fb_exchange_token',
        client_id: process.env.META_APP_ID,
        client_secret: process.env.META_APP_SECRET,
        fb_exchange_token: access_token
      }
    });

    return {
      access_token: longLivedResponse.data.access_token,
      token_type: longLivedResponse.data.token_type,
      expires_at: longLivedResponse.data.expires_in // seconds until expiration
    };
  } catch (error) {
    logger.error('Token exchange error:', error.response?.data || error.message);
    throw new Error(error.response?.data?.error?.message || 'Failed to exchange code for token');
  }
};

/**
 * Get connected Instagram account info
 */
exports.getAccountInfo = async (accessToken) => {
  try {
    // First, get the Facebook Pages connected to this user
    const pagesResponse = await axios.get(`${GRAPH_API_BASE}/me/accounts`, {
      params: {
        access_token: accessToken,
        fields: 'id,name,instagram_business_account'
      }
    });

    const pages = pagesResponse.data.data || [];
    
    // Find a page with Instagram business account
    const pageWithInstagram = pages.find(page => page.instagram_business_account);
    
    if (!pageWithInstagram) {
      throw new Error('No Instagram Business or Creator account found. Please connect your Instagram to a Facebook Page.');
    }

    const instagramAccountId = pageWithInstagram.instagram_business_account.id;

    // Get Instagram account details
    const igResponse = await axios.get(`${GRAPH_API_BASE}/${instagramAccountId}`, {
      params: {
        access_token: accessToken,
        fields: 'id,username,name,profile_picture_url,followers_count,media_count,account_type,biography'
      }
    });

    return {
      ...igResponse.data,
      page_id: pageWithInstagram.id,
      page_name: pageWithInstagram.name
    };
  } catch (error) {
    logger.error('Get account info error:', error.response?.data || error.message);
    throw new Error(error.response?.data?.error?.message || 'Failed to get Instagram account info');
  }
};

/**
 * Get Instagram media (posts/reels)
 */
exports.getMedia = async (accessToken, instagramAccountId, limit = 25, cursor = null) => {
  try {
    const params = {
      access_token: accessToken,
      fields: 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,comments_count,like_count',
      limit
    };

    if (cursor) {
      params.after = cursor;
    }

    const response = await axios.get(`${GRAPH_API_BASE}/${instagramAccountId}/media`, {
      params
    });

    return {
      media: response.data.data || [],
      paging: response.data.paging || null
    };
  } catch (error) {
    logger.error('Get media error:', error.response?.data || error.message);
    throw new Error(error.response?.data?.error?.message || 'Failed to get media');
  }
};

/**
 * Get comments on a media object
 */
exports.getComments = async (accessToken, mediaId, limit = 50) => {
  try {
    const response = await axios.get(`${GRAPH_API_BASE}/${mediaId}/comments`, {
      params: {
        access_token: accessToken,
        fields: 'id,text,username,timestamp,from{id,username}',
        limit
      }
    });

    return response.data.data || [];
  } catch (error) {
    logger.error('Get comments error:', error.response?.data || error.message);
    throw new Error(error.response?.data?.error?.message || 'Failed to get comments');
  }
};

/**
 * Send Instagram Direct Message
 * Uses the Messenger Platform Send API
 */
exports.sendDirectMessage = async (accessToken, pageId, recipientIgsid, message, quickReplies = null) => {
  try {
    const messageData = {
      recipient: {
        id: recipientIgsid
      },
      message: {
        text: message
      }
    };

    // Add quick replies if provided
    if (quickReplies && quickReplies.length > 0) {
      messageData.message.quick_replies = quickReplies.map(qr => ({
        content_type: 'text',
        title: qr.title,
        payload: qr.payload
      }));
    }

    const response = await axios.post(
      `${GRAPH_API_BASE}/${pageId}/messages`,
      messageData,
      {
        params: { access_token: accessToken }
      }
    );

    logger.info(`DM sent to ${recipientIgsid}: ${message.substring(0, 50)}...`);
    
    return {
      success: true,
      messageId: response.data.message_id,
      recipientId: response.data.recipient_id
    };
  } catch (error) {
    logger.error('Send DM error:', error.response?.data || error.message);
    
    // Check for specific error codes
    const errorCode = error.response?.data?.error?.code;
    const errorMessage = error.response?.data?.error?.message;

    if (errorCode === 10 || errorCode === 100) {
      throw new Error('Cannot message this user - they may have blocked messages or the 24-hour window has closed');
    }

    if (errorCode === 4) {
      throw new Error('Rate limit exceeded - too many messages sent');
    }

    throw new Error(errorMessage || 'Failed to send direct message');
  }
};

/**
 * Send message with button (link)
 */
exports.sendMessageWithLink = async (accessToken, pageId, recipientIgsid, message, link, buttonText = 'Get Link') => {
  try {
    const messageData = {
      recipient: {
        id: recipientIgsid
      },
      message: {
        attachment: {
          type: 'template',
          payload: {
            template_type: 'button',
            text: message,
            buttons: [
              {
                type: 'web_url',
                url: link,
                title: buttonText
              }
            ]
          }
        }
      }
    };

    const response = await axios.post(
      `${GRAPH_API_BASE}/${pageId}/messages`,
      messageData,
      {
        params: { access_token: accessToken }
      }
    );

    logger.info(`DM with link sent to ${recipientIgsid}`);
    
    return {
      success: true,
      messageId: response.data.message_id,
      recipientId: response.data.recipient_id
    };
  } catch (error) {
    logger.error('Send DM with link error:', error.response?.data || error.message);
    throw new Error(error.response?.data?.error?.message || 'Failed to send message with link');
  }
};

/**
 * Reply to a comment publicly
 */
exports.replyToComment = async (accessToken, commentId, message) => {
  try {
    const response = await axios.post(
      `${GRAPH_API_BASE}/${commentId}/replies`,
      { message },
      {
        params: { access_token: accessToken }
      }
    );

    return {
      success: true,
      commentId: response.data.id
    };
  } catch (error) {
    logger.error('Reply to comment error:', error.response?.data || error.message);
    throw new Error(error.response?.data?.error?.message || 'Failed to reply to comment');
  }
};

/**
 * Get user info from Instagram Scoped User ID
 */
exports.getUserInfo = async (accessToken, igsid) => {
  try {
    const response = await axios.get(`${GRAPH_API_BASE}/${igsid}`, {
      params: {
        access_token: accessToken,
        fields: 'id,username,name,profile_pic'
      }
    });

    return response.data;
  } catch (error) {
    logger.error('Get user info error:', error.response?.data || error.message);
    return null; // User info is optional, don't throw
  }
};

/**
 * Subscribe to webhooks for a page
 */
exports.subscribeToWebhooks = async (accessToken, pageId) => {
  try {
    const response = await axios.post(
      `${GRAPH_API_BASE}/${pageId}/subscribed_apps`,
      {
        subscribed_fields: ['messages', 'messaging_postbacks', 'feed']
      },
      {
        params: { access_token: accessToken }
      }
    );

    return response.data.success;
  } catch (error) {
    logger.error('Webhook subscription error:', error.response?.data || error.message);
    throw new Error(error.response?.data?.error?.message || 'Failed to subscribe to webhooks');
  }
};

/**
 * Refresh long-lived access token
 */
exports.refreshAccessToken = async (accessToken) => {
  try {
    const response = await axios.get(`${GRAPH_API_BASE}/oauth/access_token`, {
      params: {
        grant_type: 'fb_exchange_token',
        client_id: process.env.META_APP_ID,
        client_secret: process.env.META_APP_SECRET,
        fb_exchange_token: accessToken
      }
    });

    return {
      access_token: response.data.access_token,
      expires_at: response.data.expires_in
    };
  } catch (error) {
    logger.error('Token refresh error:', error.response?.data || error.message);
    throw new Error('Failed to refresh access token');
  }
};
