const express = require('express');
const MeasurementProfile = require('../models/MeasurementProfile');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @route GET /api/measurements
router.get('/', protect, async (req, res) => {
  try {
    const profiles = await MeasurementProfile.find({ user: req.user._id }).sort('-createdAt');
    res.json({ count: profiles.length, profiles });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching measurement profiles', error: err.message });
  }
});

// @route POST /api/measurements
router.post('/', protect, async (req, res) => {
  try {
    const data = { ...req.body, user: req.user._id };

    if (data.isDefault) {
      await MeasurementProfile.updateMany({ user: req.user._id }, { isDefault: false });
    }

    const profile = await MeasurementProfile.create(data);
    res.status(201).json({ profile });
  } catch (err) {
    res.status(500).json({ message: 'Error saving measurement profile', error: err.message });
  }
});

// @route PUT /api/measurements/:id
router.put('/:id', protect, async (req, res) => {
  try {
    if (req.body.isDefault) {
      await MeasurementProfile.updateMany({ user: req.user._id }, { isDefault: false });
    }
    const profile = await MeasurementProfile.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true }
    );
    if (!profile) return res.status(404).json({ message: 'Profile not found' });
    res.json({ profile });
  } catch (err) {
    res.status(500).json({ message: 'Error updating measurement profile', error: err.message });
  }
});

// @route DELETE /api/measurements/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const profile = await MeasurementProfile.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!profile) return res.status(404).json({ message: 'Profile not found' });
    res.json({ message: 'Profile removed' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting profile', error: err.message });
  }
});

module.exports = router;
