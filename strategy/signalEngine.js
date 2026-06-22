const calculateEMA =
require("./emaStrategy");

const calculateRSI =
require("./rsiStrategy");

const generateSignal = (
  prices
) => {

  const {
    ema9,
    ema21
  } =
    calculateEMA(prices);

  const rsi =
    calculateRSI(prices);

  const currentPrice =
    prices[
      prices.length - 1
    ];

  // BUY SIGNAL
  if (
    ema9 > ema21 &&
    rsi > 60
  ) {

    return {

      type: "BUY",

      entry:
        currentPrice,

      target:
        currentPrice + 20,

      stoploss:
        currentPrice - 10,

      confidence: 88,

      rsi,

      ema9,

      ema21,
    };

  }

  // SELL SIGNAL
  if (
    ema9 < ema21 &&
    rsi < 45
  ) {

    return {

      type: "SELL",

      entry:
        currentPrice,

      target:
        currentPrice - 20,

      stoploss:
        currentPrice + 10,

      confidence: 82,

      rsi,

      ema9,

      ema21,
    };

  }

  return {

    type: "HOLD",

    entry:
      currentPrice,

    target:
      currentPrice,

    stoploss:
      currentPrice,

    confidence: 50,

    rsi,

    ema9,

    ema21,
  };

};

module.exports =
generateSignal;