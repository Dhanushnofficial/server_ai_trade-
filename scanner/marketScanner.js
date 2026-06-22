
const getIntradayData =
require(
  "../services/liveMarketService"
);

const sendTelegramMessage =
require(
  "../services/telegramService"
);

const generateSignal =
require(
  "../strategy/aiStrategy"
);

const signalCache =
require(
  "../cache/signalCache"
);

/* =========================
   ACTIVE SIGNAL MEMORY
========================= */

const activeSignals = {};

/* =========================
   STOCK LIST
========================= */

const stocks = [

  "RELIANCE",
  "TCS",
  "INFY",
  "HDFCBANK",
  "ICICIBANK",
  "SBIN",
  "AXISBANK",
  "KOTAKBANK",
  "LT",
  "BHARTIARTL",
  "ITC",
  "ASIANPAINT",
  "HCLTECH",
  "WIPRO",
  "MARUTI",
  "ULTRACEMCO",
  "SUNPHARMA",
  "TITAN",
  "BAJFINANCE",
  "NTPC",

];

/* =========================
   MARKET SCANNER
========================= */

async function scanMarket() {

  try {

    /* =====================
       INDIAN TIME
    ===================== */

    const now = new Date();

    const indianTime = new Date(

      now.toLocaleString(
        "en-US",
        {
          timeZone:
            "Asia/Kolkata",
        }
      )

    );

    const hour =
      indianTime.getHours();

    const minute =
      indianTime.getMinutes();

    /* =====================
       MARKET HOURS
    ===================== */

    const marketOpen =

      (

        hour > 9 ||

        (
          hour === 9 &&
          minute >= 15
        )

      ) &&

      (

        hour < 15 ||

        (
          hour === 15 &&
          minute <= 30
        )

      );

    /* =====================
       TEST MODE
    ===================== */

    const testMode =

      process.env.TEST_MODE ===
      "true";

    console.log(
      "================================="
    );

    console.log({

      testMode,

      marketOpen,

      indianTime:
        indianTime.toLocaleString(),

    });

    console.log(
      "================================="
    );

    /* =====================
       MARKET CLOSED
    ===================== */

    if (!testMode && !marketOpen) {

      console.log(
        "MARKET CLOSED"
      );

      return (
        signalCache.getSignals() ||
        []
      );

    }

    console.log(
      "SCANNING STRONG SWING MARKET..."
    );

    let results = [];

    /* =====================
       LOOP STOCKS
    ===================== */

    for (const stock of stocks) {

      try {

        console.log(
          `FETCHING ${stock}`
        );

        /* =====================
           FETCH MARKET DATA
        ===================== */

        const candles =
          await getIntradayData(
            stock
          );

        /* =====================
           VALIDATE DATA
        ===================== */

        if (

          !candles ||

          !Array.isArray(
            candles
          ) ||

          candles.length < 50

        ) {

          console.log(
            `${stock} => NO DATA`
          );

          continue;

        }

        /* =====================
           CONFIRMED CANDLE
        ===================== */

        const confirmedCandle =

          candles[
            candles.length - 2
          ];

        const currentPrice =
          Number(
            confirmedCandle.close
          );

        console.log(
          `${stock} => PRICE ${currentPrice}`
        );

        /* =====================
           GENERATE SIGNAL
        ===================== */

        const signal =
          generateSignal(
            candles
          );

        if (!signal) {

          console.log(
            `${stock} => SIGNAL FAILED`
          );

          continue;

        }

        console.log({

          stock,

          signal:
            signal.signal,

          confidence:
            signal.confidence,

          rr:
            signal.rr,

          quality:
            signal.quality,

        });

        /* =====================
           WAIT SIGNAL
        ===================== */

        if (
          signal.signal ===
          "WAIT"
        ) {

          console.log(
            `${stock} => WAIT`
          );

          continue;

        }

        /* =====================
           CONFIDENCE FILTER
        ===================== */

        if (

          Number(
            signal.confidence
          ) < 75

        ) {

          console.log(
            `${stock} => LOW CONFIDENCE`
          );

          continue;

        }

        /* =====================
           RR FILTER
        ===================== */

        if (

          Number(signal.rr) < 2

        ) {

          console.log(
            `${stock} => LOW RR`
          );

          continue;

        }

        /* =====================
           PROFIT FILTER
        ===================== */

        const expectedProfit =

          Math.abs(

            Number(
              signal.target
            ) -

            Number(
              signal.entry
            )

          );

        if (
          expectedProfit < 80
        ) {

          console.log(
            `${stock} => LOW PROFIT`
          );

          continue;

        }

        /* =====================
           ACTIVE SIGNAL LOCK
        ===================== */

        if (

          activeSignals[stock] &&

          activeSignals[stock]
            .status ===
          "ACTIVE"

        ) {

          console.log(
            `${stock} => SIGNAL LOCKED`
          );

          results.push(
            activeSignals[stock]
          );

          continue;

        }

        console.log(
          `${stock} => STRONG ${signal.signal}`
        );

        /* =====================
           SAVE SIGNAL
        ===================== */

        activeSignals[stock] = {

          stock,

          signal:
            signal.signal,

          confidence:
            signal.confidence,

          entry:
            signal.entry,

          target:
            signal.target,

          stoploss:
            signal.stoploss,

          rr:
            signal.rr,

          score:
            signal.score,

          quality:
            signal.quality,

          currentPrice,

          trend:
            signal.trend,

          strategy:
            "STRONG SWING",

          holdDays:
            "3-10 DAYS",

          generatedAt:
            new Date(),

          status:
            "ACTIVE",

        };

        /* =====================
           SAVE RESULT
        ===================== */

        results.push(
          activeSignals[stock]
        );

        /* =====================
           TELEGRAM ALERT
        ===================== */

        await sendTelegramMessage(

`🚀 STRONG SWING SIGNAL

📊 STOCK: ${stock}

📈 SIGNAL: ${signal.signal}

💰 ENTRY: ₹${signal.entry}

🎯 TARGET: ₹${signal.target}

🛑 STOPLOSS: ₹${signal.stoploss}

📊 RR: ${signal.rr}

🔥 CONFIDENCE: ${signal.confidence}%

⏳ HOLD: 3-10 DAYS

✅ STATUS: ENTER TRADE`

        );

      }

      catch (error) {

        console.log(
          `ERROR ${stock}`
        );

        console.log(
          error.message
        );

      }

    }

    /* =====================
       SORT RESULTS
    ===================== */

    results.sort(

      (a, b) =>

        Number(
          b.confidence || 0
        ) -

        Number(
          a.confidence || 0
        )

    );

    /* =====================
       FINAL OUTPUT
    ===================== */

    console.log(
      "================================="
    );

    console.log(
      "FINAL STRONG SIGNALS"
    );

    console.log(
      "================================="
    );

    if (results.length === 0) {

      console.log(
        "NO STRONG SIGNALS FOUND"
      );

    }

    else {

      console.table(

        results.map(
          (item) => ({

            STOCK:
              item.stock,

            SIGNAL:
              item.signal,

            CONFIDENCE:
              item.confidence,

            RR:
              item.rr,

            ENTRY:
              item.entry,

            TARGET:
              item.target,

          })

        )

      );

    }

    console.log(
      `TOTAL SIGNALS: ${results.length}`
    );

    /* =====================
       CACHE SIGNALS
    ===================== */

    signalCache.setSignals(
      results
    );

    return results;

  }

  catch (error) {

    console.log(
      "MARKET SCANNER ERROR"
    );

    console.log(error);

    return [];

  }

}

/* =========================
   EXPORT
========================= */

module.exports =
scanMarket;
