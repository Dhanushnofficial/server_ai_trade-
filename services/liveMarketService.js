async function getIntradayData(
  symbol
) {

  try {

    console.log(
      `FETCHING ${symbol}`
    );

    /* =========================
       BASE PRICE
    ========================= */

    const basePrices = {

      RELIANCE: 1450,
      TCS: 3850,
      INFY: 1620,
      HDFCBANK: 1710,
      ICICIBANK: 1180,
      SBIN: 840,
      AXISBANK: 1220,
      KOTAKBANK: 1810,
      LT: 3620,
      BHARTIARTL: 1480,
      ITC: 435,
      ASIANPAINT: 2880,
      HCLTECH: 1520,
      WIPRO: 545,
      MARUTI: 12600,
      ULTRACEMCO: 11800,
      SUNPHARMA: 1720,
      TITAN: 3680,
      BAJFINANCE: 7420,
      NTPC: 385,

    };

    const base =

      basePrices[symbol] ||
      1000;

    /* =========================
       GENERATE MOCK CANDLES
    ========================= */

    let candles = [];

    let currentPrice =
      base;

    for (
      let i = 0;
      i < 60;
      i++
    ) {

      const open =
        currentPrice;

      const move =

        (
          Math.random() - 0.5
        ) * 15;

      const close =
        open + move;

      const high =
        Math.max(
          open,
          close
        ) + Math.random() * 5;

      const low =
        Math.min(
          open,
          close
        ) - Math.random() * 5;

      candles.push({

        time:
          Date.now() +
          i * 900000,

        open:
          Number(
            open.toFixed(2)
          ),

        high:
          Number(
            high.toFixed(2)
          ),

        low:
          Number(
            low.toFixed(2)
          ),

        close:
          Number(
            close.toFixed(2)
          ),

      });

      currentPrice =
        close;

    }

    return candles;

  }

  catch (error) {

    console.log(
      "LIVE MARKET ERROR"
    );

    console.log(error);

    return [];

  }

}

module.exports =
getIntradayData;