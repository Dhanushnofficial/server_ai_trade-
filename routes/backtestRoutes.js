const express =
require("express");

const router =
express.Router();

const getIntradayData =
require(
  "../services/liveMarketService"
);

const backtestStrategy =
require(
  "../backtest/backtestEngine"
);

router.get(
  "/:symbol",

  async (req, res) => {

    try {

      const symbol =
        req.params.symbol;

      console.log(
        "BACKTEST:",
        symbol
      );

      const candles =
        await getIntradayData(
          symbol
        );

      const result =
        await backtestStrategy(
          candles
        );

      res.json(result);

    }

    catch (error) {

      console.log(error);

      res.status(500).json({

        error:
          error.message,

      });

    }

  }
);

module.exports =
router;