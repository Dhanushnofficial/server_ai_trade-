const express =
require("express");

const router =
express.Router();

const getSwingAnalytics =
require(
  "../analytics/swingAnalytics"
);

/* =========================
   SWING ANALYTICS API
========================= */

router.get(

  "/",

  (req, res) => {

    try {

      const analytics =
        getSwingAnalytics();

      res.json(
        analytics
      );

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