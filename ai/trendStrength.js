function getTrendStrength({

  ema9,

  ema21,

  ema50,

  rsi,

  price,

  vwap,

}) {

  let score = 0;

  /* EMA */

  if (
    ema9 > ema21
  ) {

    score += 20;

  }

  if (
    ema21 > ema50
  ) {

    score += 20;

  }

  /* RSI */

  if (
    rsi > 60
  ) {

    score += 20;

  }

  /* VWAP */

  if (
    price > vwap
  ) {

    score += 20;

  }

  /* TREND */

  if (
    ema9 > ema50
  ) {

    score += 20;

  }

  return score;

}

module.exports =
getTrendStrength;