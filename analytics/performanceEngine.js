
const {
  db
} = require(
  "../firebase/firebaseAdmin"
);

/* =========================
   PERFORMANCE ENGINE
========================= */

async function performanceEngine() {

  try {

    console.log(
      "CALCULATING PERFORMANCE..."
    );

    /* =====================
       FETCH HISTORY
    ===================== */

    const snapshot =
      await db
        .collection(
          "tradeHistory"
        )
        .get();

    /* =====================
       EMPTY CHECK
    ===================== */

    if (snapshot.empty) {

      return {

        totalTrades: 0,

        winningTrades: 0,

        losingTrades: 0,

        winRate: 0,

        totalProfit: 0,

        totalLoss: 0,

        netPNL: 0,

        avgProfit: 0,

        avgLoss: 0,

        rrRatio: 0,

        maxDrawdown: 0,

        bestTrade: null,

        worstTrade: null,

        buyTrades: 0,

        sellTrades: 0,

        buyWinRate: 0,

        sellWinRate: 0,

      };

    }

    /* =====================
       FORMAT DATA
    ===================== */

    const trades = [];

    snapshot.forEach(
      (doc) => {

        trades.push({

          id: doc.id,

          ...doc.data(),

        });

      }
    );

    /* =====================
       TOTALS
    ===================== */

    const totalTrades =
      trades.length;

    const winningTrades =
      trades.filter(

        (t) =>
          Number(t.pnl) > 0

      );

    const losingTrades =
      trades.filter(

        (t) =>
          Number(t.pnl) < 0

      );

    const totalProfit =
      winningTrades.reduce(

        (a, b) =>

          a +
          Number(
            b.pnl
          ),

        0

      );

    const totalLoss =
      losingTrades.reduce(

        (a, b) =>

          a +
          Math.abs(
            Number(b.pnl)
          ),

        0

      );

    const netPNL =
      totalProfit -
      totalLoss;

    /* =====================
       WIN RATE
    ===================== */

    const winRate =

      (
        winningTrades.length /

        totalTrades
      ) * 100;

    /* =====================
       AVERAGES
    ===================== */

    const avgProfit =

      winningTrades.length > 0

        ? totalProfit /
          winningTrades.length

        : 0;

    const avgLoss =

      losingTrades.length > 0

        ? totalLoss /
          losingTrades.length

        : 0;

    /* =====================
       RR RATIO
    ===================== */

    const rrRatio =

      avgLoss > 0

        ? avgProfit /
          avgLoss

        : 0;

    /* =====================
       BUY / SELL
    ===================== */

    const buyTrades =
      trades.filter(

        (t) =>
          t.signal ===
          "BUY"

      );

    const sellTrades =
      trades.filter(

        (t) =>
          t.signal ===
          "SELL"

      );

    const buyWins =
      buyTrades.filter(

        (t) =>
          Number(t.pnl) > 0

      );

    const sellWins =
      sellTrades.filter(

        (t) =>
          Number(t.pnl) > 0

      );

    const buyWinRate =

      buyTrades.length > 0

        ? (
            buyWins.length /
            buyTrades.length
          ) * 100

        : 0;

    const sellWinRate =

      sellTrades.length > 0

        ? (
            sellWins.length /
            sellTrades.length
          ) * 100

        : 0;

    /* =====================
       BEST / WORST
    ===================== */

    const sortedTrades =
      [...trades].sort(

        (a, b) =>

          Number(b.pnl) -
          Number(a.pnl)

      );

    const bestTrade =
      sortedTrades[0] || null;

    const worstTrade =
      sortedTrades[
        sortedTrades.length - 1
      ] || null;

    /* =====================
       MAX DRAWDOWN
    ===================== */

    let peak = 0;

    let drawdown = 0;

    let runningPNL = 0;

    trades.forEach(
      (trade) => {

        runningPNL +=
          Number(
            trade.pnl || 0
          );

        if (
          runningPNL > peak
        ) {

          peak =
            runningPNL;

        }

        const currentDrawdown =

          peak -
          runningPNL;

        if (
          currentDrawdown >
          drawdown
        ) {

          drawdown =
            currentDrawdown;

        }

      }
    );

    /* =====================
       FINAL RESPONSE
    ===================== */

    return {

      totalTrades,

      winningTrades:
        winningTrades.length,

      losingTrades:
        losingTrades.length,

      winRate:
        Number(
          winRate.toFixed(2)
        ),

      totalProfit:
        Number(
          totalProfit.toFixed(2)
        ),

      totalLoss:
        Number(
          totalLoss.toFixed(2)
        ),

      netPNL:
        Number(
          netPNL.toFixed(2)
        ),

      avgProfit:
        Number(
          avgProfit.toFixed(2)
        ),

      avgLoss:
        Number(
          avgLoss.toFixed(2)
        ),

      rrRatio:
        Number(
          rrRatio.toFixed(2)
        ),

      maxDrawdown:
        Number(
          drawdown.toFixed(2)
        ),

      bestTrade,

      worstTrade,

      buyTrades:
        buyTrades.length,

      sellTrades:
        sellTrades.length,

      buyWinRate:
        Number(
          buyWinRate.toFixed(2)
        ),

      sellWinRate:
        Number(
          sellWinRate.toFixed(2)
        ),

      generatedAt:
        new Date(),

    };

  }

  catch (error) {

    console.log(
      "PERFORMANCE ENGINE ERROR"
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
performanceEngine;
