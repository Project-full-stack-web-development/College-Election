const { Schema, model } = require('mongoose');

// A student or an admin.
module.exports = model('User', new Schema({
  studentId: { type: String, unique: true, required: true },
  name: { type: String, required: true },
  email: String,
  department: String,
  academicYear: String,
  passwordHash: { type: String, default: '' }, // empty until the student sets their own password
  role: { type: String, enum: ['student', 'admin'], default: 'student' },
  faceEnrolled: { type: Boolean, default: false },
  faceDescriptor: { type: [Number], default: [] }, // 128 numbers that describe the student's face
  faceVerifiedAt: Date, // set when the face check passes; voting is allowed for 5 minutes
}, { timestamps: true }));
