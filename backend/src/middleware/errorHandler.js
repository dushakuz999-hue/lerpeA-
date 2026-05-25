const { Prisma } = require('@prisma/client');

class AppError extends Error {
  constructor(message, statusCode, code = null, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

const handlePrismaError = (error) => {
  if (error.code === 'P2002') {
    const field = error.meta?.target?.[0] || 'field';
    return new AppError(
      `A record with this ${field} already exists`,
      409,
      'DUPLICATE_ENTRY',
      { field }
    );
  }

  if (error.code === 'P2025') {
    return new AppError(
      'The requested resource was not found',
      404,
      'NOT_FOUND'
    );
  }

  if (error.code === 'P2003') {
    return new AppError(
      'Invalid reference to related resource',
      400,
      'INVALID_REFERENCE'
    );
  }

  if (error.code === 'P1001' || error.code === 'P1002') {
    return new AppError(
      'Database connection error',
      503,
      'DATABASE_UNAVAILABLE'
    );
  }

  return new AppError(
    'A database error occurred',
    500,
    'DATABASE_ERROR'
  );
};

const handleJWTError = (error) => {
  if (error.name === 'JsonWebTokenError') {
    return new AppError('Invalid authentication token', 401, 'INVALID_TOKEN');
  }
  if (error.name === 'TokenExpiredError') {
    return new AppError('Authentication token has expired', 401, 'TOKEN_EXPIRED');
  }
  return error;
};

const handleValidationError = (errors) => {
  return new AppError(
    'Validation failed',
    400,
    'VALIDATION_ERROR',
    errors
  );
};

const sendErrorDev = (err, res) => {
  res.status(err.statusCode).json({
    error: {
      message: err.message,
      code: err.code,
      details: err.details,
      stack: err.stack,
      error: err
    }
  });
};

const sendErrorProd = (err, res) => {
  if (err.isOperational) {
    res.status(err.statusCode).json({
      error: {
        message: err.message,
        code: err.code,
        details: err.details
      }
    });
  } else {
    console.error('ERROR 💥', err);
    res.status(500).json({
      error: {
        message: 'An unexpected error occurred',
        code: 'INTERNAL_ERROR'
      }
    });
  }
};

const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.code = err.code || 'INTERNAL_ERROR';

  if (err.statusCode >= 500) {
    console.error('Server Error:', {
      message: err.message,
      code: err.code,
      stack: err.stack,
      url: req.originalUrl,
      method: req.method,
      timestamp: new Date().toISOString()
    });
  } else if (err.statusCode === 401) {
    console.warn('Authentication Failure:', {
      message: err.message,
      url: req.originalUrl,
      ip: req.ip,
      timestamp: new Date().toISOString()
    });
  }

  let error = { ...err };
  error.message = err.message;
  error.statusCode = err.statusCode;
  error.code = err.code;
  error.details = err.details;
  error.isOperational = err.isOperational;

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    error = handlePrismaError(err);
  }

  if (err instanceof Prisma.PrismaClientValidationError) {
    error = new AppError('Invalid data provided', 400, 'VALIDATION_ERROR');
  }

  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    error = handleJWTError(err);
  }

  if (err.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') {
      error = new AppError('File size is too large', 413, 'FILE_TOO_LARGE');
    } else if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      error = new AppError('Unexpected file field', 400, 'INVALID_FILE_FIELD');
    } else {
      error = new AppError('File upload error', 400, 'FILE_UPLOAD_ERROR');
    }
  }

  if (process.env.NODE_ENV === 'development') {
    sendErrorDev(error, res);
  } else {
    sendErrorProd(error, res);
  }
};

const notFoundHandler = (req, res, next) => {
  const error = new AppError(
    `Cannot ${req.method} ${req.originalUrl}`,
    404,
    'NOT_FOUND'
  );
  next(error);
};

module.exports = {
  errorHandler,
  notFoundHandler,
  AppError
};
