//validators/category.validator.js
import { body, param, query } from 'express-validator';

export const createCategoryValidator = [
  body('name').notEmpty().withMessage('Category name is required'),
  // body('image').notEmpty().withMessage('Category image is required'),
  // type/status validations if required in future
];

export const updateCategoryValidator = [
  body('id').isInt().withMessage('Valid id is required'),
  body('name').optional().notEmpty().withMessage('Category name cannot be empty'),
  body('image').optional().notEmpty().withMessage('Category image cannot be empty'),
];

export const idParamValidator = [
  param('id').isInt().withMessage('Valid id is required'),
];

export const listCategoriesValidator = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1 }).toInt(),
  query('q').optional().trim(),
];
