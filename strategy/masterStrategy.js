const emaStrategy =
require("./emaStrategy");

const rsiStrategy =
require("./rsiStrategy");

const swingStrategy =
require("./swingStrategy");

const signalEngine =
require("./signalEngine");

const confirmationEngine =
require("./confirmationEngine");

/* =========================
   MASTER AI STRATEGY
========================= */

function masterStrategy(candles) {

  /* =========================
     VALIDATION
  ========================= */

  if (
    !candles ||
    candles.length < 50
  ) {

    return null;

  }

  /* =========================
     LAST CANDLE
  ========================= */

  const lastCandle =
    candles[
      candles.length - 1
    ];

  const close =
    Number(lastCandle.close);

  const currentVolume =
    Number(
      lastCandle.volume || 0
    );

  /* =========================
     STRATEGIES
  ========================= */

  const emaSignal =
    emaStrategy(candles);

  const rsiSignal =
    rsiStrategy(candles);

  const swingSignal =
    swingStrategy(candles);

  /* =========================
     INDICATORS
  ========================= */

  const atr =
    Number(
      signalEngine.calculateATR(
        candles
      )
    );

  const ema9 =
    Number(
      signalEngine.calculateEMA(
        candles,
        9
      )
    );

  const ema21 =
    Number(
      signalEngine.calculateEMA(
        candles,
        21
      )
    );

  const ema50 =
    Number(
      signalEngine.calculateEMA(
        candles,
        50
      )
    );

  const rsi =
    Number(
      signalEngine.calculateRSI(
        candles
      )
    );

  const macd =
    Number(
      signalEngine.calculateMACD(
        candles
      )
    );

  const vwap =
    Number(
      signalEngine.calculateVWAP(
        candles
      )
    );

  /* =========================
     SUPPORT / RESISTANCE
  ========================= */

  const support =
    Math.min(
      ...candles
        .slice(-20)
        .map(
          (c) =>
            Number(c.low)
        )
    );

  const resistance =
    Math.max(
      ...candles
        .slice(-20)
        .map(
          (c) =>
            Number(c.high)
        )
    );

  /* =========================
     VOLUME ANALYSIS
  ========================= */

  const recentVolume =
    candles
      .slice(-5)
      .reduce(

        (a, b) =>

          a +
          Number(
            b.volume || 0
          ),

        0

      ) / 5;

  const volumeBreakout =

    currentVolume >
    recentVolume * 1.5;

  /* =========================
     AI SCORING
  ========================= */

  let bullishScore = 0;

  let bearishScore = 0;

  /* EMA */

  if (
    emaSignal?.signal ===
    "BUY"
  ) {

    bullishScore += 2;

  }

  if (
    emaSignal?.signal ===
    "SELL"
  ) {

    bearishScore += 2;

  }

  /* RSI */

  if (
    rsiSignal?.signal ===
    "BUY"
  ) {

    bullishScore += 2;

  }

  if (
    rsiSignal?.signal ===
    "SELL"
  ) {

    bearishScore += 2;

  }

  /* SWING */

  if (
    swingSignal?.signal ===
    "BUY"
  ) {

    bullishScore += 2;

  }

  if (
    swingSignal?.signal ===
    "SELL"
  ) {

    bearishScore += 2;

  }

  /* EMA TREND */

  if (ema9 > ema21) {

    bullishScore += 1;

  }

  if (ema9 < ema21) {

    bearishScore += 1;

  }

  /* RSI */

  if (rsi > 55) {

    bullishScore += 1;

  }

  if (rsi < 45) {

    bearishScore += 1;

  }

  /* MACD */

  if (macd > 0) {

    bullishScore += 1;

  }

  if (macd < 0) {

    bearishScore += 1;

  }

  /* VWAP */

  if (close > vwap) {

    bullishScore += 1;

  }

  if (close < vwap) {

    bearishScore += 1;

  }

  /* VOLUME */

  if (volumeBreakout) {

    bullishScore += 1;

  }

  /* =========================
     SIGNAL GENERATION
  ========================= */

  let signal = "WAIT";

  let confidence = 50;

  let trend = "SIDEWAYS";

  if (
    bullishScore >= 7
  ) {

    signal = "BUY";

    trend = "BULLISH";

    confidence =
      65 +
      bullishScore * 2;

  }

  if (
    bearishScore >= 7
  ) {

    signal = "SELL";

    trend = "BEARISH";

    confidence =
      65 +
      bearishScore * 2;

  }

  /* =========================
     NO SIGNAL
  ========================= */

  if (
    signal === "WAIT"
  ) {

    return null;

  }

  /* =========================
     TARGET / SL
  ========================= */

  let target = 0;

  let stoploss = 0;

  if (signal === "BUY") {

    target =
      close + atr * 2;

    stoploss =
      close - atr;

  }

  else {

    target =
      close - atr * 2;

    stoploss =
      close + atr;

  }

  /* =========================
     RR
  ========================= */

  const rr =
    Math.abs(
      target - close
    ) /

    Math.abs(
      close - stoploss
    );

  /* =========================
     MARKET TREND
  ========================= */

  let marketTrend =
    "SIDEWAYS";

  if (
    ema9 > ema21 &&
    ema21 > ema50
  ) {

    marketTrend =
      "BULLISH";

  }

  if (
    ema9 < ema21 &&
    ema21 < ema50
  ) {

    marketTrend =
      "BEARISH";

  }

  /* =========================
     INDICATORS OBJECT
  ========================= */

  const indicators = {

    currentPrice:
      close,

    ema9,

    ema21,

    ema50,

    rsi,

    macd,

    vwap,

  };

  /* =========================
     CONFIRMATION ENGINE
  ========================= */

  const confirmation =
    confirmationEngine({

      signal,

      indicators,

      support,

      resistance,

      volumeSpike:
        volumeBreakout,

      marketTrend,

    });

  /* =========================
     QUALITY
  ========================= */

  const quality =
    confirmation.quality;

  /* =========================
     STRONG SIGNALS
  ========================= */

  const strongBuy =

    signal === "BUY" &&

    confirmation.level ===
      "STRONG";

  const strongSell =

    signal === "SELL" &&

    confirmation.level ===
      "STRONG";

  /* =========================
     ALERT
  ========================= */

  let alert = "NORMAL";

  if (strongBuy) {

    alert =
      "STRONG BUY";

  }

  if (strongSell) {

    alert =
      "STRONG SELL";

  }

  /* =========================
     HOLD DAYS
  ========================= */

  let holdDays = 1;

  let swingType = "SCALP";

  if (confidence >= 85) {

    holdDays = 10;

    swingType =
      "POSITIONAL";

  }

  else if (
    confidence >= 75
  ) {

    holdDays = 5;

    swingType = "SWING";

  }

  /* =========================
     ENTRY ZONE
  ========================= */

  const entryStart =
    (
      close -
      atr * 0.3
    ).toFixed(2);

  const entryEnd =
    (
      close +
      atr * 0.3
    ).toFixed(2);

  /* =========================
     EXIT RULE
  ========================= */

  const exitCondition =

    signal === "BUY"

      ? "Exit at target or trailing SL"

      : "Cover at support or SL hit";

  /* =========================
     TRAILING SL
  ========================= */

  const trailingSL =

    signal === "BUY"

      ? (
          close -
          atr * 0.5
        ).toFixed(2)

      : (
          close +
          atr * 0.5
        ).toFixed(2);

  /* =========================
     PROFIT
  ========================= */

  const quantity = 10;

  const expectedProfit =
    (
      Math.abs(
        target - close
      ) * quantity
    ).toFixed(2);

  /* =========================
     SCORE
  ========================= */



const score =
  Number(
    (
      Number(confidence) *
      Number(rr)
    ).toFixed(2)
  );


  /* =========================
     PRIORITY
  ========================= */

  let tradePriority = 3;

  if (
    quality === "HIGH"
  ) {

    tradePriority = 1;

  }

  else if (
    quality === "MEDIUM"
  ) {

    tradePriority = 2;

  }

  /* =========================
     DEBUG
  ========================= */

  console.log({

    signal,

    confidence,

    quality,

    confirmation,

  });

  /* =========================
     RETURN
  ========================= */

  return {

    signal,

    trend,

    marketTrend,

    alert,

    strongBuy,

    strongSell,

    confidence:
      confidence.toFixed(2),

    confirmationScore:
      confirmation.score,

    confirmationLevel:
      confirmation.level,

    score,

    quality,

    tradePriority,

    currentPrice:
      close.toFixed(2),

    entry:
      close.toFixed(2),

    entryStart,

    entryEnd,

    target:
      target.toFixed(2),

    stoploss:
      stoploss.toFixed(2),

    trailingSL,

    exitPrice:
      target.toFixed(2),

    exitCondition,

    holdDays,

    swingType,

    quantity,

    rr:
      rr.toFixed(2),

    atr:
      atr.toFixed(2),

    expectedProfit,

    support:
      support.toFixed(2),

    resistance:
      resistance.toFixed(2),

    indicators: {

      currentPrice:
        close.toFixed(2),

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

    },

    strategy:
      "MASTER AI STRATEGY",

    generatedAt:
      new Date(),

  };

}

module.exports =
masterStrategy;
