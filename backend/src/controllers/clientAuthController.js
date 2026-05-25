const prisma = require('../config/database');
const { hashPassword, comparePassword, validatePasswordStrength } = require('../services/passwordService');
const { generateToken } = require('../services/tokenService');
const { AuthenticationError, ConflictError, ValidationError } = require('../utils/errors');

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

function getLockConfig() {
  return {
    maxAttempts: parseInt(process.env.MAX_LOGIN_ATTEMPTS, 10) || 5,
    lockDuration: parseInt(process.env.LOGIN_LOCK_DURATION, 10) || 15 * 60 * 1000
  };
}

async function register(req, res) {
  const { email, password } = req.body;

  const existingClient = await prisma.client.findUnique({
    where: { email }
  });

  if (existingClient) {
    throw new ConflictError('Email уже зарегистрирован');
  }

  const passwordValidation = validatePasswordStrength(password);
  if (!passwordValidation.isValid) {
    throw new ValidationError(passwordValidation.errors.join('. '));
  }

  const passwordHash = await hashPassword(password);
  const client = await prisma.client.create({
    data: {
      email,
      passwordHash
    }
  });

  const token = generateToken(client.id, client.email);

  res.status(201).json({
    token,
    user: sanitizeClient(client)
  });
}

async function login(req, res) {
  const { email, password } = req.body;
  const { maxAttempts, lockDuration } = getLockConfig();

  const client = await prisma.client.findUnique({
    where: { email }
  });

  const invalidCredentialsError = new AuthenticationError('Неверный email или пароль');
  invalidCredentialsError.code = 'INVALID_CREDENTIALS';

  if (!client || !client.isActive) {
    throw invalidCredentialsError;
  }

  if (client.failedLoginAttempts >= maxAttempts && client.lastFailedLogin) {
    const lockUntil = new Date(client.lastFailedLogin.getTime() + lockDuration);
    if (lockUntil > new Date()) {
      const error = new AuthenticationError('Аккаунт временно заблокирован. Попробуйте через 15 минут');
      error.code = 'ACCOUNT_LOCKED';
      throw error;
    }
  }

  const isPasswordValid = await comparePassword(password, client.passwordHash);
  if (!isPasswordValid) {
    await prisma.client.update({
      where: { id: client.id },
      data: {
        failedLoginAttempts: client.failedLoginAttempts + 1,
        lastFailedLogin: new Date()
      }
    });

    throw invalidCredentialsError;
  }

  const updatedClient = await prisma.client.update({
    where: { id: client.id },
    data: {
      failedLoginAttempts: 0,
      lastFailedLogin: null
    }
  });

  const token = generateToken(updatedClient.id, updatedClient.email);

  res.json({
    token,
    user: sanitizeClient(updatedClient)
  });
}

async function logout(req, res) {
  res.json({ message: 'Вы успешно вышли из системы' });
}

async function getCurrentUser(req, res) {
  res.json({
    user: sanitizeClient(req.user)
  });
}

module.exports = {
  register,
  login,
  logout,
  getCurrentUser
};
