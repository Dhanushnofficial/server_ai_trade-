const calculateConfidence = require(
  "../utils/confidenceEngine"
);

const calculateTrendStrength = require(
  "../utils/trendStrength"
);

const calculateSupportResistance = require(
  "../utils/supportResistance"
);

const detectCandlePattern = require(
  "../utils/candlePatterns"
);


const marketRegimeEngine =
require(
  "../analytics/marketRegimeEngine"
);


const {
  calculatePositionSize,
  calculatePartialLevels,
  calculateTrailingSL,
} = require(
  "../execution/executionEngine"
);

/* =========================
   EMA
========================= */

function calculateEMA(
  data,
  period
) {

  const k =
    2 / (period + 1);

  let ema =
    data[0].close;

  for (
    let i = 1;
    i < data.length;
    i++
  ) {

    ema =

      data[i].close * k +

      ema * (1 - k);

  }

  return ema;

}

/* =========================
   RSI
========================= */

function calculateRSI(
  candles,
  period = 14
) {

  let gains = 0;

  let losses = 0;

  for (
    let i = 1;
    i <= period;
    i++
  ) {

    const diff =

      candles[i].close -

      candles[i - 1].close;

    if (diff > 0) {

      gains += diff;

    }

    else {

      losses +=
        Math.abs(diff);

    }

  }

  const rs =
    gains / (losses || 1);

  return (
    100 -
    100 / (1 + rs)
  );

}

/* =========================
   VWAP
========================= */

function calculateVWAP(
  candles
) {

  let totalPV = 0;

  let totalVolume = 0;

  candles.forEach(
    (candle) => {

      const tp =

        (
          candle.high +
          candle.low +
          candle.close
        ) / 3;

      const volume =
        candle.volume || 1000;

      totalPV +=
        tp * volume;

      totalVolume +=
        volume;

    }
  );

  return (
    totalPV /
    totalVolume
  );

}

/* =========================
   MACD
========================= */

function calculateMACD(
  candles
) {

  const ema12 =
    calculateEMA(
      candles.slice(-12),
      12
    );

  const ema26 =
    calculateEMA(
      candles.slice(-26),
      26
    );

  return (
    ema12 - ema26
  );

}

/* =========================
   ATR
========================= */

function calculateATR(
  candles,
  period = 14
) {

  let trs = [];

  for (
    let i = 1;
    i < candles.length;
    i++
  ) {

    const high =
      candles[i].high;

    const low =
      candles[i].low;

    const prevClose =
      candles[i - 1].close;

    const tr =
      Math.max(
        high - low,
        Math.abs(
          high - prevClose
        ),
        Math.abs(
          low - prevClose
        )
      );

    trs.push(tr);

  }

  return (

    trs
      .slice(-period)
      .reduce(
        (a, b) => a + b,
        0
      ) / period

  );

}

/* =========================
   MAIN AI STRATEGY
========================= */

