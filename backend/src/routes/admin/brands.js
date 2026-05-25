const express = require('express');
const router = express.Router();
const brandController = require('../../controllers/brandController');
const authMiddleware = require('../../middleware/auth');
const validate = require('../../middleware/validation');
const {
  createBrandValidation,
  updateBrandValidation,
  deleteBrandValidation,
} = require('../../validators/brandValidator');

/**
 * All routes in this file require authentication
 */
router.use(authMiddleware);

/**
 * @swagger
 * /api/admin/brands:
 *   get:
 *     summary: Получить все бренды
 *     description: Возвращает список всех брендов (требуется аутентификация)
 *     tags: [Admin - Brands]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Список брендов успешно получен
 *       401:
 *         description: Не авторизован
 *       500:
 *         description: Внутренняя ошибка сервера
 */
router.get('/', brandController.getBrands);

/**
 * @swagger
 * /api/admin/brands:
 *   post:
 *     summary: Создать новый бренд
 *     description: Создает новый бренд товаров (требуется аутентификация)
 *     tags: [Admin - Brands]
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
 *             properties:
 *               name:
 *                 type: string
 *                 example: Nike
 *     responses:
 *       201:
 *         description: Бренд успешно создан
 *       400:
 *         description: Ошибка валидации
 *       401:
 *         description: Не авторизован
 *       500:
 *         description: Внутренняя ошибка сервера
 */
router.post('/', createBrandValidation, validate, brandController.createBrand);

/**
 * @swagger
 * /api/admin/brands/{id}:
 *   put:
 *     summary: Обновить бренд
 *     description: Обновляет существующий бренд (требуется аутентификация)
 *     tags: [Admin - Brands]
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
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *                 example: Nike Sports
 *     responses:
 *       200:
 *         description: Бренд успешно обновлен
 *       400:
 *         description: Ошибка валидации
 *       401:
 *         description: Не авторизован
 *       404:
 *         description: Бренд не найден
 *       500:
 *         description: Внутренняя ошибка сервера
 */
router.put('/:id', updateBrandValidation, validate, brandController.updateBrand);

/**
 * @swagger
 * /api/admin/brands/{id}:
 *   delete:
 *     summary: Удалить бренд
 *     description: Удаляет бренд по ID (требуется аутентификация)
 *     tags: [Admin - Brands]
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
 *         description: Бренд успешно удален
 *       401:
 *         description: Не авторизован
 *       404:
 *         description: Бренд не найден
 *       500:
 *         description: Внутренняя ошибка сервера
 */
router.delete('/:id', deleteBrandValidation, validate, brandController.deleteBrand);

module.exports = router;
