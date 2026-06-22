const generateSignal =
require(
  "../strategy/masterStrategy"
);
/* =========================
   BACKTEST ENGINE
========================= */

async function backtestStrategy(
  candles
) {

  try {

    /* =====================
       VALIDATE DATA
    ===================== */

    if (
      !candles ||
      candles.length < 25
    ) {

      return {

        totalTrades: 0,

        wins: 0,

        losses: 0,

        winRate: 0,

        totalProfit:
          "0.00",

        totalLoss:
          "0.00",

        netProfit:
          "0.00",

        maxDrawdown:
          "0.00",

        tradeHistory: [],

      };

    }

    let totalTrades = 0;

    let wins = 0;

    let losses = 0;

    let totalProfit = 0;

    let totalLoss = 0;

    let maxDrawdown = 0;

    let currentDrawdown = 0;

    let tradeHistory = [];

    /* =====================
       LOOP CANDLES
    ===================== */

    for (

      let i = 20;

      i < candles.length - 5;

      i++

    ) {

      try {

        /* =====================
           HISTORICAL SAMPLE
        ===================== */

        const sample =
          candles.slice(
            0,
            i
          );

        /* =====================
           AI SIGNAL
        ===================== */

        const signal =
          generateSignal(
            sample
          );

        console.log(
          "BACKTEST SIGNAL:",
          signal.signal
        );

        /* =====================
           SKIP INVALID
        ===================== */

        if (

          !signal ||

          signal.signal ===
            "WAIT"

        ) {

          continue;

        }

        /* =====================
           VALIDATE VALUES
        ===================== */

        const entry =
          Number(
            signal.entry
          );

        const target =
          Number(
            signal.target
          );

        const stoploss =
          Number(
            signal.stoploss
          );

        if (

          !entry ||

          !target ||

          !stoploss

        ) {

          continue;

        }

        totalTrades++;

        /* =====================
           FUTURE WINDOW
        ===================== */

        const future =
          candles.slice(
            i,
            i + 5
          );

        let result =
          "LOSS";

        let pnl = 0;

        let exitPrice =
          entry;

        const quantity =

          signal.quantity ||
          1;

        /* =====================
           BUY
        ===================== */

        if (
          signal.signal ===
          "BUY"
        ) {

          for (
            const candle of future
          ) {

            /* TARGET */

            if (
              candle.high >=
              target
            ) {

              result = "WIN";

              exitPrice =
                target;

              pnl =

                (
                  target -
                  entry
                ) * quantity;

              break;

            }

            /* STOPLOSS */

            if (
              candle.low <=
              stoploss
            ) {

              result =
                "LOSS";

              exitPrice =
                stoploss;

              pnl =

                (
                  stoploss -
                  entry
                ) * quantity;

              break;

            }

          }

        }

        /* =====================
           SELL
        ===================== */

        else if (
          signal.signal ===
          "SELL"
        ) {

          for (
            const candle of future
          ) {

            /* TARGET */

            if (
              candle.low <=
              target
            ) {

              result = "WIN";

              exitPrice =
                target;

              pnl =

                (
                  entry -
                  target
                ) * quantity;

              break;

            }

            /* STOPLOSS */

            if (
              candle.high >=
              stoploss
            ) {

              result =
                "LOSS";

              exitPrice =
                stoploss;

              pnl =

                (
                  entry -
                  stoploss
                ) * quantity;

              break;

            }

          }

        }

        /* =====================
           UPDATE STATS
        ===================== */

        if (
          result === "WIN"
        ) {

          wins++;

          totalProfit +=
            pnl;

          currentDrawdown = 0;

        }

        else {

          losses++;

          totalLoss +=
            Math.abs(
              pnl
            );

          currentDrawdown +=
            Math.abs(
              pnl
            );

        }

        /* =====================
           MAX DRAWDOWN
        ===================== */

        if (

          currentDrawdown >
          maxDrawdown

        ) {

          maxDrawdown =
            currentDrawdown;

        }

        /* =====================
           STORE HISTORY
        ===================== */

        tradeHistory.push({

          signal:
            signal.signal,

          entry,

          target,

          stoploss,

          exitPrice,

          quantity,

          pnl:
            pnl.toFixed(2),

          result,

          confidence:
            signal.confidence,

          rr:
            signal.rr,

        });

      }

      catch (error) {

        console.log(
          "BACKTEST LOOP ERROR"
        );

        console.log(error);

      }

    }

    /* =====================
       WIN RATE
    ===================== */

    const winRate =

      totalTrades > 0

        ? (

            (
              wins /
              totalTrades
            ) * 100

          ).toFixed(2)

        : 0;

    /* =====================
       NET PROFIT
    ===================== */

    const netProfit =

      (
        totalProfit -
        totalLoss
      ).toFixed(2);

    /* =====================
       RETURN RESULT
    ===================== */

    return {

      totalTrades,

      wins,

      losses,

      winRate,

      totalProfit:
        totalProfit.toFixed(
          2
        ),

      totalLoss:
        totalLoss.toFixed(
          2
        ),

      netProfit,

      maxDrawdown:
        maxDrawdown.toFixed(
          2
        ),

      tradeHistory,

    };

  }

  catch (error) {

    console.log(
      "BACKTEST ERROR"
    );

    console.log(error);

    return {

      totalTrades: 0,

      wins: 0,

      losses: 0,

      winRate: 0,

      totalProfit:
        "0.00",

      totalLoss:
        "0.00",

      netProfit:
        "0.00",

      maxDrawdown:
        "0.00",

      tradeHistory: [],

    };

  }

}

module.exports =
backtestStrategy;