const {
  db
} = require(
  "../firebase/firebaseAdmin"
);

/* =========================
   AI LEARNING ENGINE
========================= */

async function aiLearningEngine() {

  try {

    console.log(
      "AI LEARNING ENGINE RUNNING..."
    );

    /* =====================
       FETCH TRADE HISTORY
    ===================== */

    const snapshot =
      await db
        .collection(
          "tradeHistory"
        )
        .get();

    /* =====================
       EMPTY CHECK
    ===================== */

    if (snapshot.empty) {

      return {

        success: false,

        reason:
          "NO TRADE HISTORY",

      };

    }

    /* =====================
       FORMAT DATA
    ===================== */

    const trades = [];

    snapshot.forEach(
      (doc) => {

        trades.push({

          id: doc.id,

          ...doc.data(),

        });

      }
    );

    /* =====================
       STRATEGY ANALYSIS
    ===================== */

    const strategyStats = {};

    trades.forEach(
      (trade) => {

        const strategy =
          trade.strategy ||
          "UNKNOWN";

        if (
          !strategyStats[
            strategy
          ]
        ) {

          strategyStats[
            strategy
          ] = {

            total: 0,

            wins: 0,

            losses: 0,

            pnl: 0,

            avgConfidence: 0,

            totalConfidence: 0,

            avgHoldDays: 0,

            totalHoldDays: 0,

            rrTotal: 0,

          };

        }

        strategyStats[
          strategy
        ].total += 1;

        strategyStats[
          strategy
        ].pnl += Number(
          trade.pnl || 0
        );

        strategyStats[
          strategy
        ].totalConfidence +=
          Number(
            trade.confidence || 0
          );

        strategyStats[
          strategy
        ].totalHoldDays +=
          Number(
            trade.holdDays || 0
          );

        strategyStats[
          strategy
        ].rrTotal +=
          Number(
            trade.rr || 0
          );

        if (
          Number(trade.pnl) > 0
        ) {

          strategyStats[
            strategy
          ].wins += 1;

        }

        else {

          strategyStats[
            strategy
          ].losses += 1;

        }

      }
    );

    /* =====================
       FINAL AI ANALYSIS
    ===================== */

    const learningResults =
      [];

    Object.keys(
      strategyStats
    ).forEach(
      (strategy) => {

        const s =
          strategyStats[
            strategy
          ];

        const winRate =

          (
            s.wins /
            s.total
          ) * 100;

        const avgConfidence =

          s.totalConfidence /
          s.total;

        const avgHoldDays =

          s.totalHoldDays /
          s.total;

        const avgRR =

          s.rrTotal /
          s.total;

        /* ===================
           AI SCORE
        =================== */

        let aiScore = 0;

        aiScore +=
          winRate * 0.4;

        aiScore +=
          avgRR * 20;

        aiScore +=
          avgConfidence * 0.2;

        aiScore +=
          s.pnl * 0.01;

        /* ===================
           STRATEGY LEVEL
        =================== */

        let level =
          "WEAK";

        if (
          aiScore >= 80
        ) {

          level =
            "ELITE";

        }

        else if (
          aiScore >= 60
        ) {

          level =
            "STRONG";

        }

        else if (
          aiScore >= 40
        ) {

          level =
            "MEDIUM";

        }

        /* ===================
           RECOMMENDATION
        =================== */

        let recommendation =
          "AVOID";

        if (
          level ===
          "ELITE"
        ) {

          recommendation =
            "PRIORITIZE";

        }

        else if (
          level ===
          "STRONG"
        ) {

          recommendation =
            "FAVOR";

        }

        else if (
          level ===
          "MEDIUM"
        ) {

          recommendation =
            "NEUTRAL";

        }

        learningResults.push({

          strategy,

          totalTrades:
            s.total,

          wins:
            s.wins,

          losses:
            s.losses,

          pnl:
            Number(
              s.pnl.toFixed(2)
            ),

          winRate:
            Number(
              winRate.toFixed(2)
            ),

          avgConfidence:
            Number(
              avgConfidence.toFixed(2)
            ),

          avgHoldDays:
            Number(
              avgHoldDays.toFixed(2)
            ),

          avgRR:
            Number(
              avgRR.toFixed(2)
            ),

          aiScore:
            Number(
              aiScore.toFixed(2)
            ),

          level,

          recommendation,

        });

      }
    );

    /* =====================
       SORT BEST FIRST
    ===================== */

    learningResults.sort(

      (a, b) =>

        b.aiScore -
        a.aiScore

    );

    /* =====================
       BEST STRATEGY
    ===================== */

    const bestStrategy =
      learningResults[0] ||
      null;

    const worstStrategy =
      learningResults[
        learningResults.length - 1
      ] || null;

    /* =====================
       AI CONFIDENCE ENGINE
    ===================== */

    let globalConfidence =
      50;

    if (
      bestStrategy
    ) {

      globalConfidence =

        Math.min(

          95,

          bestStrategy.aiScore

        );

    }

    /* =====================
       RESPONSE
    ===================== */

    return {

      success: true,

      totalStrategies:
        learningResults.length,

      bestStrategy,

      worstStrategy,

      globalConfidence:
        Number(
          globalConfidence.toFixed(2)
        ),

      learningResults,

      generatedAt:
        new Date(),

    };

  }

  catch (error) {

    console.log(
      "AI LEARNING ERROR"
    );

    console.log(error);

    return {

      success: false,

      error:
        error.message,

    };

  }

}

module.exports =
aiLearningEngine;
