const fs = require('fs');
const path = require('path');
const { promisify } = require('util');

const unlinkAsync = promisify(fs.unlink);
const mkdirAsync = promisify(fs.mkdir);

const UPLOAD_DIR = process.env.UPLOAD_DIR || './uploads';
const BASE_URL = process.env.BASE_URL || 'http://localhost:5000';

async function ensureUploadDir() {
  try {
    await mkdirAsync(UPLOAD_DIR, { recursive: true });
  } catch (error) {
    if (error.code !== 'EEXIST') {
      throw new Error(`Failed to create upload directory: ${error.message}`);
    }
  }
}

async function uploadImage(file) {
  try {
    await ensureUploadDir();

    if (!file) {
      throw new Error('No file provided');
    }

    const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedMimeTypes.includes(file.mimetype)) {
      throw new Error('Invalid file type. Only JPEG, PNG, and WebP images are allowed');
    }

    const timestamp = Date.now();
    const ext = path.extname(file.originalname);
    const filename = `${timestamp}-${Math.random().toString(36).substring(7)}${ext}`;
    const filepath = path.join(UPLOAD_DIR, filename);

    await fs.promises.writeFile(filepath, file.buffer);

    return filename;
  } catch (error) {
    throw new Error(`Image upload failed: ${error.message}`);
  }
}

async function deleteImage(filename) {
  try {
    if (!filename) {
      throw new Error('No filename provided');
    }

    const filepath = path.join(UPLOAD_DIR, filename);

    if (!fs.existsSync(filepath)) {
      console.warn(`File not found: ${filepath}`);
      return false;
    }

    await unlinkAsync(filepath);
    return true;
  } catch (error) {
    throw new Error(`Image deletion failed: ${error.message}`);
  }
}

function getImageUrl(filename) {
  if (!filename) {
    return null;
  }

  return `${BASE_URL}/api/uploads/${filename}`;
}

module.exports = {
  uploadImage,
  deleteImage,
  getImageUrl,
  ensureUploadDir
};
