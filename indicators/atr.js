function calculateATR(
  candles,
  period = 14
) {

  let trs = [];

  for (
    let i = 1;
    i < candles.length;
    i++
  ) {

    const high =
      candles[i].high;

    const low =
      candles[i].low;

    const prevClose =
      candles[i - 1]
        .close;

    const tr =
      Math.max(

        high - low,

        Math.abs(
          high -
          prevClose
        ),

        Math.abs(
          low -
          prevClose
        )

      );

    trs.push(tr);

  }

  const recentTRs =

    trs.slice(
      -period
    );

  const atr =

    recentTRs.reduce(

      (a, b) => a + b,
      0

    ) / period;

  return Number(
    atr.toFixed(2)
  );

}

module.exports =
calculateATR;