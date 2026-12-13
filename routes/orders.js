const express = require('express');
const Order = require('../models/Order');
const Tailor = require('../models/Tailor');
const { protect, authorize } = require('../middleware/auth');
const { sendOrderConfirmationEmail, sendOrderStatusEmail } = require('../utils/mailer');

const router = express.Router();

// @route  POST /api/orders
// @desc   Customer creates a custom order / alteration / fabric-sourcing request
router.post('/', protect, authorize('customer'), async (req, res) => {
  try {
    const {
      tailor,
      orderType,
      garmentType,
      description,
      measurements,
      requestHomeMeasurement,
      fabricProvidedByCustomer,
      fabricSourcingRequested,
      fabricDetails,
      fabricRef,
      fabricMeters,
      customizerConfig,
      alterationItems,
      referenceImages,
      expectedCompletionDate,
      price,
      pricingBreakdown,
      payment,
    } = req.body;

    const tailorDoc = await Tailor.findById(tailor).populate('user', 'name email');
    if (!tailorDoc) return res.status(404).json({ message: 'Tailor not found' });

    // Calculate default pricing breakdown if not supplied
    const calculatedPrice = Number(price) || (tailorDoc.pricing?.customStitchingStartsAt || 650);
    const breakdown = pricingBreakdown || {
      stitching: calculatedPrice,
      fabric: fabricMeters ? fabricMeters * 350 : 0,
      alteration: (alterationItems && alterationItems.length) ? alterationItems.reduce((acc, i) => acc + (i.charge || 150), 0) : 0,
      homeVisit: requestHomeMeasurement ? 199 : 0,
      platformCommission15Pct: Math.round(calculatedPrice * 0.15),
      tax: Math.round(calculatedPrice * 0.05),
      total: calculatedPrice + (requestHomeMeasurement ? 199 : 0),
    };

    const payMethod = payment?.method === 'razorpay' ? 'razorpay' : 'cod';

    const order = await Order.create({
      customer: req.user._id,
      tailor,
      orderType: orderType || 'Custom Order',
      garmentType: garmentType || 'Custom Garment',
      description,
      measurements,
      requestHomeMeasurement: !!requestHomeMeasurement,
      fabricProvidedByCustomer: fabricProvidedByCustomer !== false,
      fabricSourcingRequested: !!fabricSourcingRequested,
      fabricDetails: fabricDetails || '',
      fabricRef: fabricRef || null,
      fabricMeters: fabricMeters || 0,
      customizerConfig: customizerConfig || null,
      alterationItems: alterationItems || [],
      referenceImages: referenceImages || [],
      price: breakdown.total || calculatedPrice,
      pricingBreakdown: breakdown,
      payment: {
        method: payMethod,
        status: 'pending',
      },
      expectedCompletionDate: expectedCompletionDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      progressLog: [
        { status: 'Pending', note: payMethod === 'razorpay' ? 'Order created — awaiting online Razorpay checkout' : 'Order placed by customer — awaiting tailor review' },
      ],
    });

    if (payMethod !== 'razorpay') {
      sendOrderConfirmationEmail({
        customerEmail: req.user.email,
        customerName: req.user.name,
        tailorEmail: tailorDoc.user?.email,
        tailorName: tailorDoc.user?.name,
        order,
      }).catch((e) => console.warn('Order email skipped:', e.message));
    }

    res.status(201).json({ order, message: 'Order submitted successfully!' });
  } catch (err) {
    res.status(500).json({ message: 'Error creating order', error: err.message });
  }
});

