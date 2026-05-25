const express = require('express');
const router = express.Router();
const orderController = require('../../controllers/orderController');
const authMiddleware = require('../../middleware/auth');
const validate = require('../../middleware/validation');
const { body, param } = require('express-validator');

/**
 * All routes in this file require authentication
 */
router.use(authMiddleware);

/**
 * Validation rules for updating order status
 */
const updateOrderStatusValidation = [
  param('id')
    .notEmpty()
    .withMessage('Order ID is required')
    .isInt({ min: 1 })
    .withMessage('Order ID must be a positive integer'),

  body('status')
    .trim()
    .notEmpty()
    .withMessage('Status is required')
    .isIn(['New', 'Processing', 'Shipped', 'Delivered', 'Cancelled'])
    .withMessage('Status must be one of: New, Processing, Shipped, Delivered, Cancelled'),
];

/**
 * Validation rules for getting order by ID
 */
const getOrderByIdValidation = [
  param('id')
    .notEmpty()
    .withMessage('Order ID is required')
    .isInt({ min: 1 })
    .withMessage('Order ID must be a positive integer'),
];

/**
 * @swagger
 * /api/admin/orders:
 *   get:
 *     summary: Получить все заказы
 *     description: Возвращает список всех заказов с фильтрацией и пагинацией (требуется аутентификация)
 *     tags: [Admin - Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [New, Processing, Shipped, Delivered, Cancelled]
 *         description: Фильтр по статусу заказа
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
 *         description: Количество заказов на странице
 *     responses:
 *       200:
 *         description: Список заказов успешно получен
 *       401:
 *         description: Не авторизован
 *       500:
 *         description: Внутренняя ошибка сервера
 */
router.get('/', orderController.getOrders);

/**
 * @swagger
 * /api/admin/orders/{id}:
 *   get:
 *     summary: Получить заказ по ID
 *     description: Возвращает детальную информацию о заказе (требуется аутентификация)
 *     tags: [Admin - Orders]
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
 *         description: Информация о заказе
 *       401:
 *         description: Не авторизован
 *       404:
 *         description: Заказ не найден
 *       500:
 *         description: Внутренняя ошибка сервера
 */
router.get('/:id', getOrderByIdValidation, validate, orderController.getOrderById);

/**
 * @swagger
 * /api/admin/orders/{id}/status:
 *   put:
 *     summary: Обновить статус заказа
 *     description: Изменяет статус заказа (требуется аутентификация)
 *     tags: [Admin - Orders]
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
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [New, Processing, Shipped, Delivered, Cancelled]
 *                 example: Processing
 *     responses:
 *       200:
 *         description: Статус заказа успешно обновлен
 *       400:
 *         description: Ошибка валидации
 *       401:
 *         description: Не авторизован
 *       404:
 *         description: Заказ не найден
 *       500:
 *         description: Внутренняя ошибка сервера
 */
router.put('/:id/status', updateOrderStatusValidation, validate, orderController.updateOrderStatus);

module.exports = router;
