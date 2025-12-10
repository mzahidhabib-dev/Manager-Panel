// middlewares/middleware.js
import jwt from 'jsonwebtoken';
import redisClient from '../config/redisClient.js';

// 🛑 Blacklist token (store in Redis for 1 day)
export const blacklistToken = async (token) => {
  await redisClient.setEx(`blacklist:${token}`, 86400, 'true'); // expire in 1 day
};

// 🛡️ Authenticate Middleware
export const authenticate = async (req, res, next) => {
  const authHeader = req.headers['authorization'];

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Authorization header missing or malformed.',
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    // ✅ Check if token is blacklisted in Redis
    const isBlacklisted = await redisClient.get(`blacklist:${token}`);
    if (isBlacklisted) {
      return res.status(401).json({
        success: false,
        message: 'Token is invalid or blacklisted.',
      });
    }

    // ✅ Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    console.error('JWT Authentication Error:', error.message);

    const errorMessage =
      error.name === 'TokenExpiredError'
        ? 'Token has expired.'
        : 'Invalid or malformed token.';

    return res.status(401).json({ success: false, message: errorMessage });
  }
};
