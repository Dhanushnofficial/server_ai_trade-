/* =========================
   POSITION SIZE
========================= */

function calculatePositionSize({

  capital,

  riskPercent,

  entry,

  stoploss,

}) {

  try {

    /* =====================
       MAX RISK
    ===================== */

    const maxRisk =

      capital *
      (riskPercent / 100);

    /* =====================
       RISK PER SHARE
    ===================== */

    const riskPerShare =

      Math.abs(
        entry - stoploss
      );

    if (
      riskPerShare <= 0
    ) {

      return 1;

    }

    /* =====================
       RAW QUANTITY
    ===================== */

    let quantity = Math.floor(

      maxRisk /
      riskPerShare

    );

    /* =====================
       CAPITAL LIMIT
    ===================== */

    const maxAffordable =

      Math.floor(
        capital / entry
      );

    /* =====================
       FINAL QUANTITY
    ===================== */

    quantity = Math.min(

      quantity,

      maxAffordable

    );

    /* =====================
       SAFETY LIMIT
    ===================== */

    quantity = Math.min(
      quantity,
      10
    );

    return Math.max(
      quantity,
      1
    );

  }

  catch (error) {

    console.log(
      "POSITION SIZE ERROR"
    );

    console.log(error);

    return 1;

  }

}

/* =========================
   PARTIAL TARGETS
========================= */

function calculatePartialLevels({

  entry,

  target,

}) {

  try {

    const move =

      Math.abs(
        target - entry
      );

    return {

      partial1:

        entry +

        move * 0.5,

      partial2:

        entry +

        move * 0.8,

    };

  }

  catch (error) {

    return {

      partial1: 0,

      partial2: 0,

    };

  }

}

/* =========================
   TRAILING STOPLOSS
========================= */

function calculateTrailingSL({

  signal,

  currentPrice,

  atr,

}) {

  try {

    if (
      signal === "BUY"
    ) {

      return (

        currentPrice -
        atr * 0.2

      );

    }

    if (
      signal === "SELL"
    ) {

      return (

        currentPrice +
        atr * 0.2

      );

    }

    return 0;

  }

  catch (error) {

    return 0;

  }

}

module.exports = {

  calculatePositionSize,

  calculatePartialLevels,

  calculateTrailingSL,

};