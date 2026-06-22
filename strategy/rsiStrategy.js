const {
  RSI
} = require(
  "technicalindicators"
);

const calculateRSI = (
  prices
) => {

  const rsi =
    RSI.calculate({
      period: 14,
      values: prices,
    });

  return rsi[
    rsi.length - 1
  ];

};

module.exports =
calculateRSI;