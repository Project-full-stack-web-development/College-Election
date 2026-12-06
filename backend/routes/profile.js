const router = require('express').Router();
const User = require('../models/User');
const Ballot = require('../models/Ballot');
const FaceAttempt = require('../models/FaceAttempt');
const { auth } = require('../middleware/auth');
const { wrap } = require('../utils');

// GET /api/me  -> the signed-in user's details
router.get('/me', auth, wrap(async (req, res) => {
  const u = req.user;
  res.json({
    name: u.name, studentId: u.studentId, role: u.role, email: u.email || '',
    department: u.department || '', academicYear: u.academicYear || '', faceEnrolled: u.faceEnrolled,
  });
}));

// GET /api/stats  -> numbers for the dashboards
router.get('/stats', auth, wrap(async (req, res) => {
  const voters = await User.countDocuments({ role: 'student' });
  const whoVoted = (await Ballot.distinct('userId')).length;
  res.json({
    voters,
    turnout: voters ? Math.round((whoVoted / voters) * 100) : 0,
    faceOk: await FaceAttempt.countDocuments({ success: true }),
    faceRejected: await FaceAttempt.countDocuments({ success: false }),
  });
}));

module.exports = router;
