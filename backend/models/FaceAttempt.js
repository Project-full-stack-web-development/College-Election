const { Schema, model } = require('mongoose');

// One row for every face check (used for the admin dashboard numbers).
module.exports = model('FaceAttempt', new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  success: { type: Boolean, required: true },
}, { timestamps: true }));
