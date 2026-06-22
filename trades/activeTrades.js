
const {
  db
} = require(
  "../firebase/firebaseAdmin"
);

/* =========================
   ACTIVE TRADES
========================= */

async function getActiveTrades() {

  try {

    const snapshot =
      await db
        .collection(
          "activeTrades"
        )
        .where(
          "status",
          "==",
          "OPEN"
        )
        .get();

    const trades = [];

    snapshot.forEach(
      (doc) => {

        trades.push({

          id: doc.id,

          ...doc.data(),

        });

      }
    );

    return trades;

  }

  catch (error) {

    console.log(
      "ACTIVE TRADES ERROR"
    );

    console.log(error);

    return [];

  }

}

module.exports =
getActiveTrades;
