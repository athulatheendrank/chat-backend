const mongoose = require("mongoose");

const MessageSchema = new mongoose.Schema({
  room: String,
  text: String,
  time: String,
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 86400 // ⏱️ 24 hours (in seconds)
  }
});

module.exports = mongoose.model("Message", MessageSchema);