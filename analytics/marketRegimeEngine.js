
/* =========================
   MARKET REGIME ENGINE
========================= */

function marketRegimeEngine(
  marketData = []
) {

  try {

    /* =====================
       VALIDATION
    ===================== */

    if (
      !marketData ||
      marketData.length < 50
    ) {

      return {

        success: false,

        regime:
          "UNKNOWN",

        reason:
          "INSUFFICIENT DATA",

      };

    }

    /* =====================
       CLOSE PRICES
    ===================== */

    const closes =
      marketData.map(
        (c) =>
          Number(c.close)
      );

    const highs =
      marketData.map(
        (c) =>
          Number(c.high)
      );

    const lows =
      marketData.map(
        (c) =>
          Number(c.low)
      );

    const volumes =
      marketData.map(
        (c) =>
          Number(c.volume || 0)
      );

    /* =====================
       CURRENT PRICE
    ===================== */

    const currentPrice =
      closes[
        closes.length - 1
      ];

    /* =====================
       EMA CALCULATION
    ===================== */

    const ema = (
      data,
      period
    ) => {

      const multiplier =
        2 / (period + 1);

      let emaValue =
        data[0];

      for (
        let i = 1;
        i < data.length;
        i++
      ) {

        emaValue =

          (
            data[i] -
            emaValue
          ) *

            multiplier +

          emaValue;

      }

      return emaValue;

    };

    const ema20 =
      ema(closes, 20);

    const ema50 =
      ema(closes, 50);

    const ema200 =
      ema(closes, 200);

    /* =====================
       ATR
    ===================== */

    let atr = 0;

    for (
      let i = 1;
      i < marketData.length;
      i++
    ) {

      const tr = Math.max(

        highs[i] - lows[i],

        Math.abs(
          highs[i] -
          closes[i - 1]
        ),

        Math.abs(
          lows[i] -
          closes[i - 1]
        )

      );

      atr += tr;

    }

    atr =
      atr /
      marketData.length;

    const volatility =
      atr / currentPrice;

    /* =====================
       VOLUME ANALYSIS
    ===================== */

    const avgVolume =

      volumes.reduce(
        (a, b) => a + b,
        0
      ) /

      volumes.length;

    const currentVolume =
      volumes[
        volumes.length - 1
      ];

    const volumeStrength =

      currentVolume /
      avgVolume;

    /* =====================
       TREND DETECTION
    ===================== */

    let trend =
      "SIDEWAYS";

    let trendStrength =
      0;

    if (

      ema20 > ema50 &&

      ema50 > ema200 &&

      currentPrice > ema20

    ) {

      trend =
        "BULLISH";

      trendStrength =
        (
          (ema20 - ema50) /
          ema50
        ) * 100;

    }

    else if (

      ema20 < ema50 &&

      ema50 < ema200 &&

      currentPrice < ema20

    ) {

      trend =
        "BEARISH";

      trendStrength =
        (
          (ema50 - ema20) /
          ema50
        ) * 100;

    }

    /* =====================
       VOLATILITY REGIME
    ===================== */

    let volatilityRegime =
      "NORMAL";

    if (
      volatility > 0.05
    ) {

      volatilityRegime =
        "HIGH";

    }

    else if (
      volatility < 0.015
    ) {

      volatilityRegime =
        "LOW";

    }

    /* =====================
       MARKET REGIME
    ===================== */

    let regime =
      "SIDEWAYS";

    if (

      trend === "BULLISH" &&

      volatilityRegime !==
        "HIGH"

    ) {

      regime =
        "BULL MARKET";

    }

    else if (

      trend === "BEARISH" &&

      volatilityRegime !==
        "HIGH"

    ) {

      regime =
        "BEAR MARKET";

    }

    else if (

      volatilityRegime ===
      "HIGH"

    ) {

      regime =
        "HIGH VOLATILITY";

    }

    /* =====================
       MOMENTUM SCORE
    ===================== */

    let momentumScore =
      50;

    momentumScore +=
      trendStrength * 5;

    if (
      volumeStrength > 1.5
    ) {

      momentumScore += 10;

    }

    if (
      volatilityRegime ===
      "HIGH"
    ) {

      momentumScore -= 10;

    }

    momentumScore =
      Math.max(
        0,
        Math.min(
          100,
          momentumScore
        )
      );

    /* =====================
       AI RECOMMENDATION
    ===================== */

    let recommendation =
      "WAIT";

    if (

      regime ===
        "BULL MARKET" &&

      momentumScore >= 60

    ) {

      recommendation =
        "BUY BIAS";

    }

    else if (

      regime ===
        "BEAR MARKET" &&

      momentumScore >= 60

    ) {

      recommendation =
        "SELL BIAS";

    }

    else if (

      regime ===
      "HIGH VOLATILITY"

    ) {

      recommendation =
        "REDUCE RISK";

    }

    /* =====================
       FINAL RESPONSE
    ===================== */

    return {

      success: true,

      regime,

      trend,

      recommendation,

      momentumScore:
        Number(
          momentumScore.toFixed(
            2
          )
        ),

      trendStrength:
        Number(
          trendStrength.toFixed(
            2
          )
        ),

      volatility:
        Number(
          volatility.toFixed(4)
        ),

      volatilityRegime,

      volumeStrength:
        Number(
          volumeStrength.toFixed(
            2
          )
        ),

      indicators: {

        ema20:
          Number(
            ema20.toFixed(2)
          ),

        ema50:
          Number(
            ema50.toFixed(2)
          ),

        ema200:
          Number(
            ema200.toFixed(2)
          ),

        atr:
          Number(
            atr.toFixed(2)
          ),

      },

      generatedAt:
        new Date(),

    };

  }

  catch (error) {

    console.log(
      "MARKET REGIME ERROR"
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
marketRegimeEngine;
