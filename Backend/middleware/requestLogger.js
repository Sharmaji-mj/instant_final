// middleware/requestLogger.js - Request logging middleware
function requestLogger(req, res, next) {
  const startTime = Date.now();

  // Log request
  console.log(`→ ${req.method} ${req.url}`);

  // Override res.json to log response
  const originalJson = res.json;
  res.json = function(data) {
    const duration = Date.now() - startTime;
    console.log(`← ${req.method} ${req.url} - ${res.statusCode} (${duration}ms)`);
    return originalJson.call(this, data);
  };

  next();
}

module.exports = requestLogger;