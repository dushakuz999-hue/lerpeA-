const fs = require('fs/promises');
const path = require('path');
const sharp = require('sharp');
const { ValidationError } = require('../utils/errors');

const MAX_AVATAR_SIZE = parseInt(process.env.MAX_AVATAR_SIZE, 10) || 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

function getAvatarUploadDir() {
  return path.resolve(process.cwd(), process.env.AVATAR_UPLOAD_PATH || './uploads/avatars');
}

async function ensureAvatarDir() {
  await fs.mkdir(getAvatarUploadDir(), { recursive: true });
}

async function processAvatar(file) {
  if (!file) {
    throw new ValidationError('Файл аватара не предоставлен');
  }

  if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    throw new ValidationError('Поддерживаются только форматы JPEG, PNG, WebP');
  }

  if (file.size > MAX_AVATAR_SIZE) {
    throw new ValidationError('Размер файла не должен превышать 5 МБ');
  }

  await ensureAvatarDir();

  const ext = file.mimetype === 'image/png' ? 'png' : file.mimetype === 'image/webp' ? 'webp' : 'jpg';
  const fileName = `avatar-${Date.now()}-${Math.round(Math.random() * 1e9)}.${ext}`;
  const absolutePath = path.join(getAvatarUploadDir(), fileName);

  await sharp(file.buffer)
    .resize(200, 200, { fit: 'cover', position: 'centre' })
    .toFormat(ext === 'jpg' ? 'jpeg' : ext)
    .toFile(absolutePath);

  return `/api/uploads/avatars/${fileName}`;
}

async function deleteAvatar(avatarUrl) {
  if (!avatarUrl) {
    return;
  }

  const fileName = path.basename(avatarUrl);
  const absolutePath = path.join(getAvatarUploadDir(), fileName);

  try {
    await fs.unlink(absolutePath);
  } catch (error) {
    if (error.code !== 'ENOENT') {
      throw error;
    }
  }
}

function generateDefaultAvatar(firstName, lastName) {
  const initials = `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase() || 'U';
  return initials;
}

module.exports = {
  processAvatar,
  deleteAvatar,
  generateDefaultAvatar
};
