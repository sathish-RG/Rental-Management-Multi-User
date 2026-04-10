const cron = require('node-cron');
const { deleteExpiredNotifications } = require('../controllers/notificationController');
const { runOnAllTenants } = require('./tenantContext');

let cleanupTask = null;

function scheduleNotificationCleanup() {
  if (cleanupTask) {
    cleanupTask.stop();
  }

  // Run daily at 02:00 AM server time
  cleanupTask = cron.schedule('0 2 * * *', async () => {
    try {
      await runOnAllTenants(async () => {
        const result = await deleteExpiredNotifications();
        if (result && result.deletedCount > 0) {
          console.log(`Notification cleanup job removed ${result.deletedCount} notifications.`);
        }
      });
    } catch (error) {
      console.error('Notification cleanup job failed:', error.message || error);
    }
  }, {
    scheduled: true,
    timezone: 'UTC'
  });

  cleanupTask.start();
  console.log('Notification cleanup cron job scheduled for 02:00 AM daily.');

  // Run cleanup once at startup (non-blocking)
  runOnAllTenants(async () => {
    try {
      const result = await deleteExpiredNotifications();
      if (result && result.deletedCount > 0) {
        console.log(`Startup notification cleanup removed ${result.deletedCount} notifications.`);
      }
    } catch (err) {
      console.error('Startup notification cleanup failed:', err);
    }
  });
}

module.exports = {
  scheduleNotificationCleanup
};
