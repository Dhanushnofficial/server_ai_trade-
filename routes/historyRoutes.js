
const express =
require("express");

const router =
express.Router();

const {
  db
} = require(
  "../firebase/firebaseAdmin"
);

/* =========================
   TRADE HISTORY API
========================= */

router.get(

  "/trade-history",

  async (req, res) => {

    try {

      console.log(
        "FETCHING TRADE HISTORY..."
      );

      /* =====================
         GET COLLECTION
      ===================== */

      const snapshot =
        await db
          .collection(
            "tradeHistory"
          )
          .get();

      /* =====================
         EMPTY CHECK
      ===================== */

      if (snapshot.empty) {

        console.log(
          "NO TRADE HISTORY FOUND"
        );

        return res.json([]);

      }

      /* =====================
         FORMAT DATA
      ===================== */

      let history = [];

      snapshot.forEach(
        (doc) => {

          const data =
            doc.data();

          history.push({

            id: doc.id,

            stock:
              data.stock || "",

            signal:
              data.signal || "",

            entry:
              Number(
                data.entry || 0
              ),

            exitPrice:
              Number(
                data.exitPrice || 0
              ),

            target:
              Number(
                data.target || 0
              ),

            stoploss:
              Number(
                data.stoploss || 0
              ),

            pnl:
              Number(
                data.pnl || 0
              ),

            quantity:
              Number(
                data.quantity || 0
              ),

            confidence:
              Number(
                data.confidence || 0
              ),

            quality:
              data.quality || "",

            status:
              data.status || "",

            exitReason:
              data.exitReason || "",

            strategy:
              data.strategy || "",

            holdDays:
              Number(
                data.holdDays || 0
              ),

            createdAt:
              data.createdAt || null,

            closedAt:
              data.closedAt || null,

          });

        }
      );

      /* =====================
         SORT LATEST FIRST
      ===================== */

      history.sort(

        (a, b) => {

          const dateA =
            a.closedAt
              ? new Date(
                  a.closedAt
                    ._seconds
                    ? a.closedAt._seconds * 1000
                    : a.closedAt
                )
              : 0;

          const dateB =
            b.closedAt
              ? new Date(
                  b.closedAt
                    ._seconds
                    ? b.closedAt._seconds * 1000
                    : b.closedAt
                )
              : 0;

          return dateB - dateA;

        }

      );

      /* =====================
         RESPONSE
      ===================== */

      console.log(
        `TOTAL HISTORY: ${history.length}`
      );

      res.json(history);

    }

    catch (error) {

      console.log(
        "TRADE HISTORY ERROR"
      );

      console.log(error);

      res.status(500).json({

        success: false,

        error:
          error.message,

      });

    }

  }

);

module.exports =
router;
