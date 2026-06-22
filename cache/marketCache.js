let marketCache = [];

function setMarketCache(
  data
) {

  marketCache =
    data;

}

function getMarketCache() {

  return marketCache;

}

module.exports = {

  setMarketCache,

  getMarketCache,

};