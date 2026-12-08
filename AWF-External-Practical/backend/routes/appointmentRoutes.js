const express = require('express');
const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');
const appointmentEvents = require('../events/appointmentEvents');

const router = express.Router();

router.post('/', authGuard, authorize('patient'), validateAppointment, async (req, res, next) => {
  try {
    const { doctorId, date, timeSlot, visitType } = req.body;
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return res.status(400).json({ success: false, message: 'Doctor does not exist' });
    if (!doctor.isAvailable) return res.status(400).json({ success: false, message: 'Doctor is not available' });
    const clash = await Appointment.findOne({ doctorId, date, timeSlot, status: { $ne: 'cancelled' } });
    if (clash) return res.status(409).json({ success: false, message: 'This slot is already taken' });

    const fee = visitType === 'video' ? Math.round(doctor.consultationFee * 0.8) : doctor.consultationFee;
    const appointmentNo = `MS${Date.now()}${Math.floor(100 + Math.random() * 900)}`;
    const appointment = await Appointment.create({
      appointmentNo, patientId: req.user.id, doctorId, date, timeSlot, visitType, fee, status: 'booked'
    });
    const saved = await Appointment.findById(appointment._id).populate('doctorId', 'name specialization');
    appointmentEvents.emit('appointment-booked', {
      appointmentNo: saved.appointmentNo, doctorName: saved.doctorId.name, date: saved.date, timeSlot: saved.timeSlot
    });
    res.status(201).json({ success: true, appointment: saved });
  } catch (error) { next(error); }
});

router.get('/my', authGuard, authorize('patient'), async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: -1 }).populate('doctorId', 'name specialization');
    res.json({ success: true, appointments });
  } catch (error) { next(error); }
});

router.patch('/:id/cancel', authGuard, authorize('patient'), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid appointment id' });
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
    if (appointment.patientId.toString() !== req.user.id) return res.status(403).json({ success: false, message: 'You can only cancel your own appointment' });
    if (appointment.status !== 'booked') return res.status(400).json({ success: false, message: 'Only booked appointments can be cancelled' });
    appointment.status = 'cancelled';
    await appointment.save();
    const saved = await Appointment.findById(appointment._id).populate('doctorId', 'name specialization');
    res.json({ success: true, appointment: saved });
  } catch (error) { next(error); }
});

router.patch('/:id/status', authGuard, authorize('doctor'), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid appointment id' });
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
    const order = ['booked', 'checked-in', 'in-consultation', 'completed'];
    const nextStatus = order[order.indexOf(appointment.status) + 1];
    if (!nextStatus || appointment.status === 'cancelled') return res.status(400).json({ success: false, message: 'Status move is not allowed' });
    appointment.status = nextStatus;
    await appointment.save();
    res.json({ success: true, appointment });
  } catch (error) { next(error); }
});

module.exports = router;
