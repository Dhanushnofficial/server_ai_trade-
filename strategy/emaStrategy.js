const {
  EMA
} = require(
  "technicalindicators"
);

const calculateEMA = (
  prices
) => {

  const ema9 =
    EMA.calculate({
      period: 9,
      values: prices,
    });

  const ema21 =
    EMA.calculate({
      period: 21,
      values: prices,
    });

  const latestEMA9 =
    ema9[ema9.length - 1];

  const latestEMA21 =
    ema21[ema21.length - 1];

  return {
    ema9: latestEMA9,
    ema21: latestEMA21,
  };

};

module.exports =
calculateEMA;