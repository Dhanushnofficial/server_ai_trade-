function calculateConfidence({

  ema9,
  ema21,
  ema50,

  rsi,

  macd,

  vwap,

  lastClose,

  breakout,

  breakdown,

  volumeSpike,

}) {

  let score = 0;

  let reasons = [];

  /* =========================
     EMA TREND SCORE
  ========================= */

  if (

    ema9 > ema21 &&

    ema21 > ema50

  ) {

    score += 20;

    reasons.push(
      "Strong Bullish EMA Trend"
    );

  }

  else if (

    ema9 < ema21 &&

    ema21 < ema50

  ) {

    score += 20;

    reasons.push(
      "Strong Bearish EMA Trend"
    );

  }

  /* =========================
     RSI SCORE
  ========================= */

  if (rsi > 60) {

    score += 15;

    reasons.push(
      "Bullish RSI Momentum"
    );

  }

  else if (rsi < 40) {

    score += 15;

    reasons.push(
      "Bearish RSI Momentum"
    );

  }

  else if (

    rsi >= 45 &&

    rsi <= 55

  ) {

    score -= 10;

    reasons.push(
      "Sideways RSI"
    );

  }

  /* =========================
     MACD SCORE
  ========================= */

  if (macd > 1) {

    score += 15;

    reasons.push(
      "Bullish MACD"
    );

  }

  else if (macd < -1) {

    score += 15;

    reasons.push(
      "Bearish MACD"
    );

  }

  /* =========================
     VWAP SCORE
  ========================= */

  if (lastClose > vwap) {

    score += 15;

    reasons.push(
      "Price Above VWAP"
    );

  }

  else {

    score += 10;

    reasons.push(
      "Price Below VWAP"
    );

  }

  /* =========================
     BREAKOUT SCORE
  ========================= */

  if (breakout) {

    score += 15;

    reasons.push(
      "Breakout Confirmed"
    );

  }

  if (breakdown) {

    score += 15;

    reasons.push(
      "Breakdown Confirmed"
    );

  }

  /* =========================
     VOLUME SCORE
  ========================= */

  if (volumeSpike) {

    score += 20;

    reasons.push(
      "High Volume Activity"
    );

  }

  /* =========================
     LIMIT SCORE
  ========================= */

  if (score > 95) {

    score = 95;

  }

  if (score < 0) {

    score = 0;

  }

  /* =========================
     SIGNAL QUALITY
  ========================= */

  let quality =
    "LOW";

  if (score >= 85) {

    quality =
      "VERY STRONG";

  }

  else if (score >= 70) {

    quality =
      "STRONG";

  }

  else if (score >= 55) {

    quality =
      "MEDIUM";

  }

  else if (score >= 40) {

    quality =
      "WEAK";

  }

  /* =========================
     TRADE STATUS
  ========================= */

  let tradeAllowed =
    true;

  if (score < 50) {

    tradeAllowed =
      false;

  }

  return {

    confidence:
      score,

    quality,

    tradeAllowed,

    reasons,

  };

}

module.exports =
calculateConfidence;