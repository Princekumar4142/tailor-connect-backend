const express = require('express');
const User = require('../models/User');
const Tailor = require('../models/Tailor');
const Order = require('../models/Order');
const Fabric = require('../models/Fabric');
const Appointment = require('../models/Appointment');
const CorporateInquiry = require('../models/CorporateInquiry');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// All routes in this file require admin role
router.use(protect, authorize('admin'));

// @route  GET /api/admin/overview
router.get('/overview', async (req, res) => {
  try {
    const [
      totalUsers,
      totalCustomers,
      totalTailors,
      verifiedTailors,
      orders,
      openDisputes,
      totalFabrics,
      totalAppointments,
      totalCorporate,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'customer' }),
      Tailor.countDocuments(),
      Tailor.countDocuments({ isVerified: true }),
      Order.find().select('price status createdAt'),
      Order.countDocuments({ status: 'Disputed' }),
      Fabric.countDocuments(),
      Appointment.countDocuments(),
      CorporateInquiry.countDocuments(),
    ]);

    const gmv = orders.reduce((sum, o) => sum + (Number(o.price) || 0), 0);
    const commission15Pct = Math.round(gmv * 0.15);

    res.json({
      stats: {
        totalUsers,
        totalCustomers,
        totalTailors,
        verifiedTailors,
        pendingTailors: Math.max(0, totalTailors - verifiedTailors),
        totalOrders: orders.length,
        openDisputes,
        totalFabrics,
        totalAppointments,
        totalCorporate,
        gmv,
        commission15Pct,
      },
    });
  } catch (err) {
    res.status(500).json({ message: 'Error loading admin overview', error: err.message });
  }
});

// @route  GET /api/admin/users
router.get('/users', async (req, res) => {
  try {
    const users = await User.find().sort('-createdAt');
    res.json({ count: users.length, users });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching users', error: err.message });
  }
});

// @route  PUT /api/admin/users/:id/toggle
router.put('/users/:id/toggle', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot deactivate your own admin account' });
    }
    user.isActive = !user.isActive;
    await user.save();
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: 'Error updating user status', error: err.message });
  }
});

// @route  GET /api/admin/tailors
router.get('/tailors', async (req, res) => {
  try {
    const tailors = await Tailor.find()
      .populate('user', 'name email phone isActive createdAt')
      .sort('-createdAt');
    res.json({ count: tailors.length, tailors });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching tailors', error: err.message });
  }
});

// @route  PUT /api/admin/tailors/:id/verify
router.put('/tailors/:id/verify', async (req, res) => {
  try {
    const tailor = await Tailor.findById(req.params.id);
    if (!tailor) return res.status(404).json({ message: 'Tailor not found' });

    if (req.body.isVerified !== undefined) tailor.isVerified = !!req.body.isVerified;
    else tailor.isVerified = !tailor.isVerified;

    if (req.body.isAvailable !== undefined) tailor.isAvailable = !!req.body.isAvailable;

    await tailor.save();
    const populated = await Tailor.findById(tailor._id).populate('user', 'name email phone isActive');
    res.json({ tailor: populated });
  } catch (err) {
    res.status(500).json({ message: 'Error updating tailor verification', error: err.message });
  }
});

// @route  GET /api/admin/orders
router.get('/orders', async (req, res) => {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== 'All') {
      filter.status = req.query.status;
    }
    const orders = await Order.find(filter)
      .populate('customer', 'name email phone')
      .populate({ path: 'tailor', populate: { path: 'user', select: 'name email phone' } })
      .sort('-createdAt');
    res.json({ count: orders.length, orders });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching all orders', error: err.message });
  }
});

// @route  GET /api/admin/fabrics
router.get('/fabrics', async (req, res) => {
  try {
    const fabrics = await Fabric.find().sort('-createdAt');
    res.json({ count: fabrics.length, fabrics });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching fabrics', error: err.message });
  }
});

// @route  POST /api/admin/fabrics
router.post('/fabrics', async (req, res) => {
  try {
    const fabric = await Fabric.create(req.body);
    res.status(201).json({ fabric });
  } catch (err) {
    res.status(400).json({ message: 'Error creating fabric', error: err.message });
  }
});

// @route  DELETE /api/admin/fabrics/:id
router.delete('/fabrics/:id', async (req, res) => {
  try {
    const fabric = await Fabric.findByIdAndDelete(req.params.id);
    if (!fabric) return res.status(404).json({ message: 'Fabric not found' });
    res.json({ message: 'Fabric deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting fabric', error: err.message });
  }
});

// @route  GET /api/admin/corporate
router.get('/corporate', async (req, res) => {
  try {
    const inquiries = await CorporateInquiry.find().sort('-createdAt');
    res.json({ count: inquiries.length, inquiries });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching corporate inquiries', error: err.message });
  }
});

// @route  PUT /api/admin/corporate/:id
router.put('/corporate/:id', async (req, res) => {
  try {
    const inquiry = await CorporateInquiry.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    );
    if (!inquiry) return res.status(404).json({ message: 'Inquiry not found' });
    res.json({ inquiry });
  } catch (err) {
    res.status(400).json({ message: 'Error updating inquiry status', error: err.message });
  }
});

// @route  GET /api/admin/appointments
router.get('/appointments', async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate('customer', 'name phone email')
      .populate({ path: 'tailor', populate: { path: 'user', select: 'name phone' } })
      .sort('-createdAt');
    res.json({ count: appointments.length, appointments });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching appointments', error: err.message });
  }
});

module.exports = router;
