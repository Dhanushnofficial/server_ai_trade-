let cachedSignals = [];

let lastUpdated = null;

module.exports = {

  getSignals: () =>
    cachedSignals,

  setSignals: (signals) => {

    cachedSignals = signals;

    lastUpdated =
      new Date();

  },

  getLastUpdated: () =>
    lastUpdated,

};