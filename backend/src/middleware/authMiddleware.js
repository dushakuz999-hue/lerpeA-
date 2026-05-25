const prisma = require('../config/database');
const { verifyToken } = require('../services/tokenService');

async function resolveClient(req, res, next, { required }) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    if (!required) {
      req.user = null;
      return next();
    }

    return res.status(401).json({
      error: {
        message: 'Требуется авторизация',
        code: 'TOKEN_MISSING'
      }
    });
  }

  const [scheme, token] = authHeader.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({
      error: {
        message: 'Невалидный токен',
        code: 'TOKEN_INVALID'
      }
    });
  }

  try {
    const decoded = verifyToken(token);
    const client = await prisma.client.findUnique({
      where: { id: decoded.userId }
    });

    if (!client || !client.isActive) {
      return res.status(401).json({
        error: {
          message: 'Требуется авторизация',
          code: 'UNAUTHORIZED'
        }
      });
    }

    req.user = client;
    req.token = token;
    next();
  } catch (error) {
    return res.status(401).json({
      error: {
        message: 'Сессия истекла. Войдите снова',
        code: error.name === 'TokenExpiredError' ? 'TOKEN_EXPIRED' : 'TOKEN_INVALID'
      }
    });
  }
}

function authMiddleware(req, res, next) {
  return resolveClient(req, res, next, { required: true });
}

function optionalAuthMiddleware(req, res, next) {
  return resolveClient(req, res, next, { required: false });
}

module.exports = {
  authMiddleware,
  optionalAuthMiddleware
};
