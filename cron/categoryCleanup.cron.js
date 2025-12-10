import cron from 'node-cron';
import CategoryService from '../services/category.service.js';

// exported function so you can call manually
export async function runCategoryCleanup({ olderThanDays = 7 } = {}) {
  try {
    console.log('🔄 Category cleanup started...');
    const fileResult = await CategoryService.cleanupOrphanFiles({ olderThanDays });
    const deactivateResult = await CategoryService.deactivateOldCategories({ olderThanDays: 365 });
    console.log('✅ Category cleanup finished', { fileResult, deactivateResult });
    return { fileResult, deactivateResult };
  } catch (err) {
    console.error('Category cleanup failed', err);
    throw err;
  }
}

// Schedule: every day at 02:00 AM local time
cron.schedule('0 2 * * *', async () => {
  await runCategoryCleanup(); // scheduled run keeps 7 days
});

export default runCategoryCleanup;
