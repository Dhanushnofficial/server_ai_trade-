const ti =
require("technicalindicators");

/* =========================
   SWING STRATEGY AI
========================= */

function generateSwingSignal(
  candles = []
) {

  try {

    /* =====================
       VALIDATION
    ===================== */

    if (
      !candles ||
      candles.length < 60
    ) {

      return null;

    }

    /* =====================
       EXTRACT DATA
    ===================== */

    const closes =
      candles.map(

        (c) =>
          Number(c.close)

      );

    const highs =
      candles.map(

        (c) =>
          Number(c.high)

      );

    const lows =
      candles.map(

        (c) =>
          Number(c.low)

      );

    const volumes =
      candles.map(

        (c) =>
          Number(
            c.volume || 1000
          )

      );

    /* =====================
       CURRENT PRICE
    ===================== */

    const currentPrice =

      closes[
        closes.length - 1
      ];

    /* =====================
       EMA 20
    ===================== */

    const ema20 =
      ti.EMA.calculate({

        period: 20,

        values: closes,

      });

    const currentEMA20 =

      ema20[
        ema20.length - 1
      ];

    /* =====================
       EMA 50
    ===================== */

    const ema50 =
      ti.EMA.calculate({

        period: 50,

        values: closes,

      });

    const currentEMA50 =

      ema50[
        ema50.length - 1
      ];

    /* =====================
       RSI
    ===================== */

    const rsi =
      ti.RSI.calculate({

        values: closes,

        period: 14,

      });

    const currentRSI =

      rsi[
        rsi.length - 1
      ];

    /* =====================
       ATR
    ===================== */

    const atr =
      ti.ATR.calculate({

        high: highs,

        low: lows,

        close: closes,

        period: 14,

      });

    const currentATR =

      atr[
        atr.length - 1
      ];

    /* =====================
       VOLUME AVG
    ===================== */

    const avgVolume =

      volumes
        .slice(-20)
        .reduce(

          (a, b) =>
            a + b,

          0

        ) / 20;

    const currentVolume =

      volumes[
        volumes.length - 1
      ];

    const volumeBreakout =

      currentVolume >
      avgVolume * 1.5;

    /* =====================
       SUPPORT / RESISTANCE
    ===================== */

    const support =

      Math.min(

        ...lows.slice(-20)

      );

    const resistance =

      Math.max(

        ...highs.slice(-20)

      );

    /* =====================
       TREND LOGIC
    ===================== */

    let trend =
      "SIDEWAYS";

    if (

      currentPrice >
        currentEMA20 &&

      currentEMA20 >
        currentEMA50

    ) {

      trend =
        "BULLISH";

    }

    if (

      currentPrice <
        currentEMA20 &&

      currentEMA20 <
        currentEMA50

    ) {

      trend =
        "BEARISH";

    }

    /* =====================
       SIGNAL
    ===================== */

    let signal =
      "WAIT";

    let confidence = 50;

    /* =====================
       BUY SETUP
    ===================== */

    if (

      trend ===
        "BULLISH" &&

      currentRSI > 50 &&

      currentRSI < 70 &&

      currentPrice >
        resistance * 0.98 &&

      volumeBreakout

    ) {

      signal = "BUY";

      confidence = 75;

    }

    /* =====================
       SELL SETUP
    ===================== */

    if (

      trend ===
        "BEARISH" &&

      currentRSI < 45 &&

      currentPrice <
        support * 1.02 &&

      volumeBreakout

    ) {

      signal = "SELL";

      confidence = 80;

    }

    /* =====================
       ENTRY
    ===================== */

    const entry =
      currentPrice;

    /* =====================
       STOPLOSS
    ===================== */

    let stoploss = 0;

    if (
      signal === "BUY"
    ) {

      stoploss =

        currentPrice -
        currentATR * 1.5;

    }

    if (
      signal === "SELL"
    ) {

      stoploss =

        currentPrice +
        currentATR * 1.5;

    }

    /* =====================
       TARGET
    ===================== */

    let target = 0;

    if (
      signal === "BUY"
    ) {

      target =

        currentPrice +
        currentATR * 3;

    }

    if (
      signal === "SELL"
    ) {

      target =

        currentPrice -
        currentATR * 3;

    }

    /* =====================
       RR RATIO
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
      reward / risk;

    /* =====================
       HOLDING PERIOD
    ===================== */

    let holdingPeriod =
      "3-10 DAYS";

    if (
      confidence > 85
    ) {

      holdingPeriod =
        "10-20 DAYS";

    }

    /* =====================
       RETURN AI SIGNAL
    ===================== */

    return {

      signal,

      trend,

      entry:
        entry.toFixed(2),

      stoploss:
        stoploss.toFixed(2),

      target:
        target.toFixed(2),

      confidence,

      rr:
        rr.toFixed(2),

      atr:
        currentATR.toFixed(2),

      rsi:
        currentRSI.toFixed(2),

      ema20:
        currentEMA20.toFixed(2),

      ema50:
        currentEMA50.toFixed(2),

      support:
        support.toFixed(2),

      resistance:
        resistance.toFixed(2),

      volumeBreakout,

      holdingPeriod,

      strategy:
        "AI SWING TREND",

    };

  }

  catch (error) {

    console.log(
      "SWING STRATEGY ERROR"
    );

    console.log(error);

    return null;

  }

}

module.exports =
generateSwingSignal;