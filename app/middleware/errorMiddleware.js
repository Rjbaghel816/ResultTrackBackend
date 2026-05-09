import { sendError } from '../utils/responseUtils.js';

/**
 * Global error handling middleware.
 * Catches all unhandled errors and prevents server crashes.
 */
export const errorHandler = (err, req, res, next) => {
  console.error('🔥 [Global Error Handler]:', err);

  // Sequelize Unique Constraint Error
  if (err.name === 'SequelizeUniqueConstraintError') {
    return sendError(res, 'Duplicate entry found', err, 400);
  }

  // Sequelize Validation Error
  if (err.name === 'SequelizeValidationError') {
    const messages = err.errors.map(e => e.message).join(', ');
    return sendError(res, `Validation failed: ${messages}`, err, 400);
  }

  // Default Error
  return sendError(res, err.message || 'An unexpected error occurred', err, err.status || 500);
};

/**
 * Async wrapper to eliminate try-catch blocks in controllers.
 * Usage: export const myMethod = catchAsync(async (req, res) => { ... });
 */
export const catchAsync = (fn) => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};
