import cron from 'node-cron';
import SuggestionService from '../services/suggestion.service.js';

export async function runSuggestionCleanup({ olderThanDays = 7 } = {}) {
  try {
    console.log('🧹 Suggestion cleanup started...');
    const result = await SuggestionService.cleanupOrphanFiles({ olderThanDays });
    console.log(`🗑️ Deleted ${result.deleted} orphan suggestion images.`);
  } catch (err) {
    console.error('❌ Suggestion cleanup failed:', err);
  }
}

// Schedule daily cleanup at 2 AM
cron.schedule('0 2 * * *', () => runSuggestionCleanup());
