const mongoose = require("mongoose");

// Tiny atomic counters (e.g. the running BXC-001, BXC-002… ticket number)
const counterSchema = new mongoose.Schema({
  _id: { type: String },
  seq: { type: Number, default: 0 },
});

module.exports = mongoose.models.Counter || mongoose.model("Counter", counterSchema);
