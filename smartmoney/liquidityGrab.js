function detectLiquidityGrab(
  candles
) {

  const last =
    candles[
      candles.length - 1
    ];

  const previous =
    candles[
      candles.length - 2
    ];

  /* =====================
     BUY SIDE LIQUIDITY
  ===================== */

  const sweepHigh =

    last.high >
      previous.high &&

    last.close <
      previous.high;

  /* =====================
     SELL SIDE LIQUIDITY
  ===================== */

  const sweepLow =

    last.low <
      previous.low &&

    last.close >
      previous.low;

  return {

    buyLiquiditySweep:
      sweepHigh,

    sellLiquiditySweep:
      sweepLow,

  };

}

module.exports =
detectLiquidityGrab;