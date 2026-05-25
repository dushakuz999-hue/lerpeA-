const express = require('express');
const router = express.Router();
const authController = require('../../controllers/authController');
const validate = require('../../middleware/validation');
const { body } = require('express-validator');

/**
 * Validation rules for admin login
 */
const loginValidation = [
  body('login')
    .trim()
    .notEmpty()
    .withMessage('Login is required')
    .isLength({ min: 3, max: 100 })
    .withMessage('Login must be between 3 and 100 characters'),

  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
];

/**
 * @swagger
 * /api/admin/login:
 *   post:
 *     summary: Аутентификация администратора
 *     description: Вход в систему для администратора, возвращает JWT токен
 *     tags: [Admin - Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - login
 *               - password
 *             properties:
 *               login:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 100
 *                 example: admin
 *               password:
 *                 type: string
 *                 minLength: 6
 *                 example: admin123
 *     responses:
 *       200:
 *         description: Успешная аутентификация
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 token:
 *                   type: string
 *                   example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *                 admin:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                       example: 1
 *                     login:
 *                       type: string
 *                       example: admin
 *       400:
 *         description: Ошибка валидации
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Неверный логин или пароль
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: Invalid credentials
 *       500:
 *         description: Внутренняя ошибка сервера
 */
router.post('/login', loginValidation, validate, authController.login);

module.exports = router;
