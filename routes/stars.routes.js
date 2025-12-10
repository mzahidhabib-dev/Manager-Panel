import express from 'express';
import multer from 'multer';
import { authenticate } from '../middlewares/middleware.js';
// import {
//   upload,
//   uploadImage,
//   createStarProfile,
//   starValidationRules,
//   addStarPlatform,
//   deleteStar,
//   fetchStarDetails,
//   deleteStarPlatform,
//   updateStarProfile,
//   fetchAllStars,
//   UpdateStarPlatform
// } from '../controllers/starsController.js';

const router = express.Router();
const uploade = multer();

// // Routes
// router.post('/imag-upload', authenticate, upload.single('image'), uploadImage);
// router.post('/create', authenticate, uploade.none(), starValidationRules(), createStarProfile);
// router.post('/update/:userId', authenticate, uploade.none(), updateStarProfile);
// router.post('/delete', authenticate, uploade.none(), deleteStar);
// router.get('/view-all', authenticate, fetchAllStars);
// router.get('/view-one/:userId', authenticate, fetchStarDetails);
// router.post('/add-platform', authenticate, uploade.none(), PlatformValidationRules(), addStarPlatform);
// router.post('/update-platform', authenticate, uploade.none(), UpdateStarPlatform);
// router.post('/deletePlatform', authenticate, uploade.none(), deleteStarPlatform);

export default router;
