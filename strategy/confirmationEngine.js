
function confirmationEngine({

  signal,

  indicators,

  support,

  resistance,

  volumeSpike,

  marketTrend,

}) {

  /* =========================
     VALIDATION
  ========================= */

  if (
    !indicators
  ) {

    return {

      level: "WEAK",

      score: 0,

      quality: "LOW",

    };

  }

  let confirmationScore = 0;

  /* =========================
     EMA TREND
  ========================= */

  const emaBullish =

    Number(indicators.ema9) >

      Number(indicators.ema21) &&

    Number(indicators.ema21) >

      Number(indicators.ema50);

  const emaBearish =

    Number(indicators.ema9) <

      Number(indicators.ema21) &&

    Number(indicators.ema21) <

      Number(indicators.ema50);

  if (
    signal === "BUY" &&
    emaBullish
  ) {

    confirmationScore += 2;

  }

  if (
    signal === "SELL" &&
    emaBearish
  ) {

    confirmationScore += 2;

  }

  /* =========================
     RSI MOMENTUM
  ========================= */

  const rsi =
    Number(
      indicators.rsi
    );

  if (
    signal === "BUY" &&
    rsi > 55
  ) {

    confirmationScore += 2;

  }

  if (
    signal === "SELL" &&
    rsi < 45
  ) {

    confirmationScore += 2;

  }

  /* =========================
     MACD
  ========================= */

  const macd =
    Number(
      indicators.macd
    );

  if (
    signal === "BUY" &&
    macd > 0
  ) {

    confirmationScore += 2;

  }

  if (
    signal === "SELL" &&
    macd < 0
  ) {

    confirmationScore += 2;

  }

  /* =========================
     VWAP CONFIRMATION
  ========================= */

  const currentPrice =
    Number(
      indicators.currentPrice
    );

  const vwap =
    Number(
      indicators.vwap
    );

  if (
    signal === "BUY" &&
    currentPrice > vwap
  ) {

    confirmationScore += 1;

  }

  if (
    signal === "SELL" &&
    currentPrice < vwap
  ) {

    confirmationScore += 1;

  }

  /* =========================
     VOLUME SPIKE
  ========================= */

  if (volumeSpike) {

    confirmationScore += 1;

  }

  /* =========================
     MARKET TREND
  ========================= */

  if (

    marketTrend ===
      "BULLISH" &&

    signal === "BUY"

  ) {

    confirmationScore += 1;

  }

  if (

    marketTrend ===
      "BEARISH" &&

    signal === "SELL"

  ) {

    confirmationScore += 1;

  }

  /* =========================
     SUPPORT / RESISTANCE
  ========================= */

  if (

    signal === "BUY" &&

    currentPrice >
      Number(support)

  ) {

    confirmationScore += 1;

  }

  if (

    signal === "SELL" &&

    currentPrice <
      Number(resistance)

  ) {

    confirmationScore += 1;

  }

  /* =========================
     FINAL QUALITY
  ========================= */

  let level = "WEAK";

  let quality = "LOW";

  /* STRONG */

  if (
    confirmationScore >= 7
  ) {

    level = "STRONG";

    quality = "HIGH";

  }

  /* MEDIUM */

  else if (
    confirmationScore >= 5
  ) {

    level = "MEDIUM";

    quality = "MEDIUM";

  }

  /* LOW */

  else {

    level = "WEAK";

    quality = "LOW";

  }

  /* =========================
     RETURN
  ========================= */

  return {

    level,

    score:
      confirmationScore,

    quality,

  };

}

module.exports =
confirmationEngine;
