function calculateEMA(
  candles,
  period
) {

  const closes =

    candles.map(
      (c) => c.close
    );

  const multiplier =

    2 / (period + 1);

  let ema =
    closes[0];

  for (
    let i = 1;
    i < closes.length;
    i++
  ) {

    ema =

      (
        closes[i] -
        ema
      ) *

      multiplier +

      ema;

  }

  return Number(
    ema.toFixed(2)
  );

}

module.exports =
calculateEMA;