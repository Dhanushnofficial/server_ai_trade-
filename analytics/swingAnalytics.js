// analytics/swingAnalytics.js

const scanMarket = require("../scanner/marketScanner");

const swingAnalytics = async (req, res) => {
  try {
    const signals = await scanMarket();

    const buySignals = signals.filter(
      (s) => s.signal === "BUY"
    ).length;

    const sellSignals = signals.filter(
      (s) => s.signal === "SELL"
    ).length;

    const bullishSignals = signals.filter(
      (s) => s.trend === "BULLISH"
    ).length;

    const bearishSignals = signals.filter(
      (s) => s.trend === "BEARISH"
    ).length;

    const strongSignals = signals.filter(
      (s) => Number(s.confidence) >= 60
    ).length;

    const averageConfidence =
      signals.length > 0
        ? (
            signals.reduce(
              (sum, item) =>
                sum +
                Number(item.confidence || 0),
              0
            ) / signals.length
          ).toFixed(2)
        : "0.00";

    const averageRR =
      signals.length > 0
        ? (
            signals.reduce(
              (sum, item) =>
                sum +
                Number(item.rr || 0),
              0
            ) / signals.length
          ).toFixed(2)
        : "0.00";

    /* =========================
       MARKET TREND
    ========================= */

    let marketTrend = "SIDEWAYS";

  const diff =
  buySignals - sellSignals;

if (diff >= 3) {
  marketTrend = "STRONG_BULLISH";
}

else if (diff > 0) {
  marketTrend = "BULLISH";
}

else if (diff <= -3) {
  marketTrend = "STRONG_BEARISH";
}

else if (diff < 0) {
  marketTrend = "BEARISH";
}

else {
  marketTrend = "SIDEWAYS";
}

    /* =========================
       BEST STOCK
    ========================= */

    let bestStock = null;

    if (signals.length > 0) {
      bestStock = signals.reduce(
        (best, current) => {
          return Number(current.confidence) >
            Number(best.confidence)
            ? current
            : best;
        }
      );
    }

    /* =========================
       RESPONSE
    ========================= */

    return res.json({
      totalSignals: signals.length,
      buySignals,
      sellSignals,
      bullishSignals,
      bearishSignals,
      strongSignals,
      averageConfidence,
      averageRR,
      marketTrend,
      bestStock: bestStock
        ? {
            stock: bestStock.stock,
            signal: bestStock.signal,
            confidence:
              bestStock.confidence,
            trend: bestStock.trend,
          }
        : null,
      generatedAt: new Date(),
    });

  } catch (error) {

    console.log(error);

    return res.status(500).json({
      error: "Analytics Failed",
      message: error.message,
    });

  }
};

module.exports = swingAnalytics;