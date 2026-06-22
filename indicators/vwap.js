function calculateVWAP(
  candles
) {

  let totalPV = 0;

  let totalVolume = 0;

  candles.forEach(
    (candle) => {

      const typicalPrice =

        (
          candle.high +
          candle.low +
          candle.close
        ) / 3;

      const volume =
        candle.volume || 1;

      totalPV +=

        typicalPrice *
        volume;

      totalVolume +=
        volume;

    }
  );

  const vwap =

    totalPV / totalVolume;

  return Number(
    vwap.toFixed(2)
  );

}

module.exports =
calculateVWAP;