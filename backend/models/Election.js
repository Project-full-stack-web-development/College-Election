const mongoose = require('mongoose');

const candidateSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  subtitleOrParty: {
    type: String,
    default: '',
  },
  votesCount: {
    type: Number,
    default: 0,
    min: 0,
  },
});

const electionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    position: {
      type: String,
      required: true,
    },
    departmentOrTerm: {
      type: String,
      required: true,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    description: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['open', 'closed'],
      default: 'open',
    },
    allowNota: {
      type: Boolean,
      default: true,
    },
    notaVotesCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    candidates: [candidateSchema],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Election', electionSchema);
