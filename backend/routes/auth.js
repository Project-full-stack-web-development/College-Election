const router = require('express').Router();
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { sign } = require('../middleware/auth');
const { wrap, httpError } = require('../utils');

// Find a user by ID. Capital letters do not matter (s1001 finds S1001).
const findById = (id) =>
  User.findOne({ studentId: String(id || '').trim() }).collation({ locale: 'en', strength: 2 });

// POST /api/auth/login   { id, password, role }
router.post('/login', wrap(async (req, res) => {
  const { id = '', password = '', role } = req.body;
  const user = await findById(id);

  if (user && user.role === role && !user.passwordHash) {
    throw httpError(401, 'You have not set a password yet. Tap "First time here?" to create one.');
  }
  if (!user || user.role !== role || !(await bcrypt.compare(String(password), user.passwordHash))) {
    throw httpError(401, 'Wrong ID or password');
  }
  res.json({ token: sign(user), role: user.role, name: user.name });
}));

// POST /api/auth/register   { id, name, password }
// A student the admin added to the voters list sets their own password here.
// They must give their student ID and the name the admin entered.
router.post('/register', wrap(async (req, res) => {
  const { id, name, password } = req.body;
  if (!id || !name || !password) throw httpError(400, 'Fill in all the fields');
  if (String(password).length < 6) throw httpError(400, 'Password must be at least 6 characters');

  const user = await findById(id);
  if (!user || user.role !== 'student') {
    throw httpError(404, 'This student ID is not on the voters list. Ask your admin to add you.');
  }
  if (user.passwordHash) throw httpError(409, 'This account already has a password. Please sign in.');
  if (user.name.trim().toLowerCase() !== String(name).trim().toLowerCase()) {
    throw httpError(400, 'The name does not match the one your admin entered.');
  }

  user.passwordHash = await bcrypt.hash(String(password), 10);
  await user.save();
  res.json({ token: sign(user), role: user.role, name: user.name });
}));

module.exports = router;
