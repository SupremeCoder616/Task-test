const ApiError = require('../utils/ApiError');

const notFoundHandler = (req, _res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

const errorHandler = (error, _req, res, _next) => {
  const statusCode = error.statusCode || 500;

  return res.status(statusCode).json({
    success: false,
    data: {},
    message: error.message || 'Internal server error',
    ...(error.details ? { errors: error.details } : {}),
  });
};

module.exports = {
  notFoundHandler,
  errorHandler,
};
