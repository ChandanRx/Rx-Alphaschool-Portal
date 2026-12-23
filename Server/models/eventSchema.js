const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  date: { type: Date, required: true },
  registrationDeadline: { type: Date },
  time: { type: String, required: true },
  venue: { type: String, required: true },
  eligibility: { type: String, default: "All Students" },
  sport: { type: mongoose.Schema.Types.ObjectId, ref: "Sport", required: true },
});

module.exports = mongoose.model("Event", eventSchema);
