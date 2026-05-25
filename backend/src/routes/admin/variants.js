const express = require('express');
const router = express.Router();
const variantController = require('../../controllers/variantController');
const authMiddleware = require('../../middleware/auth');
const validate = require('../../middleware/validation');
const {
  upsertVariantValidation,
  updateVariantStockValidation,
  deleteVariantValidation,
  bulkUpdateVariantsValidation,
  getProductVariantsValidation
} = require('../../validators/variantValidator');

/**
 * All routes require authentication
 */
router.use(authMiddleware);

/**
 * @swagger
 * /api/admin/sizes:
 *   get:
 *     summary: Получить все размеры
 *     description: Возвращает список всех доступных размеров
 *     tags: [Admin - Variants]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Список размеров
 *       401:
 *         description: Не авторизован
 */
router.get('/sizes', variantController.getAllSizes);

/**
 * @swagger
 * /api/admin/products/{productId}/variants:
 *   get:
 *     summary: Получить все варианты товара
 *     description: Возвращает список всех вариантов (размеров и остатков) для товара
 *     tags: [Admin - Variants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Список вариантов товара
 *       401:
 *         description: Не авторизован
 *       404:
 *         description: Товар не найден
 */
router.get('/products/:productId/variants', 
  getProductVariantsValidation, 
  validate, 
  variantController.getProductVariants
);

/**
 * @swagger
 * /api/admin/products/{productId}/variants:
 *   post:
 *     summary: Добавить или обновить вариант товара
 *     description: Создает новый вариант или обновляет существующий (если размер уже есть)
 *     tags: [Admin - Variants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - sizeId
 *               - stock
 *             properties:
 *               sizeId:
 *                 type: integer
 *                 example: 8
 *               stock:
 *                 type: integer
 *                 example: 15
 *     responses:
 *       200:
 *         description: Вариант успешно создан/обновлен
 *       400:
 *         description: Ошибка валидации
 *       401:
 *         description: Не авторизован
 *       404:
 *         description: Товар или размер не найден
 */
router.post('/products/:productId/variants',
  upsertVariantValidation,
  validate,
  variantController.upsertVariant
);

/**
 * @swagger
 * /api/admin/products/{productId}/variants/{sizeId}/stock:
 *   patch:
 *     summary: Обновить остаток на складе
 *     description: Быстрое обновление количества товара на складе для конкретного размера
 *     tags: [Admin - Variants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: integer
 *       - in: path
 *         name: sizeId
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - stock
 *             properties:
 *               stock:
 *                 type: integer
 *                 example: 25
 *     responses:
 *       200:
 *         description: Остаток успешно обновлен
 *       400:
 *         description: Ошибка валидации
 *       401:
 *         description: Не авторизован
 *       404:
 *         description: Вариант не найден
 */
router.patch('/products/:productId/variants/:sizeId/stock',
  updateVariantStockValidation,
  validate,
  variantController.updateVariantStock
);

/**
 * @swagger
 * /api/admin/products/{productId}/variants/{sizeId}:
 *   delete:
 *     summary: Удалить вариант товара
 *     description: Удаляет конкретный размер товара
 *     tags: [Admin - Variants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: integer
 *       - in: path
 *         name: sizeId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Вариант успешно удален
 *       401:
 *         description: Не авторизован
 *       404:
 *         description: Вариант не найден
 */
router.delete('/products/:productId/variants/:sizeId',
  deleteVariantValidation,
  validate,
  variantController.deleteVariant
);

/**
 * @swagger
 * /api/admin/products/{productId}/variants/bulk:
 *   put:
 *     summary: Массовое обновление вариантов
 *     description: Заменяет все варианты товара новым списком
 *     tags: [Admin - Variants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - variants
 *             properties:
 *               variants:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - sizeId
 *                     - stock
 *                   properties:
 *                     sizeId:
 *                       type: integer
 *                     stock:
 *                       type: integer
 *                 example:
 *                   - sizeId: 7
 *                     stock: 10
 *                   - sizeId: 8
 *                     stock: 15
 *                   - sizeId: 9
 *                     stock: 8
 *     responses:
 *       200:
 *         description: Варианты успешно обновлены
 *       400:
 *         description: Ошибка валидации
 *       401:
 *         description: Не авторизован
 *       404:
 *         description: Товар не найден
 */
router.put('/products/:productId/variants/bulk',
  bulkUpdateVariantsValidation,
  validate,
  variantController.bulkUpdateVariants
);

module.exports = router;
