
const scanMarket =
require(
  "../scanner/marketScanner"
);

const tradeExecutor =
require(
  "../trades/tradeExecutor"
);

const tradeMonitor =
require(
  "../trades/tradeMonitor"
);

const performanceEngine =
require(
  "../analytics/performanceEngine"
);

const aiLearningEngine =
require(
  "../analytics/aiLearningEngine"
);

/* =========================
   ACTIVE SIGNAL MEMORY
========================= */

const activeTrades =
new Map();

/* =========================
   COOLDOWN
========================= */

const cooldownStocks =
new Map();

/* =========================
   SETTINGS
========================= */

const MIN_CONFIDENCE = 80;

const UPDATE_INTERVAL =
15 * 60 * 1000;

/* =========================
   CHECK COOLDOWN
========================= */

function isCooldown(stock) {

  if (
    !cooldownStocks.has(stock)
  ) {

    return false;

  }

  const cooldownTime =
    cooldownStocks.get(stock);

  const now =
    Date.now();

  return now < cooldownTime;

}

/* =========================
   ADD COOLDOWN
========================= */

function addCooldown(stock) {

  cooldownStocks.set(

    stock,

    Date.now() +
      UPDATE_INTERVAL

  );

}

/* =========================
   MARKET LOOP
========================= */

async function marketLoop() {

  try {

    console.log(
      "================================="
    );

    console.log(
      "STRONG AI MARKET LOOP STARTED"
    );

    console.log(
      "================================="
    );

    /* =====================
       SCAN MARKET
    ===================== */

    const signals =
      await scanMarket();

    console.log(
      `RAW SIGNALS: ${signals.length}`
    );

    /* =====================
       NO SIGNALS
    ===================== */

    if (
      !signals ||
      signals.length === 0
    ) {

      console.log(
        "NO STRONG SIGNALS FOUND"
      );

      return;

    }

    /* =====================
       STRONG FILTER
    ===================== */

    const strongSignals =

      signals.filter(

        (signal) => {

          /* HIGH CONFIDENCE */

          if (

            Number(
              signal.confidence
            ) < MIN_CONFIDENCE

          ) {

            return false;

          }

          /* HIGH QUALITY */

          if (

            signal.quality !==
            "HIGH"

          ) {

            return false;

          }

          /* VALID RR */

          if (

            Number(signal.rr) < 2

          ) {

            return false;

          }

          /* VALID SIGNAL */

          if (

            signal.signal ===
            "WAIT"

          ) {

            return false;

          }

          return true;

        }

      );

    console.log(
      `STRONG SIGNALS: ${strongSignals.length}`
    );

    /* =====================
       PROCESS SIGNALS
    ===================== */

    for (const signal of strongSignals) {

      try {

        const stock =
          signal.stock;

        console.log(
          `CHECKING ${stock}`
        );

        /* =====================
           ACTIVE TRADE
        ===================== */

        if (
          activeTrades.has(stock)
        ) {

          console.log(
            `${stock} => ACTIVE TRADE EXISTS`
          );

          continue;

        }

        /* =====================
           COOLDOWN
        ===================== */

        if (
          isCooldown(stock)
        ) {

          console.log(
            `${stock} => COOLDOWN ACTIVE`
          );

          continue;

        }

        /* =====================
           CONFIRM ENTRY
        ===================== */

        const confirmed =

          Number(
            signal.confidence
          ) >= 85 &&

          Number(
            signal.score || 0
          ) >= 100;

        if (!confirmed) {

          console.log(
            `${stock} => ENTRY NOT CONFIRMED`
          );

          continue;

        }

        console.log(
          `${stock} => STRONG ${signal.signal}`
        );

        console.log({

          stock:
            signal.stock,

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

        });

        /* =====================
           EXECUTE TRADE
        ===================== */

        const result =
          await tradeExecutor(
            signal
          );

        console.log(
          `${stock} => EXECUTED`
        );

        console.log(result);

        /* =====================
           STORE ACTIVE
        ===================== */

        activeTrades.set(

          stock,

          {

            ...signal,

            executedAt:
              new Date(),

            status:
              "ACTIVE",

          }

        );

        /* =====================
           ADD COOLDOWN
        ===================== */

        addCooldown(stock);

      }

      catch (error) {

        console.log(
          "TRADE EXECUTION ERROR"
        );

        console.log(
          error.message
        );

      }

    }

    /* =====================
       MONITOR TRADES
    ===================== */

    console.log(
      "MONITORING ACTIVE TRADES..."
    );

    await tradeMonitor();

    /* =====================
       PERFORMANCE ENGINE
    ===================== */

    console.log(
      "CALCULATING PERFORMANCE..."
    );

    await performanceEngine();

    /* =====================
       AI LEARNING
    ===================== */

    console.log(
      "AI LEARNING ENGINE..."
    );

    await aiLearningEngine();

    console.log(
      "================================="
    );

    console.log(
      "STRONG AI LOOP COMPLETED"
    );

    console.log(
      "================================="
    );

  }

  catch (error) {

    console.log(
      "MARKET LOOP ERROR"
    );

    console.log(
      error.message
    );

  }

}

/* =========================
   EXPORT
========================= */

module.exports =
marketLoop;