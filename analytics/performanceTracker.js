let performance = {

  totalTrades: 0,

  wins: 0,

  losses: 0,

  totalProfit: 0,

  totalLoss: 0,

  activeTrades: 0,

  completedTrades: [],

};

/* =========================
   UPDATE PERFORMANCE
========================= */

function updatePerformance(
  trade
) {

  performance.totalTrades++;

  if (
    trade.pnl > 0
  ) {

    performance.wins++;

    performance.totalProfit +=
      trade.pnl;

  }

  else {

    performance.losses++;

    performance.totalLoss +=
      Math.abs(
        trade.pnl
      );

  }

  performance.completedTrades.push(
    trade
  );

}

/* =========================
   ACTIVE TRADES
========================= */

function setActiveTrades(
  count
) {

  performance.activeTrades =
    count;

}

/* =========================
   GET ANALYTICS
========================= */

function getPerformance() {

  const winRate =

    performance.totalTrades > 0

      ? (

          (
            performance.wins /
            performance.totalTrades
          ) * 100

        ).toFixed(2)

      : 0;

  const netProfit =

    (
      performance.totalProfit -
      performance.totalLoss
    ).toFixed(2);

  return {

    ...performance,

    winRate,

    netProfit,

  };

}

module.exports = {

  updatePerformance,

  setActiveTrades,

  getPerformance,

};