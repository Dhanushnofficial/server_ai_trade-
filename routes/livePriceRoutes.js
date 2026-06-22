 id="xp4n2k"
const express =
require("express");

const router =
express.Router();

/* =========================
   YAHOO FINANCE
========================= */

const YahooFinance =
require("yahoo-finance2")
  .default;

const yahooFinance =
new YahooFinance();

/* =========================
   LIVE PRICE ROUTE
========================= */

router.get(

  "/live-price/:symbol",

  async (req, res) => {

    try {

      const symbol =
        req.params.symbol
          .toUpperCase();

      console.log(
        `FETCHING ${symbol}`
      );

      /* =====================
         NSE SYMBOL
      ===================== */

      const ticker =
        `${symbol}.NS`;

      /* =====================
         FETCH QUOTE
      ===================== */

      const quote =
        await yahooFinance.quote(
          ticker
        );

      /* =====================
         VALIDATE
      ===================== */

      if (
        !quote ||
        !quote.regularMarketPrice
      ) {

        return res
          .status(404)
          .json({

            error:
              "PRICE NOT FOUND",

          });

      }

      /* =====================
         RESPONSE
      ===================== */

      res.json({

        stock: symbol,

        price:
          Number(
            quote.regularMarketPrice
          ),

        change:
          Number(
            quote.regularMarketChange
          ),

        percent:
          Number(
            quote.regularMarketChangePercent
          ),

        high:
          Number(
            quote.regularMarketDayHigh
          ),

        low:
          Number(
            quote.regularMarketDayLow
          ),

        open:
          Number(
            quote.regularMarketOpen
          ),

      });

    }

    catch (error) {

      console.log(
        "LIVE PRICE ERROR"
      );

      console.log(error);

      res.status(500).json({

        error:
          "LIVE PRICE ERROR",

        message:
          error.message,

      });

    }

  }

);

module.exports =
router;
