
require("dotenv").config();

const sendTelegramMessage =
require(
  "./services/telegramService"
);

(async () => {

  await sendTelegramMessage(

`🚀 AI Swing Trading Bot Connected

✅ Telegram Alerts Active

📈 Ready For Entry Signals`

  );

})();