function generateSignal(
  candles
) {

  try {

    /* =====================
       VALIDATION
    ===================== */

    if (
      !candles ||
      candles.length < 50
    ) {

      return {

        signal: "WAIT",

        trend: "SIDEWAYS",

      };

    }

    const last =
      candles[
        candles.length - 1
      ];

    const previous =
      candles[
        candles.length - 2
      ];

    /* =====================
       INDICATORS
    ===================== */

    const ema9 =
      calculateEMA(
        candles.slice(-9),
        9
      );

    const ema21 =
      calculateEMA(
        candles.slice(-21),
        21
      );

    const ema50 =
      calculateEMA(
        candles.slice(-50),
        50
      );

    const rsi =
      calculateRSI(
        candles.slice(-15)
      );

    const vwap =
      calculateVWAP(
        candles
      );

    const macd =
      calculateMACD(
        candles
      );

    const atr =
      calculateATR(
        candles
      );

    /* =====================
       MARKET REGIME
    ===================== */

    const regime =
      marketRegimeEngine(
        candles
      );

    console.log(
      "MARKET REGIME:",
      regime.regime
    );

    /* =====================
       TREND
    ===================== */

    const bullishTrend =

      ema9 > ema21 &&

      last.close > vwap;

    const bearishTrend =

      ema9 < ema21 &&

      last.close < vwap;

    /* =====================
       BREAKOUT
    ===================== */

    const breakout =

      last.close >
      previous.high;

    const breakdown =

      last.close <
      previous.low;

    /* =====================
       SCORES
    ===================== */

    let bullishScore = 0;

    let bearishScore = 0;

    if (bullishTrend)
      bullishScore += 30;

    if (bearishTrend)
      bearishScore += 30;

    if (rsi > 52)
      bullishScore += 15;

    if (rsi < 48)
      bearishScore += 15;

    if (macd > 0)
      bullishScore += 15;

    if (macd < 0)
      bearishScore += 15;

    if (breakout)
      bullishScore += 10;

    if (breakdown)
      bearishScore += 10;

    if (
      last.volume >
      previous.volume
    ) {

      bullishScore += 5;

    }

    else {

      bearishScore += 5;

    }

    /* =====================
       SIGNAL
    ===================== */

    let signal =
      "WAIT";

    let trend =
      "SIDEWAYS";

    /* =====================
       BUY SIGNAL
    ===================== */
    if (
      bullishScore >= 40 &&
      bullishTrend &&
      rsi > 48 &&
      macd > -2
    ) {
      signal = "BUY";

      trend = "BULLISH";

    }

    /* =====================
       SELL SIGNAL
    ===================== */

   else if (
  bearishScore >= 40 &&
  bearishTrend &&
  rsi < 52 &&
  macd < 2
) {

      signal = "SELL";

      trend = "BEARISH";

    }

    /* =====================
       REGIME PENALTY
    ===================== */

    let regimePenalty = 0;

    if (

      signal === "BUY" &&

      regime.regime ===
        "BEAR MARKET"

    ) {

      regimePenalty = 20;

    }

    if (

      signal === "SELL" &&

      regime.regime ===
        "BULL MARKET"

    ) {

      regimePenalty = 20;

    }

    if (

      regime.regime ===
      "HIGH VOLATILITY"

    ) {

      regimePenalty += 10;

    }

    /* =====================
       CONFIDENCE
    ===================== */

    const confidenceData =
      calculateConfidence({

        ema9,

        ema21,

        ema50,

        rsi,

        macd,

        vwap,

        lastClose:
          last.close,

        breakout,

        breakdown,

        volumeSpike:
          last.volume >
          previous.volume,

      });

   let confidence =
  Math.min(
    Math.max(
      confidenceData.confidence,
      60
    ),
    95
  );

    confidence -=
      regimePenalty;

    confidence =
      Math.max(
        confidence,
        35
      );

    /* =====================
       ENTRY
    ===================== */

    const entry =
      Number(last.close);

    /* =====================
       TARGET & STOPLOSS
    ===================== */
    const targetMove =
      atr * 2;

    const stopMove =
      atr * 0.7;

    let target =
      entry;

    let stoploss =
      entry;

    if (
      signal === "BUY"
    ) {

      target =
        entry + targetMove;

      stoploss =
        entry - stopMove;

    }

    else if (
      signal === "SELL"
    ) {

      target =
        entry - targetMove;

      stoploss =
        entry + stopMove;

    }

    /* =====================
       RR
    ===================== */

    const risk =
      Math.abs(
        entry - stoploss
      );

    const reward =
      Math.abs(
        target - entry
      );

    const rr =
      reward / (risk || 1);

    /* =====================
       FINAL FILTER
    ===================== */

    if (

      rr < 0.8||

      confidence < 35 ||

      atr < 0.15 ||

      signal === "WAIT"

    ) {

      return {

        signal: "WAIT",

        trend: "SIDEWAYS",

        confidence: 0,

        rr: 0,

      };

    }

    /* =====================
       POSITION SIZE
    ===================== */

    const quantity =
      Math.max(

        calculatePositionSize({

          capital: 20000,

          riskPercent: 2,

          entry,

          stoploss,

        }),

        1

      );

    /* =====================
       PARTIALS
    ===================== */

    const partials =
      calculatePartialLevels({

        entry,

        target,

      });

    /* =====================
       TRAILING SL
    ===================== */

    const trailingSL =
      calculateTrailingSL({

        signal,

        currentPrice:
          entry,

        atr,

      });

    /* =====================
       HOLD DAYS
    ===================== */

    let holdDays = 1;

    if (

      confidence >= 85 &&

      rr >= 2

    ) {

      holdDays = 7;

    }

    else if (

      confidence >= 75 &&

      rr >= 1.5

    ) {

      holdDays = 5;

    }

    else if (

      confidence >= 65

    ) {

      holdDays = 3;

    }

    /* =====================
       SWING TYPE
    ===================== */

    let swingType =
      "SCALP";

    if (
      holdDays >= 5
    ) {

      swingType =
        "SWING";

    }

    else if (
      holdDays >= 3
    ) {

      swingType =
        "SHORT TERM";

    }

    /* =====================
       TREND DATA
    ===================== */

    const trendData =
      calculateTrendStrength({

        ema9,

        ema21,

      });

    /* =====================
       SCORE
    ===================== */

    const score =
      Number(
        (
          Number(confidence) *
          Number(rr)
        ).toFixed(2)
      );

    /* =====================
       QUALITY
    ===================== */

    let quality =
      "LOW";

    if (score >= 140) {

      quality =
        "HIGH";

    }

    else if (
      score >= 100
    ) {

      quality =
        "MEDIUM";

    }

    /* =====================
       FINAL RESPONSE
    ===================== */

    return {

      signal,

      trend,

      entry:
        Number(entry)
        .toFixed(2),

      target:
        Number(target)
        .toFixed(2),

      stoploss:
        Number(stoploss)
        .toFixed(2),

      confidence:
        Number(
          confidence
        ).toFixed(2),

      rr:
        Number(rr)
        .toFixed(2),

      quality,

      score,

      quantity,

      holdDays,

      swingType,

      trailingSL:
        Number(
          trailingSL
        ).toFixed(2),

      marketTrend:
        regime.trend,

      marketRegime:
        regime.regime,

      strategy:
        "AI INSTITUTIONAL",

      support:
        calculateSupportResistance(
          candles
        ).support,

      resistance:
        calculateSupportResistance(
          candles
        ).resistance,

      pattern:
        detectCandlePattern(
          candles
        ).pattern,

      indicators: {

        ema9:
          ema9.toFixed(2),

        ema21:
          ema21.toFixed(2),

        ema50:
          ema50.toFixed(2),

        rsi:
          rsi.toFixed(2),

        macd:
          macd.toFixed(2),

        vwap:
          vwap.toFixed(2),

        trendStrength:
          trendData.strength,

        trendLevel:
          trendData.level,

      },

    };

  }

  catch (error) {

    console.log(
      "AI STRATEGY ERROR"
    );

    console.log(error);

    return {

      signal: "WAIT",

      trend: "SIDEWAYS",

    };

  }

}


module.exports =
generateSignal;