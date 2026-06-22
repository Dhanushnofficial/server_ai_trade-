const express = require(
  "express"
);

const router =
  express.Router();

const scanMarket =
  require(
    "../scanner/marketScanner"
  );

/* =========================
   GET LIVE SIGNALS
========================= */

router.get(
  "/signals",

  async (req, res) => {

    try {

      const signals =
        await scanMarket();

      res.json(signals);

    }

    catch (error) {

      console.log(error);

      res
        .status(500)
        .json({

          error:
            "FAILED TO FETCH SIGNALS",

        });

    }

  }

);

module.exports =
  router;