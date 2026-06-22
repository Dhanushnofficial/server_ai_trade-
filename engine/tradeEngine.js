const {

  updatePerformance,

  setActiveTrades,

} = require(
  "../analytics/performanceTracker"
);

/* =========================
   STORAGE
========================= */

let activeTrades = [];

let closedTrades = [];

/* =========================
   CREATE TRADE
========================= */

function createTrade(

  stock,

  signal

) {

  try {

    /* =====================
       SKIP INVALID
    ===================== */

    if (

      !signal ||

      signal.signal ===
        "WAIT"

    ) {

      return;

    }

    /* =====================
       PREVENT DUPLICATE
    ===================== */

    const exists =

      activeTrades.find(

        (trade) =>

          trade.stock ===
            stock &&

          trade.status ===
            "OPEN"

      );

    if (exists) {

      return;

    }

    /* =====================
       CREATE
    ===================== */

    const trade = {

      id:
        Date.now() +
        Math.random(),

      stock,

      signal:
        signal.signal,

      entry:
        Number(
          signal.entry
        ),

      target:
        Number(
          signal.target
        ),

      stoploss:
        Number(
          signal.stoploss
        ),

      confidence:
        signal.confidence,

      rr:
        signal.rr,

      quantity:
        signal.quantity || 1,

      pnl: 0,

      currentPrice:
        Number(
          signal.entry
        ),

      ticks: 0,

      status:
        "OPEN",

      createdAt:
        new Date(),

    };

    activeTrades.push(
      trade
    );

    setActiveTrades(
      activeTrades.length
    );

    console.log(
      "NEW TRADE CREATED"
    );

    console.log(
      trade
    );

  }

  catch (error) {

    console.log(
      "CREATE TRADE ERROR"
    );

    console.log(error);

  }

}

/* =========================
   UPDATE TRADES
========================= */

function updateTrades(

  stock,

  currentPrice

) {

  try {

    activeTrades.forEach(

      (trade) => {

        /* =====================
           SKIP
        ===================== */

        if (

          trade.stock !==
            stock ||

          trade.status !==
            "OPEN"

        ) {

          return;

        }

        /* =====================
           UPDATE PRICE
        ===================== */

        trade.currentPrice =
          currentPrice;

        /* =====================
           UPDATE TICKS
        ===================== */

        trade.ticks += 1;

        /* =====================
           BUY
        ===================== */
/* =====================
   BAD PRICE FILTER
===================== */

const movePercent =

  Math.abs(

    currentPrice -
    trade.entry

  ) /

  trade.entry * 100;

if (
  movePercent > 3
) {

  console.log(
    "FAKE PRICE SKIPPED"
  );

  return;

}
        if (
          trade.signal ===
          "BUY"
        ) {

          trade.pnl =

            (
              currentPrice -
              trade.entry
            ) *

            trade.quantity;

          /* QUICK EXIT */

          if (

            currentPrice >=
              trade.target ||

            trade.pnl >= 40 ||

            trade.ticks >= 4

          ) {

            trade.status =
              "WIN";

          }

          /* STOPLOSS */

          else if (

            currentPrice <=
            trade.stoploss

          ) {

            trade.status =
              "LOSS";

          }

        }

        /* =====================
           SELL
        ===================== */

        else if (
          trade.signal ===
          "SELL"
        ) {

          trade.pnl =

            (
              trade.entry -
              currentPrice
            ) *

            trade.quantity;

          /* QUICK EXIT */

          if (

            currentPrice <=
              trade.target ||

            trade.pnl >= 40 ||

            trade.ticks >= 4

          ) {

            trade.status =
              "WIN";

          }

          /* STOPLOSS */

          else if (

            currentPrice >=
            trade.stoploss

          ) {

            trade.status =
              "LOSS";

          }

        }

        /* =====================
           FORCE CLOSE
        ===================== */

        const duration =

          (
            Date.now() -

            new Date(
              trade.createdAt
            ).getTime()

          ) / 1000;

        /* 5 MINUTES */

        if (
          duration >= 300
        ) {

          trade.status =

            trade.pnl >= 0

              ? "WIN"

              : "LOSS";

        }

        /* =====================
           CLOSED
        ===================== */

        if (

          trade.status ===
            "WIN" ||

          trade.status ===
            "LOSS"

        ) {

          console.log(
            "TRADE CLOSED"
          );

          console.log(
            trade
          );

          /* UPDATE ANALYTICS */

          updatePerformance({

            ...trade,

          });

          /* SAVE HISTORY */

          closedTrades.push({

            ...trade,

          });

        }

      }

    );

    /* =====================
       REMOVE CLOSED
    ===================== */

    activeTrades =
      activeTrades.filter(

        (trade) =>

          trade.status ===
          "OPEN"

      );

    /* =====================
       UPDATE ACTIVE
    ===================== */

    setActiveTrades(
      activeTrades.length
    );

  }

  catch (error) {

    console.log(
      "UPDATE TRADE ERROR"
    );

    console.log(error);

  }

}

/* =========================
   GET ACTIVE
========================= */

function getActiveTrades() {

  return activeTrades;

}

/* =========================
   GET CLOSED
========================= */

function getClosedTrades() {

  return closedTrades;

}

module.exports = {

  createTrade,

  updateTrades,

  getActiveTrades,

  getClosedTrades,

};