const { body, param } = require('express-validator');

const createBrandValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Brand name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Brand name must be between 2 and 100 characters'),

  body('slug')
    .trim()
    .notEmpty()
    .withMessage('Brand slug is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Brand slug must be between 2 and 100 characters')
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .withMessage('Brand slug must be lowercase alphanumeric with hyphens only'),
];

const updateBrandValidation = [
  param('id')
    .notEmpty()
    .withMessage('Brand ID is required')
    .isInt({ min: 1 })
    .withMessage('Brand ID must be a positive integer'),

  body('name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Brand name cannot be empty')
    .isLength({ min: 2, max: 100 })
    .withMessage('Brand name must be between 2 and 100 characters'),

  body('slug')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Brand slug cannot be empty')
    .isLength({ min: 2, max: 100 })
    .withMessage('Brand slug must be between 2 and 100 characters')
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .withMessage('Brand slug must be lowercase alphanumeric with hyphens only'),
];

const getBrandByIdValidation = [
  param('id')
    .notEmpty()
    .withMessage('Brand ID is required')
    .isInt({ min: 1 })
    .withMessage('Brand ID must be a positive integer'),
];

const deleteBrandValidation = [
  param('id')
    .notEmpty()
    .withMessage('Brand ID is required')
    .isInt({ min: 1 })
    .withMessage('Brand ID must be a positive integer'),
];

module.exports = {
  createBrandValidation,
  updateBrandValidation,
  getBrandByIdValidation,
  deleteBrandValidation,
};
