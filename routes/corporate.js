const express = require('express');
const CorporateInquiry = require('../models/CorporateInquiry');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @route POST /api/corporate
// @desc Submit corporate bulk order inquiry (Authenticated user required)
router.post('/', protect, async (req, res) => {
  try {
    const { companyName, contactPerson, email, phone, garmentType, quantity, targetDate, estimatedBudget, notes } = req.body;

    if (!companyName || !contactPerson || !email || !phone || !quantity) {
      return res.status(400).json({ message: 'Company name, contact person, email, phone, and quantity are required' });
    }

    const inquiry = await CorporateInquiry.create({
      companyName,
      contactPerson,
      email,
      phone,
      garmentType: garmentType || 'Corporate Uniforms',
      quantity: Number(quantity),
      targetDate,
      estimatedBudget: estimatedBudget ? Number(estimatedBudget) : undefined,
      notes,
    });

    res.status(201).json({ inquiry, message: 'Corporate inquiry submitted successfully! Our team will contact you within 24 hours.' });
  } catch (err) {
    res.status(500).json({ message: 'Error submitting corporate inquiry', error: err.message });
  }
});

// @route POST /api/corporate/estimate
// @desc Calculate instant corporate quotation estimate
router.post('/estimate', (req, res) => {
  const { garmentType, quantity, fabricTier } = req.body;
  const qty = Math.max(1, Number(quantity) || 10);

  const baseRates = {
    'Corporate Uniforms': 850,
    'Executive Blazers & Suits': 3200,
    'Hospitality / Hotel Attire': 1100,
    'School / College Uniforms': 650,
    'Industrial Workwear': 750,
    'Custom Event Merchandise': 550,
  };

  const multiplier = fabricTier === 'Premium' ? 1.4 : fabricTier === 'Luxury' ? 1.8 : 1.0;
  const unitRate = Math.round((baseRates[garmentType] || 850) * multiplier);

  // Volume discount tiers
  let discountPct = 0;
  if (qty >= 100) discountPct = 15;
  else if (qty >= 50) discountPct = 10;
  else if (qty >= 20) discountPct = 5;

  const subtotal = unitRate * qty;
  const discountAmount = Math.round((subtotal * discountPct) / 100);
  const total = subtotal - discountAmount;

  res.json({
    garmentType,
    quantity: qty,
    fabricTier: fabricTier || 'Standard',
    unitRate,
    subtotal,
    discountPct,
    discountAmount,
    estimatedTotal: total,
    turnaroundWeeks: qty > 100 ? 3 : 2,
  });
});

module.exports = router;
