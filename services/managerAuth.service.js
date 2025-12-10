// services/managerAuth.service.js
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import Manager from '../models/Manager.js';
import redisClient from '../config/redisClient.js';
import AppError from '../utils/AppError.js';

export default class ManagerAuthService {

  // SIGNUP API is optional, Not required in project

  static async signup({ uId, email, password }) {
    const existingUser = await Manager.findOne({ where: { uId } });
    if (existingUser) throw new AppError('uId already exists', 400);

    const hashedPassword = await bcrypt.hash(password, 10);
    const newManager = await Manager.create({ uId, email, password: hashedPassword });

    const token = jwt.sign(
      { id: newManager.id, uId: newManager.uId },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRY || '1h' }
    );

    return {
      id: newManager.id,
      uId: newManager.uId,
      email: newManager.email,
      token,
    };
  }

  static async login({ uId, password }) {
    const manager = await Manager.findOne({ where: { uId } });
    if (!manager) throw new AppError('Invalid credentials', 401);

    const isMatch = await bcrypt.compare(password, manager.password);
    if (!isMatch) throw new AppError('Invalid credentials', 401);

    const token = jwt.sign(
      { id: manager.id, uId: manager.uId },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRY || '1d' }
    );

    // Optionally include issuedAt / expiresAt in response for clients
    const decoded = jwt.decode(token);

    return {
      id: manager.id,
      uId: manager.uId,
      email: manager.email,
      token,
    };
  }

  // CHANGE PASSWORD
  static async changePassword(uId, { oldPassword, newPassword, confirmPassword }) {
    if (!oldPassword || !newPassword || !confirmPassword) {
      throw new AppError('All password fields are required', 400);
    }

    if (newPassword !== confirmPassword) {
      throw new AppError('New password and confirm password do not match', 400);
    }

    const manager = await Manager.findOne({ where: { uId } });
    if (!manager) throw new AppError('Manager not found', 404);

    const isMatch = await bcrypt.compare(oldPassword, manager.password);
    if (!isMatch) throw new AppError('Old password is incorrect', 401);

    if (oldPassword === newPassword) {
      throw new AppError('New password must be different from old password', 400);
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10); // Works, but weak in 2025. 

    // prefer instance update so hooks / timestamps fire if you have them
    await manager.update({ password: hashedPassword });

    // return a small result (so controller can include useful client-facing data)
    // return { message: 'Password changed successfully' };
  }

  // LOGOUT - blacklist token in Redis and respect token expiry
  static async logout(token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      // use token's exp to set TTL (fallback to 1 day)
      const exp = decoded.exp || Math.floor(Date.now() / 1000) + 24 * 60 * 60;
      const ttl = Math.max(1, exp - Math.floor(Date.now() / 1000));

      // store with TTL so Redis auto-cleans when JWT would expire
      await redisClient.setEx(`blacklist:${token}`, ttl, 'true');

      return { message: 'Token blacklisted successfully' };
    } catch (err) {
      // token invalid/expired
      throw new AppError('Invalid or expired token', 401);
    }
  }
}
