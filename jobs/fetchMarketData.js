const scanMarket =
require(
  "../scanner/marketScanner"
);

const {
  setMarketCache
} = require(
  "../cache/marketCache"
);

/* =========================
   FETCH MARKET DATA
========================= */

async function fetchMarketData() {

  try {

    console.log(
      "================================="
    );

    console.log(
      "FETCHING SWING MARKET DATA..."
    );

    console.log(
      "================================="
    );

    /* =====================
       SCAN MARKET
    ===================== */

    const signals =
      await scanMarket();

    /* =====================
       VALIDATE SIGNALS
    ===================== */

    if (

      !signals ||

      !Array.isArray(
        signals
      )

    ) {

      console.log(
        "NO VALID SIGNALS"
      );

      return [];

    }

    /* =====================
       FILTER STRONG SIGNALS
    ===================== */

    const strongSignals =

      signals.filter(

        (signal) =>

          signal &&

          signal.signal &&

          signal.signal !==
            "WAIT" &&

          signal.confidence >=
            50

      );

    /* =====================
       SORT BEST SIGNALS
    ===================== */

    strongSignals.sort(

      (a, b) =>

        b.confidence -
        a.confidence

    );

    /* =====================
       TOP SWING SETUPS
    ===================== */

    const topSignals =

      strongSignals.slice(
        0,
        10
      );

    /* =====================
       STORE CACHE
    ===================== */

    setMarketCache(
      topSignals
    );

    /* =====================
       LOG SIGNALS
    ===================== */

    console.log(
      "================================="
    );

    console.log(
      "TOP SWING SIGNALS"
    );

    console.log(
      "================================="
    );

    if (
      topSignals.length === 0
    ) {

      console.log(
        "NO HIGH QUALITY SWING SETUPS FOUND"
      );

    }

    topSignals.forEach(

      (trade, index) => {

        console.log(
          `${index + 1}. ${trade.stock}`
        );

        console.log(
          `SIGNAL: ${trade.signal}`
        );

        console.log(
          `TREND: ${trade.trend}`
        );

        console.log(
          `ENTRY: ₹${trade.entry}`
        );

        console.log(
          `TARGET: ₹${trade.target}`
        );

        console.log(
          `STOPLOSS: ₹${trade.stoploss}`
        );

        console.log(
          `CONFIDENCE: ${trade.confidence}%`
        );

        console.log(
          `RR: ${trade.rr}`
        );

        console.log(
          `HOLDING: ${trade.holdingPeriod}`
        );

        console.log(
          "---------------------------------"
        );

      }

    );

    return topSignals;

  }

  catch (error) {

    console.log(
      "================================="
    );

    console.log(
      "SWING MARKET FETCH ERROR"
    );

    console.log(
      "================================="
    );

    console.log(error);

    return [];

  }

}

module.exports =
fetchMarketData;