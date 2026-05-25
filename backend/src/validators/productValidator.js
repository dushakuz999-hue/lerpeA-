const { body, param } = require('express-validator');

const createProductValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Product name is required')
    .isLength({ min: 3, max: 255 })
    .withMessage('Product name must be between 3 and 255 characters'),

  body('slug')
    .trim()
    .notEmpty()
    .withMessage('Product slug is required')
    .isLength({ min: 3, max: 255 })
    .withMessage('Product slug must be between 3 and 255 characters')
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .withMessage('Product slug must be lowercase alphanumeric with hyphens only'),

  body('brandId')
    .notEmpty()
    .withMessage('Brand ID is required')
    .isInt({ min: 1 })
    .withMessage('Brand ID must be a positive integer'),

  body('categoryId')
    .notEmpty()
    .withMessage('Category ID is required')
    .isInt({ min: 1 })
    .withMessage('Category ID must be a positive integer'),

  body('description')
    .trim()
    .notEmpty()
    .withMessage('Product description is required')
    .isLength({ min: 10 })
    .withMessage('Product description must be at least 10 characters'),

  body('price')
    .notEmpty()
    .withMessage('Product price is required')
    .isFloat({ min: 0.01 })
    .withMessage('Product price must be a positive number'),

  body('mainImage')
    .optional()
    .trim()
    .isLength({ max: 255 })
    .withMessage('Main image URL must not exceed 255 characters'),

  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean value'),

  body('variants')
    .optional()
    .isArray()
    .withMessage('Variants must be an array'),

  body('variants.*.sizeId')
    .if(body('variants').exists())
    .notEmpty()
    .withMessage('Size ID is required for each variant')
    .isInt({ min: 1 })
    .withMessage('Size ID must be a positive integer'),

  body('variants.*.stock')
    .if(body('variants').exists())
    .notEmpty()
    .withMessage('Stock is required for each variant')
    .isInt({ min: 0 })
    .withMessage('Stock must be a non-negative integer'),
];

const updateProductValidation = [
  param('id')
    .notEmpty()
    .withMessage('Product ID is required')
    .isInt({ min: 1 })
    .withMessage('Product ID must be a positive integer'),

  body('name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Product name cannot be empty')
    .isLength({ min: 3, max: 255 })
    .withMessage('Product name must be between 3 and 255 characters'),

  body('slug')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Product slug cannot be empty')
    .isLength({ min: 3, max: 255 })
    .withMessage('Product slug must be between 3 and 255 characters')
    .matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .withMessage('Product slug must be lowercase alphanumeric with hyphens only'),

  body('brandId')
    .optional()
    .notEmpty()
    .withMessage('Brand ID cannot be empty')
    .isInt({ min: 1 })
    .withMessage('Brand ID must be a positive integer'),

  body('categoryId')
    .optional()
    .notEmpty()
    .withMessage('Category ID cannot be empty')
    .isInt({ min: 1 })
    .withMessage('Category ID must be a positive integer'),

  body('description')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Product description cannot be empty')
    .isLength({ min: 10 })
    .withMessage('Product description must be at least 10 characters'),

  body('price')
    .optional()
    .notEmpty()
    .withMessage('Product price cannot be empty')
    .isFloat({ min: 0.01 })
    .withMessage('Product price must be a positive number'),

  body('mainImage')
    .optional()
    .trim()
    .isLength({ max: 255 })
    .withMessage('Main image URL must not exceed 255 characters'),

  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean value'),

  body('variants')
    .optional()
    .isArray()
    .withMessage('Variants must be an array'),

  body('variants.*.sizeId')
    .if(body('variants').exists())
    .notEmpty()
    .withMessage('Size ID is required for each variant')
    .isInt({ min: 1 })
    .withMessage('Size ID must be a positive integer'),

  body('variants.*.stock')
    .if(body('variants').exists())
    .notEmpty()
    .withMessage('Stock is required for each variant')
    .isInt({ min: 0 })
    .withMessage('Stock must be a non-negative integer'),
];

const getProductByIdValidation = [
  param('id')
    .notEmpty()
    .withMessage('Product ID is required')
    .isInt({ min: 1 })
    .withMessage('Product ID must be a positive integer'),
];

const deleteProductValidation = [
  param('id')
    .notEmpty()
    .withMessage('Product ID is required')
    .isInt({ min: 1 })
    .withMessage('Product ID must be a positive integer'),
];

module.exports = {
  createProductValidation,
  updateProductValidation,
  getProductByIdValidation,
  deleteProductValidation,
};
