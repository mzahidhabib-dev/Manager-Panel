// controllers/Suggestions.controller.js
import SuggestionService from '../services/suggestion.service.js';
import AppError from '../utils/AppError.js';
import { successResponse, errorResponse } from '../utils/response.util.js';
import path from 'path';
import fs from 'fs';

// helper to build full image URL from dp column
const buildImageUrl = (req, dpPath) => {
  if (!dpPath) return null;
  // if dp already full url, return it
  if (/^https?:\/\//i.test(dpPath)) return dpPath;
  return `${req.protocol}://${req.get('host')}/${dpPath.replace(/^[\\/]+/, '')}`;
};

class SuggestionsController {
  

  static async getAllSuggestions(req, res) {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const where = {};
    if (req.query.type) where.type = req.query.type;
    if (req.query.status) where.status = req.query.status;

    const { total, rows } = await SuggestionService.list({ page, limit, where });

    const mapped = rows.map((r) => {
      const rec = r.toJSON ? r.toJSON() : r;
      const imageUrl = buildImageUrl(req, rec.dp);
      delete rec.dp;
      return { image: imageUrl, ...rec }; // image on top
    });

    return successResponse(res, 200, 'Suggestions fetched successfully', {
      total,
      page,
      limit,
      data: mapped,
    });
  } catch (err) {
    console.error('❌ getAllSuggestions:', err);
    return errorResponse(res, err.statusCode || 500, err.message || 'Failed to fetch suggestions');
  }
}


  // GET /api/suggestions/:id
static async getSuggestionById(req, res) {
  try {
    const { id } = req.params;
    const rec = await SuggestionService.getById(id);
    if (!rec) return errorResponse(res, 404, 'Suggestion not found');

    const obj = rec.toJSON ? rec.toJSON() : rec;

    // Build image URL and move image field to the top
    const formatted = {
      image: buildImageUrl(req, obj.dp),
      ...obj,
    };

    delete formatted.dp; // remove dp from response

    return successResponse(res, 200, 'Suggestion fetched successfully', formatted);
  } catch (err) {
    return errorResponse(res, err.statusCode || 500, err.message || 'Failed to fetch suggestion');
  }
}
 

  // ✅ 1. Accept Suggestion
  static async acceptSuggestion(req, res) {
    try {
      const { id } = req.params;
      const suggestion = await SuggestionService.getById(id);
      if (!suggestion) throw new AppError('Suggestion not found', 404);

      if (suggestion.type !== 'pending') {
        throw new AppError(`Cannot accept — current status is '${suggestion.type}'`, 400);
      }

      suggestion.type = 'accepted';
      await suggestion.save();

      const data = suggestion.toJSON();
      data.image = buildImageUrl(req, data.dp);
      delete data.dp;

      return successResponse(res, 200, 'Suggestion accepted successfully', data);
    } catch (err) {
      console.error('❌ acceptSuggestion:', err);
      return errorResponse(res, err.statusCode || 500, err.message || 'Failed to accept suggestion');
    }
  }

  // ✅ 2. Decline Suggestion
  static async declineSuggestion(req, res) {
    try {
      const { id } = req.params;
      const suggestion = await SuggestionService.getById(id);
      if (!suggestion) throw new AppError('Suggestion not found', 404);

      if (suggestion.type !== 'pending') {
        throw new AppError(`Cannot decline — current status is '${suggestion.type}'`, 400);
      }

      suggestion.type = 'declined';
      await suggestion.save();

      const data = suggestion.toJSON();
      data.image = buildImageUrl(req, data.dp);
      delete data.dp;

      return successResponse(res, 200, 'Suggestion declined successfully', data);
    } catch (err) {
      console.error('❌ declineSuggestion:', err);
      return errorResponse(res, err.statusCode || 500, err.message || 'Failed to decline suggestion');
    }
  }

  // ✅ 3. Mark as Created (only if accepted)
  static async markAsCreated(req, res) {
    try {
      const { id } = req.params;
      const suggestion = await SuggestionService.getById(id);
      if (!suggestion) throw new AppError('Suggestion not found', 404);

      if (suggestion.type === 'pending')
        throw new AppError('Accept this suggestion first before marking as created', 400);

      if (suggestion.type === 'declined')
        throw new AppError('Cannot mark as created — this suggestion was declined', 400);

      if (suggestion.type === 'created')
        throw new AppError('Already marked as created', 400);

      suggestion.type = 'created';
      await suggestion.save();

      const data = suggestion.toJSON();
      data.image = buildImageUrl(req, data.dp);
      delete data.dp;

      return successResponse(res, 200, 'Suggestion marked as created successfully', data);
    } catch (err) {
      console.error('❌ markAsCreated:', err);
      return errorResponse(res, err.statusCode || 500, err.message || 'Failed to mark as created');
    }
  }

  // ✅ 4. Get Counts of All Types
  static async getSuggestionCounts(req, res) {
      console.log('✅ Counts route hit');

    try {
      const counts = await SuggestionService.getCounts();
      return successResponse(res, 200, 'Suggestion counts fetched successfully', counts);
    } catch (err) {
      console.error('❌ getSuggestionCounts:', err);
      return errorResponse(res, 500, 'Failed to fetch suggestion counts');
    }
  }

  // ✅ 5. Get Suggestions by Type (Pending / Accepted / Created / Declined)
  static async getSuggestionsByType(req, res) {
    try {
      const { type } = req.params;
      const page = parseInt(req.query.page, 10) || 1;
      const limit = parseInt(req.query.limit, 10) || 20;

      const validTypes = ['pending', 'accepted', 'created', 'declined'];
      if (!validTypes.includes(type))
        throw new AppError('Invalid type provided', 400);

      const { total, rows } = await SuggestionService.list({
        page,
        limit,
        where: { type },
      });

      const data = rows.map((r) => {
        const rec = r.toJSON();
        rec.image = buildImageUrl(req, rec.dp);
        delete rec.dp;
        return rec;
      });

      return successResponse(res, 200, `Fetched ${type} suggestions successfully`, {
        total,
        page,
        limit,
        data,
      });
    } catch (err) {
      console.error('❌ getSuggestionsByType:', err);
      return errorResponse(res, err.statusCode || 500, err.message || 'Failed to fetch suggestions');
    }
  }
}

export default SuggestionsController;
