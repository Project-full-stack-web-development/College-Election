require('dotenv').config();
require('dns').setServers(['8.8.8.8', '1.1.1.1']); // helps some networks reach MongoDB Atlas
const fs = require('fs');
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const seed = require('./seed');

const app = express();
app.use(express.json({ limit: '1mb' }));

// Open http://localhost:3000/api/health to check which version of the backend is running
app.get('/api/health', (req, res) =>
  res.json({ ok: true, features: ['deadlines', 'results-release', 'delete-election', 'student-signup'] })
);
app.use('/api/auth', require('./routes/auth'));
app.use('/api/face', require('./routes/face'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api', require('./routes/profile'));
app.use('/api', require('./routes/elections'));
app.use('/api', (req, res) => res.status(404).json({ message: 'Not found' }));

// After "npm run build" in campusvote-react, this server also serves the finished React app.
const dist = path.join(__dirname, '..', 'campusvote-react', 'dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get('*', (req, res) => res.sendFile(path.join(dist, 'index.html')));
}

// Error handler: always answers with { message }
app.use((err, req, res, next) => {
  if (err.name === 'CastError') err.status = 400;
  if (!err.status) console.error(err);
  res.status(err.status || 500).json({ message: err.status ? err.message : 'Server error' });
});

const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/campusvote';

mongoose.connect(MONGO_URI)
  .then(async () => {
    console.log('Connected to MongoDB');
    await seed();
    app.listen(PORT, () => console.log(`CampusVote API running at http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('Could not connect to MongoDB:', err.message);
    process.exit(1);
  });
