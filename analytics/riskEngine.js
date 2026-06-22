id="v4jd8k"
const {
  db
} = require(
  "../firebase/firebaseAdmin"
);

/* =========================
   RISK SETTINGS
========================= */

const MAX_DAILY_LOSS =
5000;

const MAX_OPEN_TRADES =
5;

const MAX_RISK_PER_TRADE =
0.02;

const MAX_TOTAL_EXPOSURE =
0.30;

/* =========================
   ACCOUNT SETTINGS
========================= */

const ACCOUNT_BALANCE =
100000;

/* =========================
   RISK ENGINE
========================= */

async function riskEngine(
  trade
) {

  try {

    console.log(
      "RUNNING RISK ENGINE..."
    );

    /* =====================
       FETCH ACTIVE TRADES
    ===================== */

    const snapshot =
      await db
        .collection(
          "activeTrades"
        )
        .where(
          "status",
          "==",
          "OPEN"
        )
        .get();

    const activeTrades = [];

    snapshot.forEach(
      (doc) => {

        activeTrades.push(
          doc.data()
        );

      }
    );

    /* =====================
       OPEN TRADES LIMIT
    ===================== */

    if (

      activeTrades.length >=
      MAX_OPEN_TRADES

    ) {

      return {

        allowed: false,

        reason:
          "MAX OPEN TRADES REACHED",

      };

    }

    /* =====================
       DAILY LOSS CHECK
    ===================== */

    let totalLoss = 0;

    activeTrades.forEach(
      (t) => {

        if (
          Number(t.pnl) < 0
        ) {

          totalLoss +=
            Math.abs(
              Number(t.pnl)
            );

        }

      }
    );

    if (
      totalLoss >=
      MAX_DAILY_LOSS
    ) {

      return {

        allowed: false,

        reason:
          "MAX DAILY LOSS HIT",

      };

    }

    /* =====================
       POSITION SIZE
    ===================== */

    const entry =
      Number(trade.entry);

    const stoploss =
      Number(trade.stoploss);

    const riskPerShare =
      Math.abs(
        entry - stoploss
      );

    const maxRiskAmount =

      ACCOUNT_BALANCE *

      MAX_RISK_PER_TRADE;

    let quantity =
      Math.floor(

        maxRiskAmount /

        riskPerShare

      );

    /* =====================
       EXPOSURE CHECK
    ===================== */

    let totalExposure = 0;

    activeTrades.forEach(
      (t) => {

        totalExposure +=

          Number(t.entry) *

          Number(t.quantity);

      }
    );

    const newExposure =

      totalExposure +

      entry * quantity;

    if (

      newExposure >

      ACCOUNT_BALANCE *

      MAX_TOTAL_EXPOSURE

    ) {

      return {

        allowed: false,

        reason:
          "MAX EXPOSURE REACHED",

      };

    }

    /* =====================
       VOLATILITY FILTER
    ===================== */

    const atr =
      Number(
        trade.atr || 0
      );

    const volatility =

      atr / entry;

    if (
      volatility > 0.05
    ) {

      quantity =
        Math.floor(
          quantity * 0.5
        );

    }

    /* =====================
       FINAL VALIDATION
    ===================== */

    if (
      quantity <= 0
    ) {

      return {

        allowed: false,

        reason:
          "INVALID POSITION SIZE",

      };

    }

    /* =====================
       APPROVED
    ===================== */

    return {

      allowed: true,

      quantity,

      maxRiskAmount,

      exposure:
        newExposure,

      riskPerShare,

    };

  }

  catch (error) {

    console.log(
      "RISK ENGINE ERROR"
    );

    console.log(error);

    return {

      allowed: false,

      reason:
        "RISK ENGINE FAILED",

    };

  }

}

module.exports =
riskEngine;
