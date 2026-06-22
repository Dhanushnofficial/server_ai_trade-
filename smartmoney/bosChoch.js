function detectStructure(
  candles
) {

  const last =
    candles[
      candles.length - 1
    ];

  const prev =
    candles[
      candles.length - 2
    ];

  const prev2 =
    candles[
      candles.length - 3
    ];

  /* =====================
     BOS
  ===================== */

  const bullishBOS =

    last.high >
    prev.high;

  const bearishBOS =

    last.low <
    prev.low;

  /* =====================
     CHOCH
  ===================== */

  const bullishCHOCH =

    prev.low <
      prev2.low &&

    last.high >
      prev.high;

  const bearishCHOCH =

    prev.high >
      prev2.high &&

    last.low <
      prev.low;

  return {

    bullishBOS,

    bearishBOS,

    bullishCHOCH,

    bearishCHOCH,

  };

}

module.exports =
detectStructure;