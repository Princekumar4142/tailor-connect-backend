const express = require('express');
const Fabric = require('../models/Fabric');

const router = express.Router();

// @route GET /api/fabrics
// @desc  List/filter fabrics
router.get('/', async (req, res) => {
  try {
    const { category, search, inStock } = req.query;
    const filter = {};

    if (category && category !== 'All') {
      filter.category = category;
    }
    if (inStock === 'true') {
      filter.inStock = true;
    }

    let fabrics = await Fabric.find(filter).sort('-createdAt');

    if (search) {
      const q = search.toLowerCase();
      fabrics = fabrics.filter(
        (f) =>
          f.name.toLowerCase().includes(q) ||
          f.category.toLowerCase().includes(q) ||
          f.description.toLowerCase().includes(q) ||
          (f.suitableGarments && f.suitableGarments.some((g) => g.toLowerCase().includes(q)))
      );
    }

    res.json({ count: fabrics.length, fabrics });
  } catch (err) {
    res.status(500).json({ message: 'Error loading fabric catalog', error: err.message });
  }
});

// @route GET /api/fabrics/:id
router.get('/:id', async (req, res) => {
  try {
    const fabric = await Fabric.findById(req.params.id);
    if (!fabric) return res.status(404).json({ message: 'Fabric not found' });
    res.json({ fabric });
  } catch (err) {
    res.status(500).json({ message: 'Error loading fabric', error: err.message });
  }
});

// @route POST /api/fabrics/calculate
// @desc Calculate recommended meters and pricing for a garment
router.post('/calculate', async (req, res) => {
  try {
    const { fabricId, garmentType, customMeters } = req.body;
    const fabric = await Fabric.findById(fabricId);
    if (!fabric) return res.status(404).json({ message: 'Fabric not found' });

    const garmentKey = (garmentType || 'shirt').toLowerCase();
    const recommendedMeters = fabric.recommendedMeters[garmentKey] || 2.0;
    const meters = customMeters ? Number(customMeters) : recommendedMeters;
    const estimatedCost = Math.round(meters * fabric.pricePerMeter);

    res.json({
      fabric: {
        id: fabric._id,
        name: fabric.name,
        pricePerMeter: fabric.pricePerMeter,
      },
      garmentType,
      recommendedMeters,
      metersSelected: meters,
      estimatedCost,
      currency: 'INR',
    });
  } catch (err) {
    res.status(500).json({ message: 'Error calculating fabric requirements', error: err.message });
  }
});

module.exports = router;
