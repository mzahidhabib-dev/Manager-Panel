// middlewares/errorHandler.js
import AppError from '../utils/AppError.js';
import { errorResponse } from '../utils/response.util.js';

/**
 * Global Express error handler.
 * Always register this AFTER your routes: app.use(errorHandler);
 */
export const errorHandler = (err, req, res, next) => {
  // Normalize: if not AppError, wrap it (so clients always get structured response)
  if (!(err instanceof AppError)) {
    // Log unexpected error to console (or a real logger in production)
    console.error('🔥 Unhandled Error:', err);
    // Do not expose internal details in production
    const generic = new AppError('Internal server error', 500);
    return errorResponse(res, generic.statusCode, generic.message);
  }

  // Operational/AppError: return formatted response
  // (errorResponse keeps your existing response shape)
  return errorResponse(res, err.statusCode, err.message);
};
