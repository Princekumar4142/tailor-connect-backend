const express = require('express');
const Tailor = require('../models/Tailor');
const Review = require('../models/Review');
const { protect, authorize } = require('../middleware/auth');
const { DEMO_OFFSETS_DEG, haversineKm, ensureDemoTailors } = require('../data/demoTailors');

const router = express.Router();

// @route  GET /api/tailors
// @desc   List/search tailors — supports ?lat=&lng=&userCity=&radiusKm=&city=&service=&search=&minRating=
router.get('/', async (req, res) => {
  try {
    await ensureDemoTailors();

    const { city, service, search, minRating, lat, lng, userCity, radiusKm } = req.query;
    const filter = {};

    if (city) filter['location.city'] = new RegExp(city, 'i');
    if (minRating) filter.ratingAverage = { $gte: Number(minRating) };

    const rawTailors = await Tailor.find(filter)
      .populate('user', 'name email phone avatar')
      .lean();

    let filtered = rawTailors;

    // Flexible service / specialty filter so frontend chips match both servicesOffered & specialties
    if (service) {
      const sNeedle = String(service).toLowerCase();
      filtered = filtered.filter((t) => {
        const hay = [
          ...(t.servicesOffered || []),
          ...(t.specialties || []),
          ...(t.portfolio || []).map((p) => p.category),
        ]
          .join(' ')
          .toLowerCase();
        return hay.includes(sNeedle);
      });
    }

    // Text search across name, summary, city, specialties, skills & stitched work titles
    if (search) {
      const qNeedle = String(search).toLowerCase();
      filtered = filtered.filter((t) => {
        const haystack = [
          t.user?.name,
          t.professionalSummary,
          t.location?.city,
          t.location?.area,
          ...(t.specialties || []),
          ...(t.skills || []),
          ...(t.portfolio || []).map((p) => `${p.title} ${p.category}`),
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(qNeedle);
      });
    }

    const userLat = lat !== undefined ? Number(lat) : NaN;
    const userLng = lng !== undefined ? Number(lng) : NaN;
    const hasCoords = Number.isFinite(userLat) && Number.isFinite(userLng);
    const maxRadiusKm = Number(radiusKm) > 0 ? Number(radiusKm) : 40;
    let usedDemoProximity = false;

    if (hasCoords) {
      filtered = filtered.map((t) => {
        const tLat = t.location?.lat;
        const tLng = t.location?.lng;
        const dKm =
          typeof tLat === 'number' && typeof tLng === 'number'
            ? haversineKm(userLat, userLng, tLat, tLng)
            : null;
        return { ...t, distanceKm: dKm };
      });

      const naturalNearby = filtered.filter((t) => t.distanceKm !== null && t.distanceKm <= maxRadiusKm);

      // Ensure visitors anywhere see a full neighborhood showcase of tailors around their GPS:
      // real/matched tailors within radiusKm stay at true distance; extra demo hubs fill remaining slots nearby.
      if (naturalNearby.length < 4 && !city && filtered.length > 0) {
        usedDemoProximity = true;
        let offsetIdx = 0;
        filtered = filtered.map((t) => {
          if (t.distanceKm !== null && t.distanceKm <= maxRadiusKm) {
            return t;
          }
          const [dLat, dLng] = DEMO_OFFSETS_DEG[offsetIdx % DEMO_OFFSETS_DEG.length];
          offsetIdx += 1;
          const pLat = userLat + dLat;
          const pLng = userLng + dLng;
          const dKm = Math.max(0.8, haversineKm(userLat, userLng, pLat, pLng));
          return {
            ...t,
            distanceKm: dKm,
            isNearbyDemo: true,
            nearbyHubLabel: userCity ? `Near ${userCity}` : 'Local Demo Hub',
            location: {
              ...(t.location || {}),
              lat: pLat,
              lng: pLng,
              displayArea: userCity ? `${userCity} Hub` : t.location?.area || t.location?.city,
            },
          };
        });
      }

      filtered.sort((a, b) => {
        const demoA = a.isNearbyDemo ? 1 : 0;
        const demoB = b.isNearbyDemo ? 1 : 0;
        if (demoA !== demoB) return demoA - demoB;
        const da = a.distanceKm ?? 99999;
        const db = b.distanceKm ?? 99999;
        if (da !== db) return da - db;
        return (b.ratingAverage || 0) - (a.ratingAverage || 0);
      });
    } else {
      filtered.sort((a, b) => (b.ratingAverage || 0) - (a.ratingAverage || 0));
    }

    res.json({
      count: filtered.length,
      geoApplied: hasCoords,
      usedDemoProximity,
      tailors: filtered,
    });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching tailors', error: err.message });
  }
});

// @route  GET /api/tailors/:id
router.get('/:id', async (req, res) => {
  try {
    await ensureDemoTailors();

    const tailorDoc = await Tailor.findById(req.params.id).populate('user', 'name email phone avatar address');
    if (!tailorDoc) return res.status(404).json({ message: 'Tailor not found' });

    const reviews = await Review.find({ tailor: tailorDoc._id })
      .populate('customer', 'name avatar')
      .sort('-createdAt')
      .limit(20);

    const tailor = tailorDoc.toObject();
    const userLat = req.query.lat !== undefined ? Number(req.query.lat) : NaN;
    const userLng = req.query.lng !== undefined ? Number(req.query.lng) : NaN;
    if (Number.isFinite(userLat) && Number.isFinite(userLng) && typeof tailor.location?.lat === 'number' && typeof tailor.location?.lng === 'number') {
      tailor.distanceKm = haversineKm(userLat, userLng, tailor.location.lat, tailor.location.lng);
    }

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
