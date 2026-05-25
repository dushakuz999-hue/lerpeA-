const multer = require('multer');
const prisma = require('../config/database');
const { comparePassword, hashPassword, validatePasswordStrength } = require('../services/passwordService');
const avatarService = require('../services/avatarService');
const { AuthenticationError, ValidationError } = require('../utils/errors');

const avatarUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: parseInt(process.env.MAX_AVATAR_SIZE, 10) || 5 * 1024 * 1024
  }
});

function sanitizeClient(client) {
  return {
    id: client.id,
    email: client.email,
    firstName: client.firstName,
    lastName: client.lastName,
    phone: client.phone,
    address: client.address,
    avatarUrl: client.avatarUrl,
    createdAt: client.createdAt,
    updatedAt: client.updatedAt
  };
}

async function writeProfileLog(clientId, action, changes = null) {
  await prisma.profileLog.create({
    data: {
      clientId,
      action,
      changes
    }
  });
}

async function getProfile(req, res) {
  const [client, ordersCount] = await Promise.all([
    prisma.client.findUnique({
      where: { id: req.user.id }
    }),
    prisma.order.count({
      where: { clientId: req.user.id }
    })
  ]);

  res.json({
    user: sanitizeClient(client),
    ordersCount,
    defaultAvatar: avatarService.generateDefaultAvatar(client.firstName, client.lastName)
  });
}

async function updateProfile(req, res) {
  const { firstName, lastName, phone, address } = req.body;

  const updatedClient = await prisma.client.update({
    where: { id: req.user.id },
    data: {
      firstName,
      lastName,
      phone,
      address
    }
  });

  await writeProfileLog(req.user.id, 'profile_updated', {
    firstName,
    lastName,
    phone,
    address
  });

  res.json({
    message: 'Профиль обновлен успешно',
    user: sanitizeClient(updatedClient)
  });
}

async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body;

  const isCurrentPasswordValid = await comparePassword(currentPassword, req.user.passwordHash);
  if (!isCurrentPasswordValid) {
    const error = new AuthenticationError('Неверный текущий пароль');
    error.code = 'INCORRECT_CURRENT_PASSWORD';
    throw error;
  }

  if (currentPassword === newPassword) {
    throw new ValidationError('Новый пароль должен отличаться от текущего');
  }

  const passwordValidation = validatePasswordStrength(newPassword);
  if (!passwordValidation.isValid) {
    throw new ValidationError(passwordValidation.errors.join('. '));
  }

  const newPasswordHash = await hashPassword(newPassword);
  await prisma.client.update({
    where: { id: req.user.id },
    data: {
      passwordHash: newPasswordHash
    }
  });

  await writeProfileLog(req.user.id, 'password_changed');

  res.json({
    message: 'Пароль изменен успешно'
  });
}

async function uploadAvatar(req, res) {
  const avatarUrl = await avatarService.processAvatar(req.file);

  if (req.user.avatarUrl) {
    await avatarService.deleteAvatar(req.user.avatarUrl);
  }

  const updatedClient = await prisma.client.update({
    where: { id: req.user.id },
    data: { avatarUrl }
  });

  await writeProfileLog(req.user.id, 'avatar_uploaded', { avatarUrl });

  res.json({
    avatarUrl,
    user: sanitizeClient(updatedClient)
  });
}

async function deleteAvatar(req, res) {
  if (req.user.avatarUrl) {
    await avatarService.deleteAvatar(req.user.avatarUrl);
  }

  const updatedClient = await prisma.client.update({
    where: { id: req.user.id },
    data: { avatarUrl: null }
  });

  await writeProfileLog(req.user.id, 'avatar_deleted');

  res.json({
    message: 'Аватар удален',
    user: sanitizeClient(updatedClient)
  });
}

async function getOrders(req, res) {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const skip = (page - 1) * limit;

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where: { clientId: req.user.id },
      include: {
        items: true
      },
      orderBy: {
        createdAt: 'desc'
      },
      skip,
      take: limit
    }),
    prisma.order.count({
      where: { clientId: req.user.id }
    })
  ]);

  res.json({
    orders,
    total,
    page,
    totalPages: Math.ceil(total / limit)
  });
}

module.exports = {
  avatarUpload,
  getProfile,
  updateProfile,
  changePassword,
  uploadAvatar,
  deleteAvatar,
  getOrders
};
