// testCron.js
import { runCategoryCleanup } from './cron/categoryCleanup.cron.js';
import { runPlatformCleanup } from './cron/platformCleanup.cron.js'; // 👈 add this line

(async () => {
  try {
    console.log('Running category cleanup...');
    const catResult = await runCategoryCleanup({ olderThanDays: null });

    console.log('Running platform cleanup...');
    const platResult = await runPlatformCleanup({ olderThanDays: null });

    console.log('✅ Manual cron run completed successfully');
    console.log({ catResult, platResult });

    process.exit(0);
  } catch (err) {
    console.error('❌ Manual cron failed', err);
    process.exit(1);
  }
})();
