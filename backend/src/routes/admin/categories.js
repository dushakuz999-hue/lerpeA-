const express = require('express');
const router = express.Router();
const categoryController = require('../../controllers/categoryController');
const authMiddleware = require('../../middleware/auth');
const validate = require('../../middleware/validation');
const {
  createCategoryValidation,
  updateCategoryValidation,
  deleteCategoryValidation,
} = require('../../validators/categoryValidator');

/**
 * All routes in this file require authentication
 */
router.use(authMiddleware);

/**
 * @swagger
 * /api/admin/categories:
 *   get:
 *     summary: Получить все категории
 *     description: Возвращает список всех категорий (требуется аутентификация)
 *     tags: [Admin - Categories]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Список категорий успешно получен
 *       401:
 *         description: Не авторизован
 *       500:
 *         description: Внутренняя ошибка сервера
 */
router.get('/', categoryController.getCategories);

/**
 * @swagger
 * /api/admin/categories:
 *   post:
 *     summary: Создать новую категорию
 *     description: Создает новую категорию товаров (требуется аутентификация)
 *     tags: [Admin - Categories]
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
 *                 example: Кроссовки
 *     responses:
 *       201:
 *         description: Категория успешно создана
 *       400:
 *         description: Ошибка валидации
 *       401:
 *         description: Не авторизован
 *       500:
 *         description: Внутренняя ошибка сервера
 */
router.post('/', createCategoryValidation, validate, categoryController.createCategory);

/**
 * @swagger
 * /api/admin/categories/{id}:
 *   put:
 *     summary: Обновить категорию
 *     description: Обновляет существующую категорию (требуется аутентификация)
 *     tags: [Admin - Categories]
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
 *                 example: Кроссовки для бега
 *     responses:
 *       200:
 *         description: Категория успешно обновлена
 *       400:
 *         description: Ошибка валидации
 *       401:
 *         description: Не авторизован
 *       404:
 *         description: Категория не найдена
 *       500:
 *         description: Внутренняя ошибка сервера
 */
router.put('/:id', updateCategoryValidation, validate, categoryController.updateCategory);

/**
 * @swagger
 * /api/admin/categories/{id}:
 *   delete:
 *     summary: Удалить категорию
 *     description: Удаляет категорию по ID (требуется аутентификация)
 *     tags: [Admin - Categories]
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
 *         description: Категория успешно удалена
 *       401:
 *         description: Не авторизован
 *       404:
 *         description: Категория не найдена
 *       500:
 *         description: Внутренняя ошибка сервера
 */
router.delete('/:id', deleteCategoryValidation, validate, categoryController.deleteCategory);

module.exports = router;
