const { env } = require('../config/env');
const ApiError = require('../utils/ApiError');

function notFoundHandler(req, res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

function mapDatabaseError(err) {
  if (!err || !err.code) return null;

  switch (err.code) {
    case '23505':
      return new ApiError(409, 'A record with this unique value already exists.');
    case '23503':
      return new ApiError(400, 'Referenced record does not exist or is still in use.');
    case '23514':
      return new ApiError(400, 'Provided values violate database validation constraints.');
    case '22P02':
      return new ApiError(400, 'Invalid identifier or data format.');
    default:
      return null;
  }
}

function errorHandler(err, req, res, _next) {
  const mappedDbError = mapDatabaseError(err);
  const resolvedError = mappedDbError || err;

  const statusCode = resolvedError.statusCode || 500;
  const message =
    statusCode >= 500 && env.nodeEnv === 'production'
      ? 'Internal server error. Please try again later.'
      : resolvedError.message || 'An unexpected error occurred.';

  if (statusCode >= 500 && env.nodeEnv !== 'test') {
    console.error('[Error]', {
      path: req.originalUrl,
      method: req.method,
      message: err.message,
      stack: env.nodeEnv === 'development' ? err.stack : undefined,
    });
  }

  const payload = {
    success: false,
    message,
  };

  if (resolvedError.details) {
    payload.errors = resolvedError.details;
  }

  res.status(statusCode).json(payload);
}

module.exports = { notFoundHandler, errorHandler };
