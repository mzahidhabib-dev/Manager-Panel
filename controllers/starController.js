// controllers/starController.js

import { validationResult, check } from 'express-validator';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import sequelize from '../config/db.js';
import Star from '../models/stars.js';
import Platform from '../models/platforms.js';
import StarPlatform from '../models/starPlatforms.js';
import Review from '../models/reviews.js';
// import AppUser from '../models/User.js';
import Booking from '../models/orders.js';
import formatCount from '../middlewares/formatCount.js';

// Resolve __dirname in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configure storage for multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '..', 'uploads', 'starProfileImage');
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${file.originalname}`;
    cb(null, uniqueName);
  },
});

// File filter for images only
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) cb(null, true);
  else cb(null, false);
};

// Multer middleware
const upload = multer({ storage, fileFilter });

// Image upload controller
export const uploadImage = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'No image file provided or invalid file type.',
    });
  }

  const protocol = req.protocol;
  const host = req.get('host');
  const fileUrl = `${protocol}://${host}/uploads/starProfileImage/${req.file.filename}`;

  try {
    res.status(200).json({
      success: true,
      message: 'Image uploaded successfully.',
      data: { url: fileUrl },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to save image URL to the database.',
      error: error.message,
    });
  }
};

// Validation rules
export const starValidationRules = () => {
  return [
    check('userId').notEmpty().withMessage('User ID is required.'),
    check('name').notEmpty().withMessage('Name is required.'),
    check('email').isEmail().withMessage('Valid email is required.'),
    check('phoneCode').notEmpty().withMessage('Phone code is required.'),
    check('phone')
      .notEmpty().withMessage('Phone number is required.')
      .bail()
      .isLength({ min: 10, max: 15 }).withMessage('Phone number must be between 10 and 15 digits.')
      .isInt().withMessage('Phone number must contain only numbers.'),
    check('age').isInt({ min: 18 }).withMessage('Age must be at least 18.'),
    check('gender').isIn(['male', 'female', 'other']).withMessage('Invalid gender.'),
    check('majorCategory').notEmpty().isString().withMessage('Major category is required.'),
    check('otherCategory')
      .optional()
      .custom(value => {
        if (value) {
          if (value.trim() === '') throw new Error('Other categories cannot be empty.');
          const categories = value.split(',').map(item => item.trim());
          if (!categories.every(c => c !== '')) {
            throw new Error('Each category must be non-empty.');
          }
        }
        return true;
      }),
    check('password')
      .notEmpty().withMessage('Password is required.')
      .isLength({ min: 6 }).withMessage('At least 6 characters.')
      .matches(/[A-Z]/).withMessage('At least one uppercase.')
      .matches(/[a-z]/).withMessage('At least one lowercase.')
      .matches(/[\W_]/).withMessage('At least one special character.'),
    check('language').notEmpty().withMessage('Language is required.'),
    check('country').notEmpty().withMessage('Country is required.'),
  ];
};

// Create star profile
export const createStarProfile = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ success: false, message: 'Validation failed.', data: { errors: errors.array() } });

  const {
    dp, userId, name, email, phoneCode, phone, age, gender,
    majorCategory, otherCategory, password, language, country,
    state, city, adress, about, keyword,
    audioCallPrice, videoCallPrice, audioPrice, videoPrice,
  } = req.body;

  try {
    const existingUserId = await Star.findOne({ where: { userId } });
    const existingEmail = await Star.findOne({ where: { email } });

    if (existingUserId)
      return res.status(400).json({ success: false, message: 'User ID already exists.', data: {} });
    if (existingEmail)
      return res.status(400).json({ success: false, message: 'Email already exists.', data: {} });

    const hashedPassword = await bcrypt.hash(password, 10);

    const newStar = await Star.create({
      dp: dp || null,
      userId,
      name,
      email,
      phoneCode,
      phone,
      age,
      gender,
      majorCategory,
      otherCategory: otherCategory || null,
      password: hashedPassword,
      language,
      country,
      state: state || null,
      city: city || null,
      adress: adress || null,
      about: about || null,
      keyword: keyword || null,
      audioCallPrice: audioCallPrice || null,
      videoCallPrice: videoCallPrice || null,
      audioPrice: audioPrice || null,
      videoPrice: videoPrice || null,
      userType: 'star',
      status: 1,
    });

    res.status(201).json({
      success: true,
      message: 'Star profile created successfully!',
      data: newStar,
    });
  } catch (error) {
    console.error('Error creating star profile:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating star profile.',
      data: { error: error.message },
    });
  }
};

// Update star profile
export const updateStarProfile = async (req, res) => {
  const { userId } = req.params;
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ success: false, message: 'Validation failed.', data: { errors: errors.array() } });

  const {
    dp, name, email, phoneCode, phone, age, gender, majorCategory, otherCategory,
    password, language, country, state, city, adress, about, keyword,
    audioCallPrice, videoCallPrice, audioPrice, videoPrice,
  } = req.body;

  try {
    const existingStar = await Star.findOne({ where: { userId } });
    if (!existingStar)
      return res.status(404).json({ success: false, message: 'Star not found.', data: {} });

    if (email && email !== existingStar.email) {
      const existingEmail = await Star.findOne({ where: { email } });
      if (existingEmail)
        return res.status(400).json({ success: false, message: 'Email already exists.', data: {} });
    }

    const hashedPassword = password ? await bcrypt.hash(password, 10) : existingStar.password;

    const updatedStar = await existingStar.update({
      dp: dp || existingStar.dp,
      name: name || existingStar.name,
      email: email || existingStar.email,
      phoneCode: phoneCode || existingStar.phoneCode,
      phone: phone || existingStar.phone,
      age: age || existingStar.age,
      gender: gender || existingStar.gender,
      majorCategory: majorCategory || existingStar.majorCategory,
      otherCategory: otherCategory || existingStar.otherCategory,
      password: hashedPassword,
      language: language || existingStar.language,
      country: country || existingStar.country,
      state: state || existingStar.state,
      city: city || existingStar.city,
      adress: adress || existingStar.adress,
      about: about || existingStar.about,
      keyword: keyword || existingStar.keyword,
      audioCallPrice: audioCallPrice || existingStar.audioCallPrice,
      videoCallPrice: videoCallPrice || existingStar.videoCallPrice,
      audioPrice: audioPrice || existingStar.audioPrice,
      videoPrice: videoPrice || existingStar.videoPrice,
    });

    const { catId, authToken, dob, ...filteredStar } = updatedStar.toJSON();

    res.status(200).json({
      success: true,
      message: 'Star profile updated successfully!',
      data: filteredStar,
    });
  } catch (error) {
    console.error('Error updating star profile:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating star profile.',
      data: { error: error.message },
    });
  }
};

// Export upload middleware
export { upload };
