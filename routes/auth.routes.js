import express from 'express';
import multer from 'multer';
import { authenticate } from '../middlewares/middleware.js';
import { loginValidator,changePasswordValidator } from "../validators/managerAuth.validator.js";

const router = express.Router();
const upload = multer();

import ManagerAuthController from '../controllers/auth.controller.js';


// router.post('/signup',  ManagerAuthController.signup);
router.post('/login', loginValidator, ManagerAuthController.login);
router.post('/logout', authenticate,  ManagerAuthController.logout);
router.post('/changePassword', authenticate, changePasswordValidator, ManagerAuthController.changePassword);

export default router;
