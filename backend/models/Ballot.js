const { Schema, model } = require('mongoose');

// Records THAT a student voted in an election (not their choice), so votes stay anonymous.
// The unique index makes double voting impossible, even with simultaneous requests.
const ballotSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  electionNum: { type: Number, required: true },
});
ballotSchema.index({ userId: 1, electionNum: 1 }, { unique: true });

module.exports = model('Ballot', ballotSchema);
