function detectOrderBlock(
  candles
) {

  const last =
    candles[
      candles.length - 1
    ];

  const previous =
    candles[
      candles.length - 2
    ];

  /* =====================
     BULLISH OB
  ===================== */

  const bullishOB =

    previous.close <
      previous.open &&

    last.close >
      previous.high;

  /* =====================
     BEARISH OB
  ===================== */

  const bearishOB =

    previous.close >
      previous.open &&

    last.close <
      previous.low;

  return {

    bullishOB,

    bearishOB,

    zone: {

      high:
        previous.high,

      low:
        previous.low,

    },

  };

}

module.exports =
detectOrderBlock;