const {
  collection,
  getDocs,
  updateDoc,
  doc,
} = require("firebase/firestore");

const {
  db,
} = require("../firebase/firebaseAdmin");

const getIntradayData =
require("./liveMarketService");

/* =========================
   TRADE TRACKER ENGINE
========================= */

async function tradeTracker() {

  try {

    console.log(
      "================================="
    );

    console.log(
      "TRACKING OPEN TRADES..."
    );

    console.log(
      "================================="
    );

    /* =========================
       FETCH FIREBASE TRADES
    ========================= */

    const snapshot =
      await getDocs(

        collection(
          db,
          "tradeHistory"
        )

      );

    /* =========================
       LOOP TRADES
    ========================= */

    for (const tradeDoc of snapshot.docs) {

      const trade =
        tradeDoc.data();

      /* =========================
         ONLY OPEN/RUNNING
      ========================= */

      if (

        trade.status !== "OPEN" &&

        trade.status !== "RUNNING"

      ) {

        continue;

      }

      console.log(
        `TRACKING ${trade.stock}`
      );

      /* =========================
         FETCH LIVE DATA
      ========================= */

      const candles =
        await getIntradayData(
          trade.stock
        );

      if (

        !candles ||

        candles.length === 0

      ) {

        console.log(
          `${trade.stock} => NO LIVE DATA`
        );

        continue;

      }

      /* =========================
         CURRENT PRICE
      ========================= */

      const lastCandle =
        candles[
          candles.length - 1
        ];

      const currentPrice =
        Number(
          lastCandle.close
        );

      console.log(
        `${trade.stock} => LIVE PRICE ${currentPrice}`
      );

      /* =========================
         ENTRY / TARGET / SL
      ========================= */

      const entry =
        Number(
          trade.entry
        );

      const target =
        Number(
          trade.target
        );

      const stoploss =
        Number(
          trade.stoploss
        );

      /* =========================
         PNL CALCULATION
      ========================= */

      let pnl = 0;

      if (
        trade.signal === "BUY"
      ) {

        pnl =
          currentPrice -
          entry;

      }

      else {

        pnl =
          entry -
          currentPrice;

      }

      pnl = pnl.toFixed(2);

      /* =========================
         PNL %
      ========================= */

      const pnlPercentage =
        (
          (pnl / entry) * 100
        ).toFixed(2);

      /* =========================
         STATUS LOGIC
      ========================= */

      let status =
        "RUNNING";

      /* =========================
         BUY LOGIC
      ========================= */

      if (
        trade.signal === "BUY"
      ) {

        /* TARGET */

        if (
          currentPrice >= target
        ) {

          status =
            "TARGET HIT";

        }

        /* STOPLOSS */

        if (
          currentPrice <= stoploss
        ) {

          status =
            "STOPLOSS HIT";

        }

      }

      /* =========================
         SELL LOGIC
      ========================= */

      else {

        /* TARGET */

        if (
          currentPrice <= target
        ) {

          status =
            "TARGET HIT";

        }

        /* STOPLOSS */

        if (
          currentPrice >= stoploss
        ) {

          status =
            "STOPLOSS HIT";

        }

      }

      /* =========================
         HOLD DAYS CHECK
      ========================= */

      const confirmedAt =
        trade.confirmedAt?.toDate
          ? trade.confirmedAt.toDate()
          : new Date(
              trade.confirmedAt
            );

      const now =
        new Date();

      const daysHeld =
        Math.floor(

          (
            now - confirmedAt
          ) /

          (
            1000 *
            60 *
            60 *
            24
          )

        );

      /* =========================
         AUTO CLOSE
      ========================= */

      if (

        daysHeld >=
          Number(
            trade.holdDays
          ) &&

        status === "RUNNING"

      ) {

        status =
          "TIME EXIT";

      }

      /* =========================
         UPDATE FIREBASE
      ========================= */

      await updateDoc(

        doc(
          db,
          "tradeHistory",
          tradeDoc.id
        ),

        {

          currentPrice:
            currentPrice.toFixed(2),

          pnl,

          pnlPercentage,

          status,

          daysHeld,

          updatedAt:
            new Date(),

        }

      );

      console.log(
        `${trade.stock} => ${status}`
      );

    }

    console.log(
      "================================="
    );

    console.log(
      "TRADE TRACKING COMPLETE"
    );

    console.log(
      "================================="
    );

  }

  catch (error) {

    console.log(
      "TRADE TRACKER ERROR"
    );

    console.log(error);

  }

}

module.exports =
tradeTracker;
