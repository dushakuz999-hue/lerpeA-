const { body, param } = require('express-validator');

const createCategoryValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Category name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Category name must be between 2 and 100 characters'),

  body('slug')
    .trim()
    .notEmpty()
    .withMessage('Category slug is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Category slug must be between 2 and 100 characters')
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .withMessage('Category slug must be lowercase alphanumeric with hyphens only'),
];

const updateCategoryValidation = [
  param('id')
    .notEmpty()
    .withMessage('Category ID is required')
    .isInt({ min: 1 })
    .withMessage('Category ID must be a positive integer'),

  body('name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Category name cannot be empty')
    .isLength({ min: 2, max: 100 })
    .withMessage('Category name must be between 2 and 100 characters'),

  body('slug')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Category slug cannot be empty')
    .isLength({ min: 2, max: 100 })
    .withMessage('Category slug must be between 2 and 100 characters')
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .withMessage('Category slug must be lowercase alphanumeric with hyphens only'),
];

const getCategoryByIdValidation = [
  param('id')
    .notEmpty()
    .withMessage('Category ID is required')
    .isInt({ min: 1 })
    .withMessage('Category ID must be a positive integer'),
];

const deleteCategoryValidation = [
  param('id')
    .notEmpty()
    .withMessage('Category ID is required')
    .isInt({ min: 1 })
    .withMessage('Category ID must be a positive integer'),
];

module.exports = {
  createCategoryValidation,
  updateCategoryValidation,
  getCategoryByIdValidation,
  deleteCategoryValidation,
};
