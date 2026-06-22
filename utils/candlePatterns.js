function detectCandlePattern(
  candles
) {

  try {

    if (
      !candles ||
      candles.length < 3
    ) {

      return {

        pattern:
          "NO_PATTERN",

        strength: 0,

      };

    }

    const last =
      candles[
        candles.length - 1
      ];

    const prev =
      candles[
        candles.length - 2
      ];

    const body =

      Math.abs(
        last.close -
        last.open
      );

    const range =

      last.high -
      last.low;

    const upperWick =

      last.high -
      Math.max(
        last.open,
        last.close
      );

    const lowerWick =

      Math.min(
        last.open,
        last.close
      ) -
      last.low;

    /* =========================
       HAMMER
    ========================= */

    if (

      lowerWick >
        body * 2 &&

      upperWick < body

    ) {

      return {

        pattern:
          "HAMMER",

        strength: 85,

      };

    }

    /* =========================
       SHOOTING STAR
    ========================= */

    if (

      upperWick >
        body * 2 &&

      lowerWick < body

    ) {

      return {

        pattern:
          "SHOOTING_STAR",

        strength: 85,

      };

    }

    /* =========================
       BULLISH ENGULFING
    ========================= */

    if (

      prev.close <
        prev.open &&

      last.close >
        last.open &&

      last.open <
        prev.close &&

      last.close >
        prev.open

    ) {

      return {

        pattern:
          "BULLISH_ENGULFING",

        strength: 90,

      };

    }

    /* =========================
       BEARISH ENGULFING
    ========================= */

    if (

      prev.close >
        prev.open &&

      last.close <
        last.open &&

      last.open >
        prev.close &&

      last.close <
        prev.open

    ) {

      return {

        pattern:
          "BEARISH_ENGULFING",

        strength: 90,

      };

    }

    /* =========================
       DOJI
    ========================= */

    if (

      body <
      range * 0.1

    ) {

      return {

        pattern:
          "DOJI",

        strength: 40,

      };

    }

    return {

      pattern:
        "NO_PATTERN",

      strength: 20,

    };

  }

  catch (error) {

    console.log(
      "PATTERN ERROR"
    );

    return {

      pattern:
        "NO_PATTERN",

      strength: 0,

    };

  }

}

module.exports =
detectCandlePattern;