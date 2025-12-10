// services/suggestion.service.js
import Suggestion from '../models/Suggestion.js';
import path from 'path';
import fs from 'fs';
import { Op } from 'sequelize';
import AppError from '../utils/AppError.js';

class SuggestionService {
 

  // Return paginated list (rows + total) so controller can build response
  static async list({ page = 1, limit = 20, where = {} } = {}) {
    const offset = (page - 1) * limit;
    const { count: total, rows } = await Suggestion.findAndCountAll({
      where,
      order: [['createdAt', 'ASC']],
      limit,
      offset,
    });
    return { total, rows };
  }

  static async getById(id) {
    return await Suggestion.findByPk(id);
  }

 

  static async getCounts() {
      console.log('✅ Counts route hit...');

    const [pending, accepted, created, declined] = await Promise.all([
      Suggestion.count({ where: { type: 'pending' } }),
      Suggestion.count({ where: { type: 'accepted' } }),
      Suggestion.count({ where: { type: 'created' } }),
      Suggestion.count({ where: { type: 'declined' } }),
    ]);

    return { pending, accepted, created, declined };
  }
}

export default SuggestionService;
