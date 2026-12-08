require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('./listeners/reminderListener');

const app = express();
app.use(cors());
app.use(express.json());
app.use(require('./middleware/requestLogger'));

app.use('/api/v1/auth', require('./routes/authRoutes'));
app.use('/api/v1/doctors', require('./routes/doctorRoutes'));
app.use('/api/v1/appointments', require('./routes/appointmentRoutes'));

app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }));
app.use((error, req, res, next) => {
  if (error.name === 'ValidationError') {
    return res.status(400).json({ success: false, message: Object.values(error.errors).map(item => item.message).join(', ') });
  }
  if (error.code === 11000) return res.status(409).json({ success: false, message: 'Duplicate value already exists' });
  if (error.name === 'CastError') return res.status(400).json({ success: false, message: 'Invalid resource id' });
  res.status(500).json({ success: false, message: error.message || 'Internal server error' });
});

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    app.listen(process.env.PORT || 5000, () => console.log(`MediSlot backend running on port ${process.env.PORT || 5000}`));
  })
  .catch(error => {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  });
