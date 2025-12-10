import fs from 'fs';
import path from 'path';
import { Op } from 'sequelize';
import AppError from '../utils/AppError.js';
import Platform from '../models/Platform.js';

export default class PlatformService {

  // List with pagination and optional search q
  static async list({ page = 1, limit = 20, q = null, req }) {
    const offset = (page - 1) * limit;
    const where = {};
    if (q) where.title = { [Op.like]: `%${q}%` };

    const { rows, count } = await Platform.findAndCountAll({
      where,
      order: [['createdAt', 'ASC']],
      limit,
      offset,
    });

    const data = rows.map((row) => ({
      id: row.id,
      title: row.title,
      status: row.status,
      image: row.icon ? `${req.protocol}://${req.get('host')}/${row.icon}` : null,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    }));

    return {
      data,
      meta: { total: count, page, limit, pages: Math.ceil(count / limit) || 1 },
    };
  }

   // Get by id
  static async getById(id, req) {
    const platform = await Platform.findByPk(id);
    if (!platform) throw new AppError('Platform not found', 404);

    return {
      id: platform.id,
      title: platform.title,
      status: platform.status,
      image: platform.icon ? `${req.protocol}://${req.get('host')}/${platform.icon}` : null,
      createdAt: platform.createdAt,
      updatedAt: platform.updatedAt,
    };
  }


  // Create platform
  static async create({ title, fileUrl }) {
    console.log('🟦 PlatformService.create', { title, fileUrl });

    if (!title) throw new AppError('Platform title is required', 400);
    if (!fileUrl) throw new AppError('Platform icon is required', 400);

    const exists = await Platform.findOne({ where: { title } });
    if (exists) throw new AppError('Platform title already exists', 409);

    const payload = {
      title,
      icon: fileUrl, // store relative path
      status: 1, // keep default behaviour to match deployed model
    };

    const platform = await Platform.create(payload);

    return platform;
  }

  // Update platform (may include new icon)
  static async update({ id, title, icon }) {
    const platform = await Platform.findByPk(id);
    if (!platform) throw new AppError('Platform not found', 404);

    // duplicate title check if changed
    if (title && title !== platform.title) {
      const dup = await Platform.findOne({
        where: { title, id: { [Op.ne]: id } },
      });
      if (dup) throw new AppError('Platform title already exists', 409);
      platform.title = title;
    }

    if (icon) {
      const oldIconRel = platform.icon || null;
      platform.icon = icon;
      await platform.save();
      return { platform, oldIconRel };
    }

    await platform.save();
    return { platform, oldIconRel: null };
  }

  // Soft delete (paranoid assumed). If paranoid not set, this will actually delete.
  static async remove(id) {
    const platform = await Platform.findByPk(id);
    if (!platform) throw new AppError('Platform not found', 404);

    // Remove file from disk as well (optional): here we will try to delete actual icon file
    // but not required; keep safe: attempt delete and ignore errors
    if (platform.icon) {
      const iconAbs = path.join(process.cwd(), platform.icon);
      try {
        if (fs.existsSync(iconAbs)) {
          fs.unlinkSync(iconAbs);
          console.log('🗑️ Platform icon deleted from disk:', iconAbs);
        } else {
          console.log('ℹ️ Platform icon file not found during deletion:', iconAbs);
        }
      } catch (err) {
        console.error('⚠️ Failed to delete platform icon file during remove:', iconAbs, err.message);
      }
    }

    await platform.destroy(); // soft delete if paranoid true
    return true;
  }

  

 
  // Delete orphan files in uploads/platforms (files not referenced in DB)
  static async cleanupOrphanFiles({ olderThanDays = 7 } = {}) {
    const folder = path.join(process.cwd(), 'uploads', 'platforms');
    if (!fs.existsSync(folder)) return { deleted: 0 };

    const files = fs.readdirSync(folder);

    // Get all DB icons filenames (relative path base names)
    const dbIcons = (await Platform.findAll({ attributes: ['icon'] }))
      .map(r => r.icon)
      .filter(Boolean)
      .map(i => path.basename(i).toLowerCase());

    let deleted = 0;
    const now = Date.now();

    for (const file of files) {
      try {
        const filePath = path.join(folder, file);
        const stats = fs.statSync(filePath);
        const ageDays = (now - stats.mtimeMs) / (1000 * 60 * 60 * 24);
        const ageCheck = olderThanDays != null ? ageDays > olderThanDays : true;

        if (!dbIcons.includes(file.toLowerCase()) && ageCheck) {
          fs.unlinkSync(filePath);
          deleted += 1;
        }
      } catch (err) {
        console.error('Failed to delete platform orphan file', file, err.message);
      }
    }

    return { deleted };
  }
}
