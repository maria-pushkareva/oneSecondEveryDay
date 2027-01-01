require('dotenv').config();

const TelegramBot = require('node-telegram-bot-api');
const cron = require('node-cron');

const token = process.env.TELEGRAM_BOT_TOKEN;
const chatId = process.env.TELEGRAM_CHAT_ID;
const timeZone = process.env.TIME_ZONE || 'Europe/Paris';

if (!token || !chatId) {
  console.error('Set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID in your .env file.');
  process.exit(1);
}

try {
  new Intl.DateTimeFormat('en-GB', { timeZone }).format(new Date());
} catch {
  console.error(`Invalid TIME_ZONE: ${timeZone}. Use an IANA timezone such as Europe/Paris.`);
  process.exit(1);
}

const bot = new TelegramBot(token, { polling: true });

function formatReminderDate(date, zone) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: zone,
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));

  return `${values.day} ${values.month} ${values.year}`;
}

async function sendDailyReminder() {
  const date = formatReminderDate(new Date(), timeZone);
  const message = `It's ${date}, it's time to make a video!`;

  try {
    await bot.sendMessage(chatId, message);
    console.log(`Sent daily reminder to ${chatId}: ${message}`);
  } catch (error) {
    console.error('Failed to send daily reminder:', error.message);
  }
}

const reminderJob = cron.schedule('0 8 * * *', sendDailyReminder, {
  timezone: timeZone,
  name: 'daily-video-reminder',
});

bot.sendMessage(chatId, 'Hi, thanks for joining. Now you will get a reminder every morning!')
  .then(() => console.log(`Sent startup welcome message to ${chatId}.`))
  .catch((error) => console.error('Failed to send startup welcome message:', error.message));

bot.onText(/\/start(?:@\w+)?/, (message) => {
  if (String(message.chat.id) === String(chatId)) {
    bot.sendMessage(chatId, `Daily video reminder is set for 08:00 (${timeZone}).`)
      .catch((error) => console.error('Failed to send startup confirmation:', error.message));
  }
});

bot.on('polling_error', (error) => {
  console.error('Telegram polling error:', error.message);
});

console.log(`Bot is running. Daily reminder scheduled for 08:00 (${timeZone}).`);

let shuttingDown = false;
async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`Received ${signal}; shutting down.`);
  reminderJob.stop();
  try {
    await bot.stopPolling();
  } catch (error) {
    console.error('Error while stopping Telegram polling:', error.message);
  }
  process.exit(0);
}

process.once('SIGINT', () => shutdown('SIGINT'));
process.once('SIGTERM', () => shutdown('SIGTERM'));
