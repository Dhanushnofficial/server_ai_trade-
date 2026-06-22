const SmartAPI =
require("smartapi-javascript").SmartAPI;

const OTPAuth =
require("otpauth");

require("dotenv").config();

let jwtToken = "";

async function loginSmartAPI() {

  try {

    const smart_api =
      new SmartAPI({

        api_key:
          process.env
            .SMART_API_KEY,

      });

    // =========================
    // CREATE TOTP
    // =========================

    const totp =
      new OTPAuth.TOTP({

        issuer:
          "AngelOne",

        label:
          "SmartAPI",

        algorithm:
          "SHA1",

        digits: 6,

        period: 30,

        secret:
          process.env
            .SMART_TOTP_SECRET,

      });

    const token =
      totp.generate();

    console.log(
      "GENERATED TOTP:",
      token
    );

    // =========================
    // LOGIN
    // =========================

    const session =
      await smart_api.generateSession(

        process.env
          .SMART_CLIENT_ID,

        process.env
          .SMART_PASSWORD,

        token

      );

    jwtToken =
      session.data.jwtToken;

    console.log(
      "SMART API CONNECTED"
    );

    console.log(
      "JWT TOKEN SAVED"
    );

    return session;

  } catch (error) {

    console.log(
      "SMART API LOGIN ERROR"
    );

    console.log(error);

  }

}

function getJWTToken() {

  return jwtToken;

}

module.exports = {

  loginSmartAPI,

  getJWTToken,

};