/**
 * 404 Not Found Middleware
 */

const notFound = (req, res, next) => {
  res.status(404).json({
    success: false,
    error: `Route not found: ${req.method} ${req.originalUrl}`,
    hint: 'Please check the API documentation for available endpoints'
  });
};

module.exports = { notFound };
