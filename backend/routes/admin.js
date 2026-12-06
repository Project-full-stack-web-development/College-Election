const router = require('express').Router();
const User = require('../models/User');
const Election = require('../models/Election');
const Ballot = require('../models/Ballot');
const { auth, role } = require('../middleware/auth');
const { wrap, httpError, view, isExpired, endMoment } = require('../utils');

router.use(auth, role('admin')); // everything below is admin only

// POST /api/admin/elections
router.post('/elections', wrap(async (req, res) => {
  const { title, position, academicYear, startDate, endDate, resultsAt, description, candidates } = req.body;
  if (!title || !title.trim() || !Array.isArray(candidates) || candidates.length < 2) {
    throw httpError(400, 'Add a title and at least two candidates');
  }
  if (!endDate) throw httpError(400, 'Choose when voting ends');
  if (!resultsAt) throw httpError(400, 'Choose when to release the results');
  const start = startDate ? new Date(startDate) : null;
  const end = endDate ? new Date(endDate) : null;
  const release = resultsAt ? new Date(resultsAt) : null;
  if (end && end <= new Date()) throw httpError(400, 'The end time must be in the future');
  if (start && end && end <= start) throw httpError(400, 'The end time must be after the start time');
  if (release && end && release < end) throw httpError(400, 'Results cannot be released before voting ends');

  const last = await Election.findOne().sort({ num: -1 });
  const election = await Election.create({
    num: (last ? last.num : 0) + 1,
    title: title.trim(),
    post: position,
    academicYear,
    startDate: start || undefined,
    endDate: end || undefined,
    resultsAt: release || undefined,
    timed: true,
    description,
    candidates: [...candidates.map((name) => ({ name })), { name: 'NOTA' }],
  });
  res.json(view(election, true));
}));

// POST /api/admin/elections/:id/results-time   { resultsAt }
router.post('/elections/:id/results-time', wrap(async (req, res) => {
  const election = await Election.findOne({ num: Number(req.params.id) });
  if (!election) throw httpError(404, 'Election not found');
  if (!req.body.resultsAt) throw httpError(400, 'Choose a date and time');
  const release = new Date(req.body.resultsAt);
  if (Number.isNaN(release.getTime())) throw httpError(400, 'Invalid date');
  const end = endMoment(election);
  if (end && release.getTime() < end) {
    throw httpError(400, 'Results cannot be released before voting ends');
  }
  election.resultsAt = release;
  await election.save();
  res.json(view(election, true));
}));

// DELETE /api/admin/elections/:id  -> removes the election and the records of who voted in it
router.delete('/elections/:id', wrap(async (req, res) => {
  const num = Number(req.params.id);
  const election = await Election.findOne({ num });
  if (!election) throw httpError(404, 'Election not found');
  await Election.deleteOne({ _id: election._id });
  await Ballot.deleteMany({ electionNum: num });
  res.status(204).end();
}));

// POST /api/admin/elections/:id/toggle  -> close or reopen voting
router.post('/elections/:id/toggle', wrap(async (req, res) => {
  const election = await Election.findOne({ num: Number(req.params.id) });
  if (!election) throw httpError(404, 'Election not found');
  if (isExpired(election)) throw httpError(400, 'The end date has passed. Create a new election instead.');
  election.open = !election.open;
  await election.save();
  res.json(view(election, true));
}));

// GET /api/admin/voters   (p = true once the student has set a password)
router.get('/voters', wrap(async (req, res) => {
  const students = await User.find({ role: 'student' }).sort({ createdAt: 1 });
  res.json(students.map((u) => ({
    pk: u._id.toString(), n: u.name, id: u.studentId, f: u.faceEnrolled, p: Boolean(u.passwordHash),
  })));
}));

// POST /api/admin/voters   { name, studentId }
// The admin adds a student to the voters list. The student sets their own password
// the first time they sign in ("First time here?" on the login screen).
router.post('/voters', wrap(async (req, res) => {
  const name = (req.body.name || '').trim();
  const studentId = (req.body.studentId || '').trim();
  if (!name || !studentId) throw httpError(400, 'Enter the student ID and the name');

  const exists = await User.findOne({ studentId }).collation({ locale: 'en', strength: 2 });
  if (exists) throw httpError(409, 'That student ID already exists');

  const u = await User.create({
    studentId, name, role: 'student', faceEnrolled: false,
    email: 'Not set', department: 'Not set', academicYear: 'Not set',
  });
  res.json({ pk: u._id.toString(), n: u.name, id: u.studentId, f: false, p: false });
}));

// DELETE /api/admin/voters/:pk
router.delete('/voters/:pk', wrap(async (req, res) => {
  await User.deleteOne({ _id: req.params.pk, role: 'student' });
  await Ballot.deleteMany({ userId: req.params.pk });
  res.status(204).end();
}));

module.exports = router;
