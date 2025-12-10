import express from 'express';
import CategoryController from '../controllers/category.controller.js';
import {
  createCategoryValidator,
  updateCategoryValidator,
  idParamValidator,
  listCategoriesValidator,
} from '../validators/category.validator.js';
import makeUploader from '../utils/upload.util.js';
import { authenticate } from '../middlewares/middleware.js';

const router = express.Router();
const uploadCategory = makeUploader('category'); // ✅ returns multer instance


router.get('/', authenticate, listCategoriesValidator, CategoryController.list);
router.get('/:id', authenticate, idParamValidator, CategoryController.getById);

router.post('/',authenticate,createCategoryValidator,uploadCategory,CategoryController.create);

router.put('/:id',authenticate,uploadCategory,updateCategoryValidator,CategoryController.update);

router.delete('/:id', authenticate, idParamValidator, CategoryController.remove);

// router.patch('/:id/status', authenticate, idParamValidator, CategoryController.setStatus);

export default router;
