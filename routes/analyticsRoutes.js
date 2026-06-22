const express = require("express");

const router = express.Router();

const swingAnalytics = require(
  "../analytics/swingAnalytics"
);

router.get(
  "/swing-analytics",
  swingAnalytics
);

module.exports = router;