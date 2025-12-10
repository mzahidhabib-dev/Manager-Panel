import CategoryService from '../services/category.service.js';
import AppError from '../utils/AppError.js';
import path from 'path';
import fs from 'fs';
import { successResponse, errorResponse } from '../utils/response.util.js';

class CategoryController {

// 🟩 Get list of categories (with pagination, filters if needed)
static async list(req, res) {
  try {
    // pass page & limit from query, no search
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;

    // Pass req to service for constructing full image URL
    const data = await CategoryService.list({ page, limit, req });

    return successResponse(res, 200, 'Categories fetched successfully', data);
  } catch (error) {
    return errorResponse(res, 500, error.message || 'Failed to fetch categories');
  }
}


  // 🟩 Get category by ID
static async getById(req, res) {
  try {
    const { id } = req.params;
    const category = await CategoryService.getById(id, req);

    return successResponse(res, 200, 'Category fetched successfully', category);
  } catch (error) {
    return errorResponse(res, error.statusCode || 500, error.message);
  }
}


  // 🟩 Create new category
static async create(req, res) {
  try {
    
    const fileUrl = req.file ? `uploads/category/${req.file.filename}` : null;

    // console.log('✅ Computed fileUrl:', fileUrl);

    const { name } = req.body;

    const category = await CategoryService.create({ name, fileUrl });


    // Build full image URL for response only
    const imageUrl = category.img
      ? `${req.protocol}://${req.get('host')}/${category.img}`
      : null;

    return successResponse(res, 201, 'Category created successfully', {
      id: category.id,
      name: category.name,
      status: category.status,
      image: imageUrl,
      createdAt: category.createdAt,
      updatedAt: category.updatedAt,
    });
  } catch (error) {
    // console.error('❌ Error in CategoryController.create:', error);
    return errorResponse(res, 500, error.message || 'Failed to create category');
  }
}



 // Update category: expects req.params.id, body.name (optional), file field 'image' (optional)
  static async update(req, res, next) {
    try {
      const { id } = req.params;
      const { name } = req.body;

      // Build relative path to save in DB if new file uploaded
      const newImageRel = req.file ? `uploads/category/${req.file.filename}` : null;
      // console.log('🟢 Update called', { id, name, newImageRel });

      // Call service to apply DB changes
      const { category, oldImgRel } = await CategoryService.update({
        id,
        name,
        image: newImageRel, // may be null
      });

      // If a new image was uploaded and there was a previous image, delete old file
      if (newImageRel && oldImgRel) {
        const oldAbs = path.join(process.cwd(), oldImgRel);
        try {
          if (fs.existsSync(oldAbs)) {
            fs.unlinkSync(oldAbs);
            // console.log('🗑️ Old image deleted:', oldAbs);
          } else {
          }
        } catch (err) {
          // console.error('⚠️ Failed to delete old image:', oldAbs, err.message);
          // do not throw — deletion failure shouldn't block successful update
        }
      }

      // Build response using full image URL (key: image)
      const imageUrl = category.img ? `${req.protocol}://${req.get('host')}/${category.img}` : null;

      const response = {
        id: category.id,
        name: category.name,
        status: category.status,
        image: imageUrl,
        createdAt: category.createdAt,
        updatedAt: category.updatedAt,
      };

      return successResponse(res, 200, 'Category updated successfully', response);
    } catch (err) {
      // If update failed and a new file was uploaded, delete the newly uploaded file to avoid orphan
      if (req.file) {
        const uploadedRel = `uploads/category/${req.file.filename}`;
        const uploadedAbs = path.join(process.cwd(), uploadedRel);
        try {
          if (fs.existsSync(uploadedAbs)) {
            fs.unlinkSync(uploadedAbs);
            // console.log('🗑️ Deleted uploaded file due to error:', uploadedAbs);
          }
        } catch (e) {
          // console.error('⚠️ Failed to clean uploaded file after error:', uploadedAbs, e.message);
        }
      }

      // If error is AppError, pass through; otherwise wrap
      if (err instanceof AppError) return next(err);
      console.error('❌ Update failed:', err);
      return next(new AppError(err.message || 'Failed to update category', 500));
    }
  }




  // 🟩 Delete category
  static async remove(req, res) {
    try {
      const { id } = req.params;
      const deleted = await CategoryService.remove(id);
      if (!deleted) throw new AppError('Category not found', 404);

      return successResponse(res, 200, 'Category deleted successfully');
    } catch (error) {
      return errorResponse(res, error.statusCode || 500, error.message);
    }
  }

  
}

export default CategoryController;
