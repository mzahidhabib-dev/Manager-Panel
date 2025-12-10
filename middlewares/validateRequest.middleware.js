// middlewares/validateRequest.middleware.js
import { validationResult } from 'express-validator';
import { errorResponse } from '../utils/response.util.js';

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const formatted = errors.array().map(err => ({
      field: err.param,
      message: err.msg,
    }));

    return errorResponse(res, 400, 'Validation failed', formatted);
  }

  next();
};

export default validateRequest;
