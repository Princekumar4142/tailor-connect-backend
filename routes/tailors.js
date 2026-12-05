const express = require('express');
const Tailor = require('../models/Tailor');
const Review = require('../models/Review');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @route  GET /api/tailors
// @desc   List/search tailors — supports ?city=&service=&search=&minRating=
router.get('/', async (req, res) => {
  try {
    const { city, service, search, minRating } = req.query;
    const filter = {};

    if (city) filter['location.city'] = new RegExp(city, 'i');
    if (service) filter.servicesOffered = service;
    if (minRating) filter.ratingAverage = { $gte: Number(minRating) };

    let query = Tailor.find(filter).populate('user', 'name email phone avatar');

    const tailors = await query.exec();

    // simple text search across name/specialties/skills after populate
    const filtered = search
      ? tailors.filter((t) => {
          const haystack = [
            t.user?.name,
            t.professionalSummary,
            ...(t.specialties || []),
            ...(t.skills || []),
          ]
            .join(' ')
            .toLowerCase();
          return haystack.includes(search.toLowerCase());
        })
      : tailors;

    res.json({ count: filtered.length, tailors: filtered });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching tailors', error: err.message });
  }
});

// @route  GET /api/tailors/:id
router.get('/:id', async (req, res) => {
  try {
    const tailor = await Tailor.findById(req.params.id).populate('user', 'name email phone avatar address');
    if (!tailor) return res.status(404).json({ message: 'Tailor not found' });

    const reviews = await Review.find({ tailor: tailor._id })
      .populate('customer', 'name avatar')
      .sort('-createdAt')
      .limit(20);

    res.json({ tailor, reviews });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching tailor profile', error: err.message });
  }
});

// @route  GET /api/tailors/me/profile
// @desc   Get the logged-in tailor's own profile
router.get('/me/profile', protect, authorize('tailor'), async (req, res) => {
  const tailor = await Tailor.findOne({ user: req.user._id }).populate('user', 'name email phone avatar');
  if (!tailor) return res.status(404).json({ message: 'Tailor profile not found' });
  res.json({ tailor });
});

// @route  PUT /api/tailors/me/profile
// @desc   Update the logged-in tailor's profile (services, skills, education, etc.)
router.put('/me/profile', protect, authorize('tailor'), async (req, res) => {
  try {
    const allowedFields = [
      'professionalSummary',
      'servicesOffered',
      'skills',
      'specialties',
      'education',
      'equipment',
      'certifications',
      'experienceYears',
      'pricing',
      'pricingNote',
      'turnaroundDays',
      'atHomeVisitAvailable',
      'operatingHours',
      'workshopAddress',
      'location',
      'portfolio',
      'portfolioImages',
      'isAvailable',
    ];

    const updates = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    const tailor = await Tailor.findOneAndUpdate({ user: req.user._id }, updates, {
      new: true,
      runValidators: true,
    }).populate('user', 'name email phone avatar');

    if (!tailor) return res.status(404).json({ message: 'Tailor profile not found' });
    res.json({ tailor });
  } catch (err) {
    res.status(500).json({ message: 'Error updating profile', error: err.message });
  }
});

// @route  POST /api/tailors/:id/reviews
// @desc   Leave a review/testimonial for a tailor
router.post('/:id/reviews', protect, authorize('customer'), async (req, res) => {
  try {
    const { rating, comment, order } = req.body;
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    const review = await Review.create({
      tailor: req.params.id,
      customer: req.user._id,
      order,
      rating,
      comment,
    });

    // Recalculate denormalized rating
    const stats = await Review.aggregate([
      { $match: { tailor: review.tailor } },
      { $group: { _id: '$tailor', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]);

    if (stats.length) {
      await Tailor.findByIdAndUpdate(req.params.id, {
        ratingAverage: Math.round(stats[0].avg * 10) / 10,
        ratingCount: stats[0].count,
      });
    }

    res.status(201).json({ review });
  } catch (err) {
    res.status(500).json({ message: 'Error submitting review', error: err.message });
  }
});

module.exports = router;
