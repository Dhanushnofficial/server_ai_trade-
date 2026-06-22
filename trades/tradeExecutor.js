id="wq9m2k"
const {
  db
} = require(
  "../firebase/firebaseAdmin"
);

const riskEngine =
require(
  "../analytics/riskEngine"
);

/* =========================
   EXECUTE TRADE
========================= */

async function tradeExecutor(
  trade
) {

  try {

    console.log(
      `EXECUTING ${trade.stock}`
    );

    /* =====================
       RISK VALIDATION
    ===================== */

    const risk =
      await riskEngine(
        trade
      );

    if (!risk.allowed) {

      return {

        success: false,

        reason:
          risk.reason,

      };

    }

    /* =====================
       APPLY QUANTITY
    ===================== */

    trade.quantity =
      risk.quantity;

    /* =====================
       TRADE DATA
    ===================== */

    const tradeData = {

      stock:
        trade.stock || "",

      signal:
        trade.signal || "",

      trend:
        trade.trend || "",

      entry:
        Number(
          trade.entry || 0
        ),

      target:
        Number(
          trade.target || 0
        ),

      stoploss:
        Number(
          trade.stoploss || 0
        ),

      trailingSL:
        Number(
          trade.trailingSL ||

          trade.stoploss ||

          0
        ),

      currentPrice:
        Number(
          trade.currentPrice ||

          trade.entry ||

          0
        ),

      quantity:
        Number(
          trade.quantity || 0
        ),

      confidence:
        Number(
          trade.confidence || 0
        ),

      quality:
        trade.quality || "",

      confirmationScore:
        Number(
          trade.confirmationScore ||

          0
        ),

      rr:
        Number(
          trade.rr || 0
        ),

      pnl: 0,

      status:
        "OPEN",

      holdDays:
        Number(
          trade.holdDays || 0
        ),

      strategy:
        trade.strategy || "",

      swingType:
        trade.swingType || "",

      exitReason:
        null,

      exitPrice:
        null,

      createdAt:
        new Date(),

      updatedAt:
        new Date(),

    };

    /* =====================
       SAVE FIREBASE
    ===================== */

    const docRef =
      await db
        .collection(
          "activeTrades"
        )
        .add(
          tradeData
        );

    console.log(
      `TRADE STORED ${trade.stock}`
    );

    /* =====================
       SUCCESS
    ===================== */

    return {

      success: true,

      tradeId:
        docRef.id,

      quantity:
        trade.quantity,

      stock:
        trade.stock,

    };

  }

  catch (error) {

    console.log(
      "TRADE EXECUTION ERROR"
    );

    console.log(error);

    return {

      success: false,

      error:
        error.message,

    };

  }

}

module.exports =
tradeExecutor;
