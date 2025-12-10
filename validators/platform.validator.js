import { body, param, query } from 'express-validator';

export const createPlatformValidator = [
  body('title').notEmpty().withMessage('Platform title is required'),
  // image is a file — multer handles it; we still assume frontend sends it
];

export const updatePlatformValidator = [
  param('id').isInt().withMessage('Valid id is required'),
  body('title').optional().notEmpty().withMessage('Platform title cannot be empty'),
  // image optional - multer handles file validation
];

export const idParamValidator = [
  param('id').isInt().withMessage('Valid id is required'),
];

export const listPlatformsValidator = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1 }).toInt(),
  query('q').optional().trim(),
];
