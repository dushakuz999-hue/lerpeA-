const { body, param } = require('express-validator');

const upsertVariantValidation = [
  param('productId')
    .isInt({ min: 1 })
    .withMessage('Product ID must be a positive integer'),
  body('sizeId')
    .isInt({ min: 1 })
    .withMessage('Size ID must be a positive integer'),
  body('stock')
    .isInt({ min: 0 })
    .withMessage('Stock must be a non-negative integer')
];

const updateVariantStockValidation = [
  param('productId')
    .isInt({ min: 1 })
    .withMessage('Product ID must be a positive integer'),
  param('sizeId')
    .isInt({ min: 1 })
    .withMessage('Size ID must be a positive integer'),
  body('stock')
    .isInt({ min: 0 })
    .withMessage('Stock must be a non-negative integer')
];

const deleteVariantValidation = [
  param('productId')
    .isInt({ min: 1 })
    .withMessage('Product ID must be a positive integer'),
  param('sizeId')
    .isInt({ min: 1 })
    .withMessage('Size ID must be a positive integer')
];

const bulkUpdateVariantsValidation = [
  param('productId')
    .isInt({ min: 1 })
    .withMessage('Product ID must be a positive integer'),
  body('variants')
    .isArray()
    .withMessage('Variants must be an array'),
  body('variants.*.sizeId')
    .isInt({ min: 1 })
    .withMessage('Each variant must have a valid size ID'),
  body('variants.*.stock')
    .isInt({ min: 0 })
    .withMessage('Each variant must have a valid stock value')
];

const getProductVariantsValidation = [
  param('productId')
    .isInt({ min: 1 })
    .withMessage('Product ID must be a positive integer')
];

module.exports = {
  upsertVariantValidation,
  updateVariantStockValidation,
  deleteVariantValidation,
  bulkUpdateVariantsValidation,
  getProductVariantsValidation
};
