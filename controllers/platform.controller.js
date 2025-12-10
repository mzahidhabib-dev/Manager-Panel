import fs from 'fs';
import path from 'path';
import AppError from '../utils/AppError.js';
import PlatformService from '../services/platform.service.js';
import { successResponse, errorResponse } from '../utils/response.util.js';

class PlatformController {
  // Get platforms
  static async list(req, res) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 20;
      const q = req.query.q || null;

      const data = await PlatformService.list({ page, limit, q, req });
      return successResponse(res, 200, 'Platforms fetched successfully', data);
    } catch (err) {
      return errorResponse(res, err.statusCode || 500, err.message || 'Failed to fetch platforms');
    }
  }

  // Get one platform
  static async getById(req, res) {
    try {
      const { id } = req.params;
      const platform = await PlatformService.getById(id, req);
      return successResponse(res, 200, 'Platform fetched successfully', platform);
    } catch (err) {
      return errorResponse(res, err.statusCode || 500, err.message || 'Failed to fetch platform');
    }
  }

  // Add platform
  static async create(req, res, next) {
    try {
      
      if (!req.file) {
        // multer would usually error but just in case
        throw new AppError('Platform image is required', 400);
      }

      const fileRel = `uploads/platforms/${req.file.filename}`;

      const { title } = req.body;

      const platform = await PlatformService.create({ title, fileUrl: fileRel });

      // Build response image URL
      const imageUrl = platform.icon ? `${req.protocol}://${req.get('host')}/${platform.icon}` : null;

      return successResponse(res, 201, 'Platform created successfully', {
        id: platform.id,
        title: platform.title,
        status: platform.status,
        image: imageUrl,
        createdAt: platform.createdAt,
        updatedAt: platform.updatedAt,
      });
    } catch (err) {

      // console.error('❌ PlatformController.create error:', err);

      // If there was an uploaded file and error happened, try to delete the uploaded file to avoid orphan
      if (req.file) {
        const uploadedRel = `uploads/platforms/${req.file.filename}`;
        const uploadedAbs = path.join(process.cwd(), uploadedRel);
        try {
          if (fs.existsSync(uploadedAbs)) {
            fs.unlinkSync(uploadedAbs);
            console.log('🗑️ Deleted uploaded file due to create error:', uploadedAbs);
          }
        } catch (e) {
          // console.error('⚠️ Failed to clean uploaded file after create error:', uploadedAbs, e.message);
        }
      }
      if (err instanceof AppError) return next(err);
      return next(new AppError(err.message || 'Failed to create platform', 500));
    }
  }

  // PUT /platforms/:id
  // accepts optional title and optional new image (field name 'image')
  static async update(req, res, next) {
    try {
      const { id } = req.params;
      const { title } = req.body;

      const newImageRel = req.file ? `uploads/platforms/${req.file.filename}` : null;


      const { platform, oldIconRel } = await PlatformService.update({
        id,
        title,
        icon: newImageRel,
      });

      // If a new image was uploaded and there was a previous file, delete old file
      if (newImageRel && oldIconRel) {
        const oldAbs = path.join(process.cwd(), oldIconRel);
        try {
          if (fs.existsSync(oldAbs)) {
            fs.unlinkSync(oldAbs);
          } else {

            console.log('ℹ️ Old platform icon not found:', oldAbs);
          }
        } catch (err) {
          console.error('⚠️ Failed to delete old platform icon:', oldAbs, err.message);
          // don't block response on deletion failure
        }
      }

      const imageUrl = platform.icon ? `${req.protocol}://${req.get('host')}/${platform.icon}` : null;

      const response = {
        id: platform.id,
        title: platform.title,
        status: platform.status,
        image: imageUrl,
        createdAt: platform.createdAt,
        updatedAt: platform.updatedAt,
      };

      return successResponse(res, 200, 'Platform updated successfully', response);
    } catch (err) {
      // If update failed and new file uploaded, delete newly uploaded file to avoid orphan
      if (req.file) {
        const uploadedRel = `uploads/platforms/${req.file.filename}`;
        const uploadedAbs = path.join(process.cwd(), uploadedRel);
        try {
          if (fs.existsSync(uploadedAbs)) {
            fs.unlinkSync(uploadedAbs);
            console.log('🗑️ Deleted uploaded file due to error:', uploadedAbs);
          }
        } catch (e) {
          console.error('⚠️ Failed to clean uploaded file after update error:', uploadedAbs, e.message);
        }
      }

      if (err instanceof AppError) return next(err);
      
      return next(new AppError(err.message || 'Failed to update platform', 500));
    }
  }

  // DELETE /platforms/:id
  static async remove(req, res) {
    try {
      const { id } = req.params;
      const deleted = await PlatformService.remove(id);
      if (!deleted) throw new AppError('Platform not found', 404);
      return successResponse(res, 200, 'Platform deleted successfully');
    } catch (err) {
      console.error('❌ PlatformController.remove error:', err);
      return errorResponse(res, err.statusCode || 500, err.message || 'Failed to delete platform');
    }
  }
}

export default PlatformController;







