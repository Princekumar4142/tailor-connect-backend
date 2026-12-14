const express = require('express');
const Appointment = require('../models/Appointment');
const Tailor = require('../models/Tailor');
const { protect, authorize } = require('../middleware/auth');
const { sendAppointmentConfirmationEmail } = require('../utils/mailer');

const router = express.Router();

// @route POST /api/appointments
// @desc Book an at-home measurement visit (Customer login required)
router.post('/', protect, authorize('customer'), async (req, res) => {
  try {
    const { date, timeSlot, garmentTypes, address, bringFabricSwatches, notes, tailor } = req.body;

    if (!date || !timeSlot || !address?.street || !address?.city || !address?.phone) {
      return res.status(400).json({ message: 'Please provide date, time slot, phone and address' });
    }

    const appointment = await Appointment.create({
      customer: req.user._id,
      tailor: tailor || null,
      date,
      timeSlot,
      garmentTypes: garmentTypes || ['Custom Garment'],
      address,
      bringFabricSwatches: bringFabricSwatches !== false,
      notes: notes || '',
      status: 'Confirmed',
    });

    let tailorName = 'TailorConnect Master Tailor';
    if (tailor) {
      const tDoc = await Tailor.findById(tailor).populate('user', 'name');
      if (tDoc?.user?.name) tailorName = tDoc.user.name;
    }

    sendAppointmentConfirmationEmail({
      customerEmail: req.user.email,
      customerName: req.user.name,
      tailorName,
      appointment,
    }).catch(() => {});

    res.status(201).json({ appointment, message: 'At-home measurement visit scheduled successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error scheduling visit', error: err.message });
  }
});

// @route GET /api/appointments/my
// @desc Get appointments for current customer OR tailor
router.get('/my', protect, async (req, res) => {
  try {
    let appointments;
    if (req.user.role === 'tailor') {
      const tailorDoc = await Tailor.findOne({ user: req.user._id });
      if (!tailorDoc) return res.json({ count: 0, appointments: [] });
      appointments = await Appointment.find({ tailor: tailorDoc._id })
        .populate('customer', 'name phone email address')
        .sort('-createdAt');
    } else if (req.user.role === 'admin') {
      appointments = await Appointment.find()
        .populate('customer', 'name phone email')
        .populate({ path: 'tailor', populate: { path: 'user', select: 'name phone' } })
        .sort('-createdAt');
    } else {
      appointments = await Appointment.find({ customer: req.user._id })
        .populate({ path: 'tailor', populate: { path: 'user', select: 'name phone' } })
        .sort('-createdAt');
    }
    res.json({ count: appointments.length, appointments });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching appointments', error: err.message });
  }
});

// @route PUT /api/appointments/:id/status
// @desc Tailor or Admin updates appointment status
router.put('/:id/status', protect, authorize('tailor', 'admin'), async (req, res) => {
  try {
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    );
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
    res.json({ appointment });
  } catch (err) {
    res.status(400).json({ message: 'Error updating appointment', error: err.message });
  }
});

// @route PUT /api/appointments/:id/cancel
router.put('/:id/cancel', protect, async (req, res) => {
  try {
    const appointment = await Appointment.findOneAndUpdate(
      { _id: req.params.id, customer: req.user._id },
      { status: 'Cancelled' },
      { new: true }
    );
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
    res.json({ appointment, message: 'Visit appointment cancelled' });
  } catch (err) {
    res.status(500).json({ message: 'Error cancelling appointment', error: err.message });
  }
});

module.exports = router;
