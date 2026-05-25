const bcrypt = require('bcrypt');

async function hashPassword(plainPassword) {
  if (!plainPassword || typeof plainPassword !== 'string') {
    throw new Error('Password must be a non-empty string');
  }

  const saltRounds = parseInt(process.env.BCRYPT_ROUNDS) || 10;
  
  try {
    const hash = await bcrypt.hash(plainPassword, saltRounds);
    return hash;
  } catch (error) {
    throw new Error(`Failed to hash password: ${error.message}`);
  }
}

async function comparePassword(plainPassword, hashedPassword) {
  if (!plainPassword || typeof plainPassword !== 'string') {
    throw new Error('Password must be a non-empty string');
  }
  
  if (!hashedPassword || typeof hashedPassword !== 'string') {
    throw new Error('Hashed password must be a non-empty string');
  }

  try {
    const isMatch = await bcrypt.compare(plainPassword, hashedPassword);
    return isMatch;
  } catch (error) {
    throw new Error(`Failed to compare password: ${error.message}`);
  }
}

function validatePasswordStrength(password) {
  const errors = [];

  if (!password || typeof password !== 'string') {
    return {
      isValid: false,
      errors: ['Password must be a non-empty string']
    };
  }

  if (password.length < 8) {
    errors.push('Пароль должен содержать минимум 8 символов');
  }

  if (!/[a-zA-Z]/.test(password)) {
    errors.push('Пароль должен содержать буквы');
  }

  if (!/\d/.test(password)) {
    errors.push('Пароль должен содержать цифры');
  }

  if (!/[!@#$%^&*()_+\-=\[\]{}|;:,.<>?/~`'"]/.test(password)) {
    errors.push('Пароль должен содержать специальные символы');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

module.exports = {
  hashPassword,
  comparePassword,
  validatePasswordStrength
};
