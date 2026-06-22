
const {
  db
} = require(
  "../firebase/firebaseAdmin"
);

/* =========================
   JOURNAL ENGINE
========================= */

async function journalEngine(
  trade
) {

  try {

    /* =====================
       JOURNAL DATA
    ===================== */

    const journalData = {

      stock:
        trade.stock,

      signal:
        trade.signal,

      entry:
        Number(
          trade.entry
        ),

      exit:
        Number(
          trade.exitPrice || 0
        ),

      target:
        Number(
          trade.target
        ),

      stoploss:
        Number(
          trade.stoploss
        ),

      quantity:
        Number(
          trade.quantity
        ),

      pnl:
        Number(
          trade.pnl || 0
        ),

      confidence:
        Number(
          trade.confidence || 0
        ),

      rr:
        Number(
          trade.rr || 0
        ),

      quality:
        trade.quality,

      marketRegime:
        trade.marketRegime,

      marketTrend:
        trade.marketTrend,

      strategy:
        trade.strategy,

      result:

        Number(trade.pnl) > 0

          ? "WIN"

          : "LOSS",

      createdAt:
        new Date(),

    };

    /* =====================
       SAVE JOURNAL
    ===================== */

    await db
      .collection(
        "tradeJournal"
      )
      .add(
        journalData
      );

    console.log(
      "TRADE JOURNAL SAVED"
    );

    return {

      success: true,

    };

  }

  catch (error) {

    console.log(
      "JOURNAL ERROR"
    );

    console.log(error);

    return {

      success: false,

    };

  }

}

module.exports =
journalEngine;
