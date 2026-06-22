
const express =
require("express");

const router =
express.Router();

const tradeExecutor =
require(
  "../trades/tradeExecutor"
);

/* =========================
   EXECUTE TRADE
========================= */

router.post(

  "/execute-trade",

  async (req, res) => {

    try {

      const result =
        await tradeExecutor(
          req.body
        );

      res.json(
        result
      );

    }

    catch (error) {

      console.log(error);

      res.status(500).json({

        error:
          "TRADE EXECUTION FAILED",

      });

    }

  }

);

module.exports =
router;
