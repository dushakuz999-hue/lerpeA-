const { body } = require('express-validator');

const emailRule = body('email')
  .trim()
  .notEmpty()
  .withMessage('Заполните все поля')
  .isEmail()
  .withMessage('Некорректный формат email')
  .normalizeEmail();

const passwordRule = body('password')
  .notEmpty()
  .withMessage('Заполните все поля');

const registerValidation = [
  emailRule,
  passwordRule,
  body('passwordConfirm')
    .notEmpty()
    .withMessage('Заполните все поля')
    .custom((value, { req }) => value === req.body.password)
    .withMessage('Пароли не совпадают')
];

const loginValidation = [
  emailRule,
  passwordRule
];

module.exports = {
  registerValidation,
  loginValidation
};