// @route  POST /api/orders/:id/reorder
// @desc   Instant 1-click reorder from existing order (Slide 11 Easy Reorders)
router.post('/:id/reorder', protect, authorize('customer'), async (req, res) => {
  try {
    const original = await Order.findById(req.params.id);
    if (!original) return res.status(404).json({ message: 'Original order not found' });
    if (original.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Unauthorized to reorder from this order' });
    }

    const reordered = await Order.create({
      customer: req.user._id,
      tailor: original.tailor,
      orderType: original.orderType,
      garmentType: original.garmentType,
      description: `Reorder based on #${original._id.toString().slice(-6)}: ${original.description || ''}`,
      measurements: original.measurements,
      requestHomeMeasurement: false,
      fabricProvidedByCustomer: original.fabricProvidedByCustomer,
      fabricSourcingRequested: original.fabricSourcingRequested,
      fabricDetails: original.fabricDetails,
      fabricRef: original.fabricRef,
      fabricMeters: original.fabricMeters,
      customizerConfig: original.customizerConfig,
      price: original.price,
      pricingBreakdown: original.pricingBreakdown,
      expectedCompletionDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      progressLog: [
        { status: 'Pending', note: `Easy reorder created from past order #${original._id.toString().slice(-6)}` },
      ],
    });

    res.status(201).json({ order: reordered, message: 'Reorder placed successfully!' });
  } catch (err) {
    res.status(500).json({ message: 'Error duplicating order', error: err.message });
  }
});


// @route  GET /api/orders/my
// @desc   Orders for the logged-in customer OR tailor
router.get('/my', protect, async (req, res) => {
  try {
    let orders;
    if (req.user.role === 'customer') {
      orders = await Order.find({ customer: req.user._id })
        .populate({ path: 'tailor', populate: { path: 'user', select: 'name phone' } })
        .sort('-createdAt');
    } else if (req.user.role === 'tailor') {
      const tailorDoc = await Tailor.findOne({ user: req.user._id });
      if (!tailorDoc) return res.json({ orders: [] });
      orders = await Order.find({ tailor: tailorDoc._id })
        .populate('customer', 'name phone address')
        .sort('-createdAt');
    } else {
      orders = await Order.find().sort('-createdAt');
    }
    res.json({ count: orders.length, orders });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching orders', error: err.message });
  }
});

// @route  GET /api/orders/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customer', 'name phone address')
      .populate({ path: 'tailor', populate: { path: 'user', select: 'name phone' } });

    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json({ order });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching order', error: err.message });
  }
});

// @route  PUT /api/orders/:id/status
// @desc   Tailor updates order status (Accepted, In Progress, Ready, Delivered)
router.put('/:id/status', protect, authorize('tailor'), async (req, res) => {
  try {
    const { status, note } = req.body;
    const order = await Order.findById(req.params.id).populate('customer', 'name email');
    if (!order) return res.status(404).json({ message: 'Order not found' });

    order.status = status;
    order.progressLog.push({ status, note });
    await order.save();

    if (order.customer?.email) {
      sendOrderStatusEmail({
        customerEmail: order.customer.email,
        customerName: order.customer.name,
        order,
        status,
        note,
      }).catch(() => {});
    }

    res.json({ order });
  } catch (err) {
    res.status(500).json({ message: 'Error updating order status', error: err.message });
  }
});

// @route  PUT /api/orders/:id/dispute
// @desc   Customer raises a dispute -> platform mediation (per "Dispute resolution" service)
router.put('/:id/dispute', protect, authorize('customer'), async (req, res) => {
  try {
    const { reason } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    order.status = 'Disputed';
    order.dispute = { isDisputed: true, reason };
    order.progressLog.push({ status: 'Disputed', note: reason });
    await order.save();

    res.json({ order });
  } catch (err) {
    res.status(500).json({ message: 'Error raising dispute', error: err.message });
  }
});

// @route  PUT /api/orders/:id/resolve
// @desc   Admin resolves a dispute (refund / correction)
router.put('/:id/resolve', protect, authorize('admin'), async (req, res) => {
  try {
    const { resolution, newStatus } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    order.dispute.resolution = resolution;
    order.dispute.resolvedAt = new Date();
    order.status = newStatus || 'Delivered';
    order.progressLog.push({ status: order.status, note: `Dispute resolved: ${resolution}` });
    await order.save();

    res.json({ order });
  } catch (err) {
    res.status(500).json({ message: 'Error resolving dispute', error: err.message });
  }
});

module.exports = router;
