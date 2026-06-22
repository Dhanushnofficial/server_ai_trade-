const mongoose = require("mongoose");

const signalSchema = new mongoose.Schema({
  stock: String,
  signal: String,
  entry: Number,
  stoploss: Number,
  target: Number,
  confidence: Number,
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Signal", signalSchema);