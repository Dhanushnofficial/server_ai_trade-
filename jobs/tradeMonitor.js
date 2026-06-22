const tradeTracker =
require("../services/tradeTracker");

setInterval(async () => {

  await tradeTracker();

}, 30000);