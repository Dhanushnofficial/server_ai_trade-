function calculateSupportResistance(
  candles
) {

  try {

    if (
      !candles ||
      candles.length < 20
    ) {

      return {

        support: 0,

        resistance: 0,

      };

    }

    /* =========================
       RECENT CANDLES
    ========================= */

    const recent =
      candles.slice(-20);

    /* =========================
       SUPPORT
    ========================= */

    const support =

      Math.min(

        ...recent.map(
          (
            candle
          ) => candle.low
        )

      );

    /* =========================
       RESISTANCE
    ========================= */

    const resistance =

      Math.max(

        ...recent.map(
          (
            candle
          ) => candle.high
        )

      );

    return {

      support:
        Number(
          support
        ).toFixed(2),

      resistance:
        Number(
          resistance
        ).toFixed(2),

    };

  }

  catch (error) {

    console.log(
      "SUPPORT RESISTANCE ERROR"
    );

    return {

      support: 0,

      resistance: 0,

    };

  }

}

module.exports =
calculateSupportResistance;