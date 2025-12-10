import express from 'express';
import PlatformController from '../controllers/platform.controller.js';
import {
  createPlatformValidator,
  updatePlatformValidator,
  idParamValidator,
  listPlatformsValidator,
} from '../validators/platform.validator.js';
import makeUploader from '../utils/upload.util.js';
import  validateRequest  from '../middlewares/validateRequest.middleware.js'; // assume you have this pattern

const router = express.Router();

// reuse upload util: folder name 'platforms', expect field 'image'
const uploadPlatform = makeUploader('platforms', { fileField: 'image' });

// List
router.get('/', listPlatformsValidator, validateRequest, PlatformController.list);

// Get by id
router.get('/:id', idParamValidator, validateRequest, PlatformController.getById);

// Create (multipart/form-data)
router.post(
  '/',
  uploadPlatform, // multer middleware
  createPlatformValidator,
  validateRequest,
  PlatformController.create
);

// Update
router.put(
  '/:id',
  uploadPlatform, // optional file; multer will proceed even if no file sent
  updatePlatformValidator,
  validateRequest,
  PlatformController.update
);

// Delete
router.delete('/:id', idParamValidator, validateRequest, PlatformController.remove);

export default router;







// import express from 'express';
// import multer from 'multer';
// import { authenticate } from '../middlewares/middleware.js';
// import {
//   addPlatform,
//   getPlatforms,
//   getPlatformById,
//   updatePlatform,
//   deletePlatform,
//   upload
// } from '../controllers/platformController.js';

// const router = express.Router();
// const uploade = multer(); // for parsing form-data without files

// router.post('/add', authenticate, upload.single('image'), addPlatform);
// router.get('/get', authenticate, getPlatforms);
// router.get('/getone', authenticate, uploade.none(), getPlatformById);
// router.put('/update', authenticate, upload.single('image'), updatePlatform);
// router.delete('/delete', authenticate, uploade.none(), deletePlatform);

// export default router;
