const express =
require("express");

const router =
express.Router();

const {
  getMarketCache
} = require(
  "../cache/marketCache"
);

/* =========================
   GET LIVE SIGNALS
========================= */

router.get(
  "/signals",

  async (req, res) => {

    try {

      const signals =
        getMarketCache();

      res.json(
        signals || []
      );

    }

    catch (error) {

      console.log(
        "SIGNAL ROUTE ERROR"
      );

      console.log(error);

      res.status(500).json({

        error:
          "Failed to fetch signals",

      });

    }

  }
);

module.exports =
router;