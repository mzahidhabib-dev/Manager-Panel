import cron from 'node-cron';
import PlatformService from '../services/platform.service.js';

// exported runner for manual invocation
export async function runPlatformCleanup({ olderThanDays = 7 } = {}) {
  try {
    console.log('🔄 Platform cleanup started...');
    const fileResult = await PlatformService.cleanupOrphanFiles({ olderThanDays });
    console.log('✅ Platform cleanup finished', { fileResult });
    return { fileResult };
  } catch (err) {
    console.error('Platform cleanup failed', err);
    throw err;
  }
}

// Schedule: every day at 02:00 AM local time
cron.schedule('0 2 * * *', async () => {
  await runPlatformCleanup(); // default 7 days
});

export default runPlatformCleanup;
