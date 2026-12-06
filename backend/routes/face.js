const router = require('express').Router();
const { auth, role } = require('../middleware/auth');
const { verify } = require('../services/faceService');
const FaceAttempt = require('../models/FaceAttempt');
const { wrap } = require('../utils');

// POST /api/face/verify   { descriptor }  -> { match, registered?, message? }
router.post('/verify', auth, role('student'), wrap(async (req, res) => {
  const result = await verify(req.user, req.body.descriptor);
  await FaceAttempt.create({ userId: req.user._id, success: result.match });
  if (result.match) {
    req.user.faceVerifiedAt = new Date(); // unlocks voting for 5 minutes
    await req.user.save();
  }
  res.json(result);
}));

module.exports = router;
