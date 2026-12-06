require('dotenv').config();

const mongoose = require('mongoose');
const User = require('./models/User');

async function createAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const existingAdmin = await User.findOne({
      userId: 'a01'
    });

    if (existingAdmin) {
      console.log('Admin account a01 already exists.');
      return;
    }

    const admin = await User.create({
      userId: 'a01',
      name: 'CampusElection Administrator',
      email: 'a01@m.fi',
      password: 'admin123',
      role: 'admin',
      voterIdStatus: 'Verified'
    });

    console.log('Admin account created successfully:', admin.userId);
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await mongoose.disconnect();
  }
}

createAdmin();
