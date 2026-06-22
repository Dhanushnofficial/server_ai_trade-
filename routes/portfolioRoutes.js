
const express =
require("express");

const router =
express.Router();

const getActiveTrades =
require(
  "../trades/activeTrades"
);

/* =========================
   GET ACTIVE TRADES
========================= */

router.get(

  "/active-trades",

  async (req, res) => {

    try {

      const trades =
        await getActiveTrades();

      res.json(trades);

    }

    catch (error) {

      console.log(error);

      res.status(500).json([]);

    }

  }

);

module.exports =
router;
