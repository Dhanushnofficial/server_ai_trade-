
const axios =
require("axios");

const {
  db
} = require(
  "../firebase/firebaseAdmin"
);

const journalEngine =
require(
  "../analytics/journalEngine"
);

/* =========================
   TRADE MONITOR
========================= */

async function tradeMonitor() {

  try {

    console.log(
      "MONITORING TRADES..."
    );

    /* =========================
       FETCH ACTIVE TRADES
    ========================= */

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

    /* =========================
       EMPTY CHECK
    ========================= */

    if (snapshot.empty) {

      console.log(
        "NO ACTIVE TRADES"
      );

      return;

    }

    /* =========================
       LOOP TRADES
    ========================= */

    for (const doc of snapshot.docs) {

      const trade = {

        id: doc.id,

        ...doc.data(),

      };

      try {

        console.log(

          `CHECKING ${trade.stock}`

        );

        /* =========================
           LIVE PRICE
        ========================= */

        const response =
          await axios.get(

            `http://localhost:5001/api/live-price/${trade.stock}`

          );

        const livePrice =
          Number(
            response.data.price
          );

        /* =========================
           VALIDATE PRICE
        ========================= */

        if (

          !livePrice ||

          isNaN(livePrice)

        ) {

          console.log(

            `INVALID PRICE ${trade.stock}`

          );

          continue;

        }

        /* =========================
           CALCULATE PNL
        ========================= */

        let pnl = 0;

        if (
          trade.signal ===
          "BUY"
        ) {

          pnl =

            (
              livePrice -
              Number(trade.entry)
            ) *

            Number(
              trade.quantity
            );

        }

        else {

          pnl =

            (
              Number(trade.entry) -
              livePrice
            ) *

            Number(
              trade.quantity
            );

        }

        pnl =
          Number(
            pnl.toFixed(2)
          );

        /* =========================
           TRAILING SL
        ========================= */

        let trailingSL =
          Number(
            trade.trailingSL ||
            trade.stoploss
          );

        if (
          trade.signal ===
          "BUY"
        ) {

          if (

            livePrice >
            Number(trade.entry) + 5

          ) {

            trailingSL =
              Math.max(

                trailingSL,

                livePrice - 3

              );

          }

        }

        else {

          if (

            livePrice <
            Number(trade.entry) - 5

          ) {

            trailingSL =
              Math.min(

                trailingSL,

                livePrice + 3

              );

          }

        }

        /* =========================
           EXIT CONDITIONS
        ========================= */

        let status =
          "OPEN";

        let exitReason =
          null;

        let exitPrice =
          null;

        /* =========================
           BUY EXIT
        ========================= */

        if (
          trade.signal ===
          "BUY"
        ) {

          if (

            livePrice >=
            Number(trade.target)

          ) {

            status =
              "CLOSED";

            exitReason =
              "TARGET HIT";

            exitPrice =
              livePrice;

          }

          else if (

            livePrice <=
            trailingSL

          ) {

            status =
              "CLOSED";

            exitReason =
              "TRAILING SL HIT";

            exitPrice =
              livePrice;

          }

        }

        /* =========================
           SELL EXIT
        ========================= */

        else {

          if (

            livePrice <=
            Number(trade.target)

          ) {

            status =
              "CLOSED";

            exitReason =
              "TARGET HIT";

            exitPrice =
              livePrice;

          }

          else if (

            livePrice >=
            trailingSL

          ) {

            status =
              "CLOSED";

            exitReason =
              "TRAILING SL HIT";

            exitPrice =
              livePrice;

          }

        }

        /* =========================
           UPDATE FIREBASE
        ========================= */

        await db
          .collection(
            "activeTrades"
          )
          .doc(doc.id)
          .update({

            currentPrice:
              livePrice,

            pnl,

            trailingSL,

            status,

            exitPrice,

            exitReason,

            updatedAt:
              new Date(),

          });

        /* =========================
           CLOSED TRADE
        ========================= */

        if (
          status ===
          "CLOSED"
        ) {

          /* =====================
             SAVE JOURNAL
          ===================== */

          await journalEngine({

            ...trade,

            pnl,

            exitPrice,

            exitReason,

            status,

          });

          /* =====================
             SAVE HISTORY
          ===================== */

          await db
            .collection(
              "tradeHistory"
            )
            .add({

              ...trade,

              pnl,

              exitPrice,

              exitReason,

              status,

              closedAt:
                new Date(),

            });

          /* =====================
             REMOVE ACTIVE
          ===================== */

          await db
            .collection(
              "activeTrades"
            )
            .doc(doc.id)
            .delete();

          console.log(

            `${trade.stock} CLOSED => ${exitReason}`

          );

        }

        else {

          console.log(

            `${trade.stock} OPEN => ₹${pnl}`

          );

        }

      }

      catch (error) {

        console.log(

          `TRADE ERROR ${trade.stock}`

        );

        console.log(
          error.message
        );

      }

    }

  }

  catch (error) {

    console.log(
      "TRADE MONITOR ERROR"
    );

    console.log(
      error.message
    );

  }

}

module.exports =
tradeMonitor;
