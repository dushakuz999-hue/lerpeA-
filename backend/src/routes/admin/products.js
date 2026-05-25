const express = require('express');
const router = express.Router();
const productController = require('../../controllers/productController');
const authMiddleware = require('../../middleware/auth');
const validate = require('../../middleware/validation');
const upload = require('../../middleware/upload');
const parseFormData = require('../../middleware/parseFormData');
const {
  createProductValidation,
  updateProductValidation,
  getProductByIdValidation,
  deleteProductValidation,
} = require('../../validators/productValidator');

/**
 * All routes in this file require authentication
 */
router.use(authMiddleware);

/**
 * @swagger
 * /api/admin/products:
 *   get:
 *     summary: Получить все товары (включая неактивные)
 *     description: Возвращает список всех товаров с фильтрацией и пагинацией (требуется аутентификация)
 *     tags: [Admin - Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: categoryId
 *         schema:
 *           type: integer
 *       - in: query
 *         name: brandId
 *         schema:
 *           type: integer
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *     responses:
 *       200:
 *         description: Список товаров успешно получен
 *       401:
 *         description: Не авторизован
 *       500:
 *         description: Внутренняя ошибка сервера
 */
router.get('/', productController.getProducts);

/**
 * @swagger
 * /api/admin/products:
 *   post:
 *     summary: Создать новый товар
 *     description: Создает новый товар (требуется аутентификация)
 *     tags: [Admin - Products]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - brandId
 *               - categoryId
 *               - description
 *               - price
 *             properties:
 *               name:
 *                 type: string
 *                 example: Nike Air Max 270
 *               brandId:
 *                 type: integer
 *                 example: 1
 *               categoryId:
 *                 type: integer
 *                 example: 1
 *               description:
 *                 type: string
 *                 example: Удобные кроссовки для бега
 *               price:
 *                 type: number
 *                 example: 12999.99
 *               mainImage:
 *                 type: string
 *                 nullable: true
 *               isActive:
 *                 type: boolean
 *                 default: true
 *     responses:
 *       201:
 *         description: Товар успешно создан
 *       400:
 *         description: Ошибка валидации
 *       401:
 *         description: Не авторизован
 *       500:
 *         description: Внутренняя ошибка сервера
 */
router.post('/', upload.array('images', 10), parseFormData, createProductValidation, validate, productController.createProduct);

/**
 * @swagger
 * /api/admin/products/{id}:
 *   get:
 *     summary: Получить товар по ID
 *     description: Возвращает детальную информацию о товаре (требуется аутентификация)
 *     tags: [Admin - Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Информация о товаре
 *       401:
 *         description: Не авторизован
 *       404:
 *         description: Товар не найден
 *       500:
 *         description: Внутренняя ошибка сервера
 */
router.get('/:id', getProductByIdValidation, validate, productController.getProductById);

/**
 * @swagger
 * /api/admin/products/{id}:
 *   put:
 *     summary: Обновить товар
 *     description: Обновляет существующий товар (требуется аутентификация)
 *     tags: [Admin - Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               brandId:
 *                 type: integer
 *               categoryId:
 *                 type: integer
 *               description:
 *                 type: string
 *               price:
 *                 type: number
 *               mainImage:
 *                 type: string
 *               isActive:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Товар успешно обновлен
 *       400:
 *         description: Ошибка валидации
 *       401:
 *         description: Не авторизован
 *       404:
 *         description: Товар не найден
 *       500:
 *         description: Внутренняя ошибка сервера
 */
router.put('/:id', upload.array('images', 10), parseFormData, updateProductValidation, validate, productController.updateProduct);

/**
 * @swagger
 * /api/admin/products/{id}:
 *   delete:
 *     summary: Удалить товар
 *     description: Удаляет товар по ID (требуется аутентификация)
 *     tags: [Admin - Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Товар успешно удален
 *       401:
 *         description: Не авторизован
 *       404:
 *         description: Товар не найден
 *       500:
 *         description: Внутренняя ошибка сервера
 */
router.delete('/:id', deleteProductValidation, validate, productController.deleteProduct);

module.exports = router;
