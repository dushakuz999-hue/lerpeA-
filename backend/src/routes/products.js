const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { getProductByIdValidation } = require('../validators/productValidator');
const validate = require('../middleware/validation');

/**
 * @swagger
 * /api/products:
 *   get:
 *     summary: Получить список активных товаров
 *     description: Возвращает список активных товаров с возможностью фильтрации, поиска и сортировки
 *     tags: [Products]
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Поиск по названию товара
 *       - in: query
 *         name: categoryId
 *         schema:
 *           type: integer
 *         description: Фильтр по ID категории
 *       - in: query
 *         name: brandId
 *         schema:
 *           type: integer
 *         description: Фильтр по ID бренда
 *       - in: query
 *         name: sizeId
 *         schema:
 *           type: integer
 *         description: Фильтр по ID размера
 *       - in: query
 *         name: minPrice
 *         schema:
 *           type: number
 *         description: Минимальная цена
 *       - in: query
 *         name: maxPrice
 *         schema:
 *           type: number
 *         description: Максимальная цена
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [price, name, createdAt]
 *         description: Поле для сортировки
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *         description: Порядок сортировки
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Номер страницы
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *         description: Количество товаров на странице
 *     responses:
 *       200:
 *         description: Список товаров успешно получен
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 products:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Product'
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     total:
 *                       type: integer
 *                     page:
 *                       type: integer
 *                     limit:
 *                       type: integer
 *                     totalPages:
 *                       type: integer
 *       500:
 *         description: Внутренняя ошибка сервера
 */
router.get('/', productController.getProducts);

/**
 * @swagger
 * /api/products/{id}:
 *   get:
 *     summary: Получить детальную информацию о товаре
 *     description: Возвращает полную информацию о товаре по его ID
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID товара
 *     responses:
 *       200:
 *         description: Информация о товаре успешно получена
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Product'
 *       404:
 *         description: Товар не найден
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Внутренняя ошибка сервера
 */
router.get('/:id', getProductByIdValidation, validate, productController.getProductById);

module.exports = router;
