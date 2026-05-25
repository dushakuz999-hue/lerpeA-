const { body, query } = require('express-validator');

const phoneRegex = /^(\+7|8)?[\s-]?\(?\d{3}\)?[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}$/;

const updateProfileValidation = [
  body('firstName')
    .trim()
    .notEmpty()
    .withMessage('Имя и фамилия обязательны для заполнения')
    .isLength({ max: 100 })
    .withMessage('Имя слишком длинное'),
  body('lastName')
    .trim()
    .notEmpty()
    .withMessage('Имя и фамилия обязательны для заполнения')
    .isLength({ max: 100 })
    .withMessage('Фамилия слишком длинная'),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Некорректный формат телефона')
    .matches(phoneRegex)
    .withMessage('Некорректный формат телефона'),
  body('address')
    .trim()
    .notEmpty()
    .withMessage('Адрес обязателен')
    .isLength({ min: 10 })
    .withMessage('Адрес должен содержать минимум 10 символов')
];

const changePasswordValidation = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Введите текущий пароль'),
  body('newPassword')
    .notEmpty()
    .withMessage('Введите новый пароль'),
  body('newPasswordConfirm')
    .notEmpty()
    .withMessage('Подтвердите новый пароль')
    .custom((value, { req }) => value === req.body.newPassword)
    .withMessage('Пароли не совпадают')
];

const profileOrdersValidation = [
  query('page').optional().isInt({ min: 1 }).withMessage('Некорректная страница'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Некорректный лимит')
];

module.exports = {
  updateProfileValidation,
  changePasswordValidation,
  profileOrdersValidation
};
