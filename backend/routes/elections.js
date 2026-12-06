const router = require('express').Router();
const crypto = require('crypto');
const Election = require('../models/Election');
const Ballot = require('../models/Ballot');
const { auth, role } = require('../middleware/auth');
const { wrap, httpError, view, electionState } = require('../utils');

const FACE_WINDOW_MS = 5 * 60 * 1000;

// GET /api/elections  -> all elections with live vote counts
router.get('/elections', auth, wrap(async (req, res) => {
  const list = await Election.find().sort({ num: -1 });
  const isAdmin = req.user.role === 'admin';
  res.json(list.map((e) => view(e, isAdmin)));
}));

// GET /api/me/voted  -> numbers of elections this user has already voted in
router.get('/me/voted', auth, wrap(async (req, res) => {
  const ballots = await Ballot.find({ userId: req.user._id });
  res.json(ballots.map((b) => b.electionNum));
}));

// POST /api/elections/:id/vote   { candidateId }
router.post('/elections/:id/vote', auth, role('student'), wrap(async (req, res) => {
  const election = await Election.findOne({ num: Number(req.params.id) });
  if (!election) throw httpError(404, 'Election not found');
  const state = electionState(election); // checks the admin switch AND the start/end dates
  if (state === 'upcoming') throw httpError(400, 'Voting has not started yet');
  if (state !== 'open') throw httpError(400, 'Voting is closed');

  const user = req.user;
  if (!user.faceVerifiedAt || Date.now() - user.faceVerifiedAt.getTime() > FACE_WINDOW_MS) {
    throw httpError(403, 'Face verification required');
  }

  const candidate = election.candidates.id(req.body.candidateId);
  if (!candidate) throw httpError(400, 'Invalid candidate');

  // The unique index on Ballot blocks a second vote.
  try {
    await Ballot.create({ userId: user._id, electionNum: election.num });
  } catch (err) {
    if (err.code === 11000) throw httpError(409, 'You have already voted');
    throw err;
  }

  await Election.updateOne(
    { _id: election._id, 'candidates._id': candidate._id },
    { $inc: { 'candidates.$.votes': 1 } }
  );

  user.faceVerifiedAt = null; // a new face check is needed for the next election
  await user.save();

  res.json({ receipt: 'CV-' + crypto.randomBytes(3).toString('hex').toUpperCase() });
}));

module.exports = router;
