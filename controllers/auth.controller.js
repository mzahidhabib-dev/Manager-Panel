// controllers/auth.controller.js
import { validationResult } from 'express-validator';
import { successResponse } from '../utils/response.util.js';
import AppError from '../utils/AppError.js';
import ManagerAuthService from '../services/managerAuth.service.js';

export default class ManagerAuthController {
  // LOGIN
  static async login(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) throw new AppError(errors.array()[0].msg, 400);

      const data = await ManagerAuthService.login(req.body);
      return successResponse(res, 200, 'Login successful', data);
    } catch (error) {
      // pass to global error handler
      return next(error);
    }
  }

  // CHANGE PASSWORD
  static async changePassword(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) throw new AppError(errors.array()[0].msg, 400);

      const { uId } = req.user; // set by authenticate middleware
      const { oldPassword, newPassword, confirmPassword } = req.body;

      const result = await ManagerAuthService.changePassword(uId, {
        oldPassword,
        newPassword,
        confirmPassword,
      });

      return successResponse(res, 200, 'Password changed successfully', result);
    } catch (error) {
      return next(error);
    }
  }

  // LOGOUT
  static async logout(req, res, next) {
    try {
      const token = req.headers.authorization?.split(' ')[1];
      if (!token) throw new AppError('Token is required', 400);

      const result = await ManagerAuthService.logout(token);
      return successResponse(res, 200, 'Logout successful', result);
    } catch (error) {
      return next(error);
    }
  }
}




