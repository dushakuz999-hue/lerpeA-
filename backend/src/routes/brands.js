const express = require('express');
const router = express.Router();
const brandController = require('../controllers/brandController');

/**
 * @swagger
 * /api/brands:
 *   get:
 *     summary: Получить список всех брендов
 *     description: Возвращает список всех брендов товаров
 *     tags: [Brands]
 *     responses:
 *       200:
 *         description: Список брендов успешно получен
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Brand'
 *       500:
 *         description: Внутренняя ошибка сервера
 */
router.get('/', brandController.getBrands);

module.exports = router;
