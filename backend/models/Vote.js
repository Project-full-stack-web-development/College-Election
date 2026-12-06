const mongoose = require('mongoose');

const voteSchema = new mongoose.Schema(
  {
    electionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Election',
      required: true,
    },
    voterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    choiceType: {
      type: String,
      enum: ['candidate', 'NOTA'],
      required: true,
    },
    candidateId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
  },
  { timestamps: true }
);

voteSchema.index(
  { electionId: 1, voterId: 1 },
  { unique: true }
);

module.exports = mongoose.model('Vote', voteSchema);
