function calculateRSI(
  candles,
  period = 14
) {

  let gains = 0;

  let losses = 0;

  for (
    let i = 1;
    i <= period;
    i++
  ) {

    const difference =

      candles[i].close -

      candles[i - 1].close;

    if (
      difference > 0
    ) {

      gains +=
        difference;

    } else {

      losses +=
        Math.abs(
          difference
        );

    }

  }

  const avgGain =
    gains / period;

  const avgLoss =
    losses / period;

  if (
    avgLoss === 0
  ) {

    return 100;

  }

  const rs =
    avgGain / avgLoss;

  const rsi =

    100 -

    100 / (1 + rs);

  return Number(
    rsi.toFixed(2)
  );

}

module.exports =
calculateRSI;