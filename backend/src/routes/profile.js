const express = require('express');
const profileController = require('../controllers/profileController');
const validate = require('../middleware/validation');
const { authMiddleware } = require('../middleware/authMiddleware');
const {
  updateProfileValidation,
  changePasswordValidation,
  profileOrdersValidation
} = require('../validators/profileValidator');

const router = express.Router();

router.use(authMiddleware);

router.get('/', profileController.getProfile);
router.put('/', updateProfileValidation, validate, profileController.updateProfile);
router.post('/change-password', changePasswordValidation, validate, profileController.changePassword);
router.post('/avatar', profileController.avatarUpload.single('avatar'), profileController.uploadAvatar);
router.delete('/avatar', profileController.deleteAvatar);
router.get('/orders', profileOrdersValidation, validate, profileController.getOrders);

module.exports = router;
