function calculateTrendStrength({

  ema9,

  ema21,

}) {

  try {

    const strength =

      (
        (ema9 - ema21) /
        ema21
      ) * 100;

    let level =
      "SIDEWAYS";

    if (strength > 2) {

      level =
        "STRONG BULLISH";

    }

    else if (strength > 1) {

      level =
        "BULLISH";

    }

    else if (strength < -2) {

      level =
        "STRONG BEARISH";

    }

    else if (strength < -1) {

      level =
        "BEARISH";

    }

    return {

      strength:
        strength.toFixed(2),

      level,

    };

  }

  catch (error) {

    console.log(
      "TREND STRENGTH ERROR"
    );

    return {

      strength: 0,

      level:
        "UNKNOWN",

    };

  }

}

module.exports =
calculateTrendStrength;