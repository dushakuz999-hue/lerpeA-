const { verifyToken } = require('../services/authService');
const prisma = require('../config/database');

async function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        error: {
          message: 'Authorization header is missing',
          code: 'MISSING_TOKEN'
        }
      });
    }

    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return res.status(401).json({
        error: {
          message: 'Authorization header must be in format: Bearer <token>',
          code: 'INVALID_TOKEN_FORMAT'
        }
      });
    }

    const token = parts[1];

    let decoded;
    try {
      decoded = verifyToken(token);
    } catch (error) {
      return res.status(401).json({
        error: {
          message: 'Invalid or expired token',
          code: 'INVALID_TOKEN'
        }
      });
    }

    const admin = await prisma.admin.findUnique({
      where: { id: decoded.adminId },
      select: {
        id: true,
        login: true,
        createdAt: true
      }
    });

    if (!admin) {
      return res.status(401).json({
        error: {
          message: 'Administrator not found',
          code: 'ADMIN_NOT_FOUND'
        }
      });
    }

    req.admin = admin;
    next();
  } catch (error) {
    console.error('Authentication middleware error:', error);
    return res.status(500).json({
      error: {
        message: 'An error occurred during authentication',
        code: 'AUTH_ERROR'
      }
    });
  }
}

module.exports = authMiddleware;
