import express from 'express';
import  SuggestionController from '../controllers/Suggestions.controller.js';

const router = express.Router();


router.get('/count', SuggestionController.getSuggestionCounts);
router.get('/type/:type', SuggestionController.getSuggestionsByType);
router.get('/', SuggestionController.getAllSuggestions);
router.get('/:id', SuggestionController.getSuggestionById);


export default router;
