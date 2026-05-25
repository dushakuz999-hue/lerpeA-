const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const prisma = require('../config/database');

async function authenticate(login, password) {
  try {
    const admin = await prisma.admin.findUnique({
      where: { login }
    });

    if (!admin) {
      return null;
    }

    const isPasswordValid = await comparePassword(password, admin.passwordHash);

    if (!isPasswordValid) {
      return null;
    }

    const { passwordHash, ...adminWithoutPassword } = admin;
    return adminWithoutPassword;
  } catch (error) {
    throw new Error(`Authentication error: ${error.message}`);
  }
}

function generateToken(adminId) {
  const payload = { adminId };
  const secret = process.env.JWT_SECRET || 'your-secret-key-here';
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';

  return jwt.sign(payload, secret, { expiresIn });
}

function verifyToken(token) {
  try {
    const secret = process.env.JWT_SECRET || 'your-secret-key-here';
    return jwt.verify(token, secret);
  } catch (error) {
    throw new Error(`Token verification failed: ${error.message}`);
  }
}

async function hashPassword(password) {
  const saltRounds = 10;
  return bcrypt.hash(password, saltRounds);
}

async function comparePassword(password, hash) {
  return bcrypt.compare(password, hash);
}

module.exports = {
  authenticate,
  generateToken,
  verifyToken,
  hashPassword,
  comparePassword
};
