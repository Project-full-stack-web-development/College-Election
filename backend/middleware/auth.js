const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { wrap, httpError } = require('../utils');

const secret = () => process.env.JWT_SECRET || 'dev-secret-change-me';

const sign = (user) => jwt.sign({ id: user._id, role: user.role }, secret(), { expiresIn: '8h' });

// Reads "Authorization: Bearer <token>" and puts the user on req.user.
const auth = wrap(async (req, res, next) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) throw httpError(401, 'Please sign in');
  let payload;
  try {
    payload = jwt.verify(header.slice(7), secret());
  } catch {
    throw httpError(401, 'Session expired, sign in again');
  }
  const user = await User.findById(payload.id);
  if (!user) throw httpError(401, 'Account not found');
  req.user = user;
  next();
});

// Allows only one role through, e.g. role('admin').
const role = (r) => (req, res, next) =>
  req.user.role === r ? next() : next(httpError(403, r === 'admin' ? 'Admins only' : 'Students only'));

module.exports = { auth, role, sign };
