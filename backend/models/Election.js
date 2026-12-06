const { Schema, model } = require('mongoose');

const candidateSchema = new Schema({
  name: { type: String, required: true },
  votes: { type: Number, default: 0 },
});

module.exports = model('Election', new Schema({
  num: { type: Number, unique: true },   // simple number used by the front end
  title: { type: String, required: true },
  post: String,                          // the position, e.g. "President"
  academicYear: String,
  startDate: Date,
  endDate: Date,
  timed: Boolean,                        // true = start/end are exact times (new elections)
  resultsAt: Date,                       // when students may see the results (optional)
  endDay: String,                        // the end day the admin picked, e.g. "2026-12-06"
  description: String,
  open: { type: Boolean, default: true },
  candidates: [candidateSchema],
}, { timestamps: true }));
