
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

/* =========================
   EXPRESS APP
========================= */

const app = express();

/* =========================
   HTTP SERVER
========================= */

const server = http.createServer(app);

/* =========================
   SOCKET.IO
========================= */

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

/* =========================
   ROUTES
========================= */

const authRoutes = require("./routes/authRoutes");
const stockRoutes = require("./routes/stockRoutes");
const tradeRoutes = require("./routes/tradeRoutes");
const backtestRoutes = require("./routes/backtestRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const portfolioRoutes = require("./routes/portfolioRoutes");
const swingAnalyticsRoutes = require("./routes/swingAnalyticsRoutes");
const signalRoutes = require("./routes/signalRoutes");
const historyRoutes = require("./routes/historyRoutes");
const livePriceRoutes = require("./routes/livePriceRoutes");

/* =========================
   SERVICES
========================= */

const getStockData = require("./services/marketService");
const getIntradayData = require("./services/liveMarketService");

const {
  loginSmartAPI,
} = require("./services/smartApiService");

const generateSignal = require("./strategy/aiStrategy");

const {
  getMarketCache,
} = require("./cache/marketCache");

const fetchMarketData = require("./jobs/fetchMarketData");

const marketLoop = require("./jobs/marketLoop");

const tradeMonitor = require("./trades/tradeMonitor");

const {
  getPerformance,
} = require("./analytics/performanceTracker");

/* =========================
   MIDDLEWARE
========================= */

app.use(cors());

app.use(express.json());

/* =========================
   SOCKET CONNECTION
========================= */

io.on("connection", (socket) => {
  console.log("CLIENT CONNECTED");

  const interval = setInterval(() => {
    try {
      /* LIVE SIGNALS */

      const signals = getMarketCache();

      socket.emit("marketSignals", signals);

      /* ANALYTICS */

      const analytics = getPerformance();

      socket.emit("analytics", analytics);
    } catch (error) {
      console.log("SOCKET ERROR");
      console.log(error);
    }
  }, 30000);

  socket.on("disconnect", () => {
    console.log("CLIENT DISCONNECTED");

    clearInterval(interval);
  });
});

/* =========================
   API ROUTES
========================= */

app.use("/api/auth", authRoutes);

app.use("/api/stocks", stockRoutes);

app.use("/api", tradeRoutes);

app.use("/api/trades", tradeRoutes);

app.use("/api/backtest", backtestRoutes);

app.use("/api", analyticsRoutes);

app.use("/api", portfolioRoutes);

app.use("/api/portfolio", portfolioRoutes);

app.use(
  "/api/swing-analytics",
  swingAnalyticsRoutes
);

app.use("/api", signalRoutes);

app.use("/api", historyRoutes);

app.use("/api", livePriceRoutes);

/* =========================
   ROOT API
========================= */

app.get("/", (req, res) => {
  res.send("AI Trading Backend Running");
});

/* =========================
   TEST STOCK API
========================= */

app.get("/test-stock", async (req, res) => {
  try {
    const data = await getStockData("RELIANCE");

    res.json(data);
  } catch (error) {
    console.log(error);

    res.status(500).json({
      error: error.message,
    });
  }
});

/* =========================
   LIVE CHART API
========================= */

app.get("/api/chart/:symbol", async (req, res) => {
  try {
    const symbol = req.params.symbol;

    const data = await getIntradayData(symbol);

    res.json(data);
  } catch (error) {
    console.log(error);

    res.status(500).json({
      error: "Chart API Error",
    });
  }
});

/* =========================
   STRATEGY API
========================= */

app.get("/api/strategy/:symbol", async (req, res) => {
  try {
    const symbol = req.params.symbol;

    const candles = await getIntradayData(symbol);

    const signal = generateSignal(candles);

    res.json({
      candles,
      signal,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      error: error.message,
    });
  }
});

/* =========================
   SMART API LOGIN
========================= */

(async () => {
  try {
    await loginSmartAPI();

    console.log("SMART API CONNECTED");
  } catch (error) {
    console.log("SMART API LOGIN ERROR");
    console.log(error);
  }
})();

/* =========================
   INITIAL MARKET FETCH
========================= */

(async () => {
  try {
    console.log("FETCHING INITIAL MARKET DATA...");

    await fetchMarketData();
  } catch (error) {
    console.log("INITIAL FETCH ERROR");
    console.log(error);
  }
})();

/* =========================
   LIVE MARKET LOOP
========================= */

if (!global.marketFetcherStarted) {
  global.marketFetcherStarted = true;

  setInterval(async () => {
    try {
      console.log(
        "================================="
      );

      console.log("FETCHING LIVE MARKET...");

      console.log(
        "================================="
      );

      await fetchMarketData();
    } catch (error) {
      console.log("LIVE MARKET ERROR");
      console.log(error);
    }
  }, 300000);
}

/* =========================
   TRADE MONITOR LOOP
========================= */

if (!global.tradeMonitorStarted) {
  global.tradeMonitorStarted = true;

  setInterval(async () => {
    try {
      console.log("MONITORING TRADES...");

      await tradeMonitor();
    } catch (error) {
      console.log("TRADE MONITOR ERROR");
      console.log(error);
    }
  }, 30000);
}

/* =========================
   AI MARKET LOOP
========================= */

if (!global.aiLoopStarted) {
  global.aiLoopStarted = true;

  /* INITIAL RUN */

  (async () => {
    try {
      console.log(
        "================================="
      );

      console.log("AI MARKET LOOP STARTED");

      console.log(
        "================================="
      );

      await marketLoop();

    } catch (error) {
      console.log("AI LOOP ERROR");
      console.log(error);
    }
  })();

  /* LOOP */

  setInterval(async () => {
    try {
      console.log(
        "================================="
      );

      console.log("AI MARKET LOOP STARTED");

      console.log(
        "================================="
      );

      await marketLoop();

      console.log(
        "================================="
      );

      console.log("AI LOOP COMPLETED");

      console.log(
        "================================="
      );
    } catch (error) {
      console.log("MARKET LOOP ERROR");
      console.log(error);
    }
  }, 900000);
}

/* =========================
   SERVER
========================= */

server.listen(
  process.env.PORT || 5001,

  () => {
    console.log(
      `SERVER RUNNING ON ${process.env.PORT}`
    );
  }
);
