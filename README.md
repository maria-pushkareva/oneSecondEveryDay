# oneSecondEveryDay

Telegram bot that sends a daily reminder to make a one-second video at 08:00 in a configurable European timezone.

## Setup

1. Install [Node.js](https://nodejs.org/) 20 or newer.
2. Create a bot with [@BotFather](https://t.me/BotFather) and copy its token.
3. Copy `.env.example` to `.env` and set `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID`.
	- To find your chat ID, message your bot and use a Telegram ID lookup bot, or inspect the bot's `getUpdates` response.
4. Install dependencies and start the bot:

	```sh
	npm install
	npm start
	```

Each time the bot starts, it sends `Hi, thanks for joining. Now you will get a reminder every morning!`. While running, it sends `It's DD month YYYY, it's time to make a video!` as plain text at 08:00 every day. The default timezone is `Europe/Paris`; set `TIME_ZONE` to another IANA timezone (for example, `Europe/London`) if needed. Daylight-saving changes are handled by the scheduler. The bot must remain running to send reminders.

The bot also responds to `/start` with a brief confirmation. Keep `.env` private and do not commit your bot token.
