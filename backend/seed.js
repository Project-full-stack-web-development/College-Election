const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Election = require('./models/Election');
const Ballot = require('./models/Ballot');

// Adds demo data the first time the app runs. Password for every account: "password"
module.exports = async function seed() {
  if (await User.countDocuments()) return;

  const passwordHash = await bcrypt.hash('password', 10);
  const [, s1] = await User.create([
    { studentId: 'admin01', name: 'Admin', role: 'admin', passwordHash, email: 'admin@college.edu' },
    { studentId: 'S1001', name: 'Alexander', role: 'student', passwordHash, email: 'alexander@college.edu', department: 'Computer Science', academicYear: '2nd year' },
    { studentId: 'S1002', name: 'Daniel', role: 'student', passwordHash, email: 'daniel@college.edu', department: 'Mathematics', academicYear: '1st year' },
    { studentId: 'S1003', name: 'Mimi', role: 'student', passwordHash, email: 'mimi@college.edu', department: 'Physics', academicYear: '3rd year' },
    { studentId: 'S1004', name: 'Kittu', role: 'student', passwordHash, email: 'kittu@college.edu', department: 'Computer Science', academicYear: '2nd year' },
  ]);

  const cands = (list) => list.map(([name, votes]) => ({ name, votes }));
  await Election.create([
    { num: 1, title: 'Cultural Rep 2026', post: 'Cultural', open: false, academicYear: 'All years',
      candidates: cands([['Sara Nyberg', 52], ['Omar Haddad', 31], ['NOTA', 7]]) },
    { num: 2, title: 'Student Council Rep 2026', post: 'Council', open: false, academicYear: 'All years',
      candidates: cands([['Mia Lindholm', 48], ['Kittu Rao', 37], ['NOTA', 9]]) },
    { num: 3, title: 'College President 2026', post: 'President', open: true, academicYear: 'All years',
      endDate: new Date('2026-11-20T23:59:59'), endDay: '2026-11-20',
      candidates: cands([['Alexander Reed', 60], ['Daniel Moore', 20], ['NOTA', 20]]) },
  ]);

  // Alexander (S1001) already voted in the two closed elections.
  await Ballot.create([{ userId: s1._id, electionNum: 1 }, { userId: s1._id, electionNum: 2 }]);
  console.log('Demo data created.');
};
