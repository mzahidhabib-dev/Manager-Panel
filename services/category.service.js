// services/category.service.js
import fs from 'fs';
import path from 'path';
import { Op } from 'sequelize';
import AppError from '../utils/AppError.js';
import Category from '../models/Category.js'; // matches your file

// const uploadsBase = path.join(process.cwd(), 'uploads', 'category');

export default class CategoryService {
  // create category
 static async create({ name, fileUrl }) {
  
  if (!name) throw new AppError('Category name is required', 400);

  const exists = await Category.findOne({ where: { name } });

  if (exists) throw new AppError('Category already exists', 409);

  const payload = {
    name,
    img: fileUrl || null,
    status: 1,
  };


  const category = await Category.create(payload);

  return category;
}



static async update({ id, name, image }) {
    const category = await Category.findByPk(id);
    if (!category) throw new AppError('Category not found', 404);

    // duplicate name check if name changed
    if (name && name !== category.name) {
      const dup = await Category.findOne({
        where: { name, id: { [Op.ne]: id } },
      });
      if (dup) throw new AppError('Category name already exists', 409);
      category.name = name;
    }

    // set new image relative path if provided
    if (image) {
      // keep old relative path to return it to caller if needed
      const oldImgRel = category.img || null;
      category.img = image;
      await category.save();
      return { category, oldImgRel }; // return both to controller so it can delete old file
    }

    // if no image change, just save other fields
    await category.save();
    return { category, oldImgRel: null };
  }


  // soft delete
  static async remove(id) {
    const category = await Category.findByPk(id);
    if (!category) throw new AppError('Category not found', 404);
    await category.destroy(); // paranoid enabled -> soft delete
    return true;
  }

 // get list with pagination + search
static async list({ page = 1, limit = 20, q = null, req }) {
  const offset = (page - 1) * limit;
  const where = {};
  if (q) where.name = { [Op.like]: `%${q}%` };

  const { rows, count } = await Category.findAndCountAll({
    where,
    order: [['createdAt', 'ASC']],
    limit,
    offset,
  });

  // map DB img to 'image' with full URL
  const data = rows.map((row) => ({
    id: row.id,
    name: row.name,
    status: row.status,
    image: row.img ? `${req.protocol}://${req.get('host')}/${row.img}` : null,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  }));

  return {
    data,
    meta: { total: count, page, limit, pages: Math.ceil(count / limit) || 1 },
  };
}




 // Get category by ID
static async getById(id, req) {
  const category = await Category.findByPk(id);
  if (!category) throw new AppError('Category not found', 404);

  // build full image URL
  const imageUrl = category.img
    ? `${req.protocol}://${req.get('host')}/${category.img}`
    : null;

  return {
    id: category.id,
    name: category.name,
    status: category.status,
    image: imageUrl,
    createdAt: category.createdAt,
    updatedAt: category.updatedAt,
  };
}


  

  // Delete orphan files
 static async cleanupOrphanFiles({ olderThanDays = 7 } = {}) {
  const folder = path.join(process.cwd(), 'uploads', 'category');
  if (!fs.existsSync(folder)) return { deleted: 0 };

  const files = fs.readdirSync(folder);

  // Get all DB images filenames
  const dbImgs = (await Category.findAll({ attributes: ['img'] }))
    .map(r => r.img)
    .filter(Boolean)
    .map(i => path.basename(i).toLowerCase()); // normalize

  let deleted = 0;
  const now = Date.now();

  for (const file of files) {
    try {
      const filePath = path.join(folder, file);
      const stats = fs.statSync(filePath);
      const ageDays = (now - stats.mtimeMs) / (1000 * 60 * 60 * 24);

      const ageCheck = olderThanDays != null ? ageDays > olderThanDays : true;

      if (!dbImgs.includes(file.toLowerCase()) && ageCheck) {
        fs.unlinkSync(filePath);
        deleted += 1;
      }
    } catch (err) {
      console.error('Failed to delete', file, err);
    }
  }

  return { deleted };
}


  // Deactivate old categories
  static async deactivateOldCategories({ olderThanDays = 365 } = {}) {
    const cutoff = new Date(Date.now() - olderThanDays * 24 * 60 * 60 * 1000);
    const [affected] = await Category.update(
      { status: 0 },
      { where: { updatedAt: { [Op.lt]: cutoff }, status: 1 } }
    );
    return { affected };
  }
}


