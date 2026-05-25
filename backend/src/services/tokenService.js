const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-here';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

function generateToken(userId, email) {
  return jwt.sign({ userId, email }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET);
}

function refreshToken(oldToken) {
  const payload = verifyToken(oldToken);
  return generateToken(payload.userId, payload.email);
}

module.exports = {
  generateToken,
  verifyToken,
  refreshToken
};
