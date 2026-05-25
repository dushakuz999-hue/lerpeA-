const express = require('express');
const router = express.Router();
const variantController = require('../controllers/variantController');

/**
 * @swagger
 * /api/sizes:
 *   get:
 *     summary: Получить все размеры
 *     description: Возвращает список всех доступных размеров для фильтрации товаров
 *     tags: [Sizes]
 *     responses:
 *       200:
 *         description: Список размеров успешно получен
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                   value:
 *                     type: string
 *       500:
 *         description: Внутренняя ошибка сервера
 */
router.get('/', variantController.getAllSizes);

module.exports = router;
