const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { createOrderValidation } = require('../validators/orderValidator');
const validate = require('../middleware/validation');
const { optionalAuthMiddleware } = require('../middleware/authMiddleware');

/**
 * @swagger
 * /api/orders:
 *   post:
 *     summary: Создать новый заказ
 *     description: Создает новый заказ и уменьшает остатки товаров на складе
 *     tags: [Orders]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - customerName
 *               - phone
 *               - email
 *               - address
 *               - items
 *             properties:
 *               customerName:
 *                 type: string
 *                 example: Иван Иванов
 *               phone:
 *                 type: string
 *                 example: +79991234567
 *               email:
 *                 type: string
 *                 format: email
 *                 example: ivan@example.com
 *               address:
 *                 type: string
 *                 example: г. Москва, ул. Ленина, д. 1
 *               comment:
 *                 type: string
 *                 nullable: true
 *                 example: Позвонить за час
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - productId
 *                     - sizeId
 *                     - quantity
 *                     - price
 *                   properties:
 *                     productId:
 *                       type: integer
 *                       example: 1
 *                     sizeId:
 *                       type: integer
 *                       example: 1
 *                     quantity:
 *                       type: integer
 *                       minimum: 1
 *                       example: 2
 *                     price:
 *                       type: number
 *                       format: decimal
 *                       example: 12999.99
 *     responses:
 *       201:
 *         description: Заказ успешно создан
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Order'
 *       400:
 *         description: Ошибка валидации или недостаточно товара на складе
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Внутренняя ошибка сервера
 */
router.post('/', optionalAuthMiddleware, createOrderValidation, validate, orderController.createOrder);

module.exports = router;
