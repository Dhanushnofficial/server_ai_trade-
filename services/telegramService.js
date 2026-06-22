
const axios =
require("axios");

async function sendTelegramMessage(
  message
) {

  try {

    const token =
      process.env
        .TELEGRAM_BOT_TOKEN;

    const chatId =
      process.env
        .TELEGRAM_CHAT_ID;

    await axios.post(

      `https://api.telegram.org/bot${token}/sendMessage`,

      {

        chat_id:
          chatId,

        text:
          message,

        parse_mode:
          "Markdown",

      }

    );

    console.log(
      "TELEGRAM ALERT SENT"
    );

  }

  catch (error) {

    console.log(
      "TELEGRAM ERROR"
    );

    console.log(
      error.message
    );

  }

}

module.exports =
sendTelegramMessage;
