function buildPortfolio({

  capital,

  signals = [],

}) {

  try {

    /* =====================
       VALIDATE CAPITAL
    ===================== */

    if (

      !capital ||

      capital <= 0

    ) {

      return {

        error:
          "INVALID CAPITAL",

      };

    }

    /* =====================
       VALID BUY SIGNALS
    ===================== */

    const validSignals =

      signals.filter(

        (signal) =>

          signal &&

          signal.signal ===
            "BUY" &&

          signal.confidence >=
            70

      );

    /* =====================
       SORT BEST SIGNALS
    ===================== */

    validSignals.sort(

      (a, b) =>

        b.confidence -
        a.confidence

    );

    /* =====================
       MAX POSITIONS
    ===================== */

    const maxPositions = 5;

    const selectedTrades =

      validSignals.slice(
        0,
        maxPositions
      );

    /* =====================
       CAPITAL PER TRADE
    ===================== */

    const capitalPerTrade =

      capital /
      maxPositions;

    let portfolio = [];

    let totalAllocated = 0;

    /* =====================
       BUILD POSITIONS
    ===================== */

    selectedTrades.forEach(

      (trade) => {

        const entry =
          Number(
            trade.entry
          );

        const quantity =

          Math.floor(

            capitalPerTrade /
            entry

          );

        const allocatedCapital =

          quantity * entry;

        totalAllocated +=
          allocatedCapital;

        portfolio.push({

          stock:
            trade.stock,

          signal:
            trade.signal,

          trend:
            trade.trend,

          confidence:
            trade.confidence,

          entry:
            trade.entry,

          target:
            trade.target,

          stoploss:
            trade.stoploss,

          rr:
            trade.rr,

          quantity,

          allocatedCapital:
            allocatedCapital.toFixed(
              2
            ),

          holdingPeriod:
            trade.holdingPeriod,

        });

      }

    );

    /* =====================
       CASH LEFT
    ===================== */

    const remainingCash =

      capital -
      totalAllocated;

    /* =====================
       RETURN AI PORTFOLIO
    ===================== */

    return {

      totalCapital:
        capital,

      investedCapital:
        totalAllocated.toFixed(
          2
        ),

      remainingCash:
        remainingCash.toFixed(
          2
        ),

      totalPositions:
        portfolio.length,

      portfolio,

    };

  }

  catch (error) {

    console.log(
      "PORTFOLIO ERROR"
    );

    console.log(error);

    return null;

  }

}

module.exports =
buildPortfolio;