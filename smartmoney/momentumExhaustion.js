function detectMomentumExhaustion({

  rsi,

  candles,

}) {

  const last =
    candles[
      candles.length - 1
    ];

  const body =

    Math.abs(
      last.close -
      last.open
    );

  const range =

    last.high -
    last.low;

  const weakBody =

    body <
    range * 0.3;

  const bullishExhaustion =

    rsi > 75 &&
    weakBody;

  const bearishExhaustion =

    rsi < 25 &&
    weakBody;

  return {

    bullishExhaustion,

    bearishExhaustion,

  };

}

module.exports =
detectMomentumExhaustion;