const express = require('express');
const Appointment = require('../models/Appointment');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @route POST /api/appointments
// @desc Book an at-home measurement visit
router.post('/', protect, async (req, res) => {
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

    res.status(201).json({ appointment, message: 'At-home measurement visit scheduled successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error scheduling visit', error: err.message });
  }
});

// @route GET /api/appointments/my
// @desc Get appointments for current user
router.get('/my', protect, async (req, res) => {
  try {
    const appointments = await Appointment.find({ customer: req.user._id })
      .populate({ path: 'tailor', populate: { path: 'user', select: 'name phone' } })
      .sort('-createdAt');
    res.json({ count: appointments.length, appointments });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching appointments', error: err.message });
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
