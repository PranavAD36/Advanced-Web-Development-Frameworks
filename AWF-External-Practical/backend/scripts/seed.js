require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Doctor = require('../models/Doctor');
const User = require('../models/User');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  await Doctor.deleteMany({});
  await Doctor.insertMany([
    { name: 'Dr. Anjali Shah', specialization: 'Cardiology', consultationFee: 800, isAvailable: true },
    { name: 'Dr. Rohan Patel', specialization: 'Dermatology', consultationFee: 500, isAvailable: true },
    { name: 'Dr. Meera Desai', specialization: 'Pediatrics', consultationFee: 400, isAvailable: false }
  ]);
  await User.deleteOne({ email: 'doctor@medislot.com' });
  await User.create({
    name: 'Dr. Anjali Shah', email: 'doctor@medislot.com',
    password: await bcrypt.hash('doctor123', 10), phone: '9876543210', role: 'doctor'
  });
  console.log('Seeded 3 doctors and doctor login');
  await mongoose.disconnect();
}
seed().catch(error => { console.error(error); process.exit(1); });
