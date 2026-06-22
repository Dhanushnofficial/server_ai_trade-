const TelegramBot = require("node-telegram-bot-api");

const bot = new TelegramBot(process.env.TELEGRAM_TOKEN);

const sendAlert = async (message) => {
  await bot.sendMessage(process.env.CHAT_ID, message);
};

module.exports = sendAlert;