const express = require('express');
const crypto = require('crypto');
const Razorpay = require('razorpay');
const Order = require('../models/Order');
const Tailor = require('../models/Tailor');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');
const { sendOrderConfirmationEmail } = require('../utils/mailer');

const router = express.Router();

function getRazorpayInstance() {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    return null;
  }
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
}

function normalizeIndianWhatsApp(rawPhone) {
  const digits = String(rawPhone || '').replace(/\D/g, '');
  if (digits.length === 10) return { whatsappNumber: `91${digits}`, displayPhone: `+91 ${digits}` };
  if (digits.length === 11 && digits.startsWith('0')) {
    const ten = digits.slice(1);
    return { whatsappNumber: `91${ten}`, displayPhone: `+91 ${ten}` };
  }
  if (digits.length === 12 && digits.startsWith('91')) {
    return { whatsappNumber: digits, displayPhone: `+91 ${digits.slice(2)}` };
  }
  return { whatsappNumber: '916201670460', displayPhone: '+91 6201670460' };
}

// @route  GET /api/payments/config
// @desc   Public client config (Key IDs, Cloud name & Admin WhatsApp contact only, zero secrets)
router.get('/config', async (req, res) => {
  let adminName = 'Pratik Raj';
  let adminEmail = 'rajpratik440@gmail.com';
  let rawPhone = '6201670460';

  try {
    const adminUser = await User.findOne({ role: 'admin' }).select('name phone email').lean();
    if (adminUser) {
      if (adminUser.name && adminUser.name.trim() && adminUser.name.trim() !== 'Platform Admin') {
        adminName = adminUser.name.trim();
      }
      if (adminUser.phone && String(adminUser.phone).replace(/\D/g, '').length >= 10) {
        rawPhone = adminUser.phone;
      }
      if (adminUser.email) {
        adminEmail = adminUser.email;
      }
    }
  } catch {
    // Fallback gracefully to verified Pratik Raj admin contact details
  }

  const { whatsappNumber, displayPhone } = normalizeIndianWhatsApp(rawPhone);

  res.json({
    razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
    googleClientId: process.env.GOOGLE_CLIENT_ID || '',
    cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    adminContact: {
      name: adminName,
      phone: displayPhone,
      whatsappNumber,
      email: adminEmail,
    },
  });
});

// @route  POST /api/payments/create-order
// @desc   Creates a Razorpay Checkout order linked cleanly to an existing TailorConnect Order
router.post('/create-order', protect, authorize('customer'), async (req, res) => {
  try {
    const rzp = getRazorpayInstance();
    if (!rzp) {
      return res.status(503).json({ message: 'Razorpay credentials not configured on server' });
    }

    const { orderId, amountRupees } = req.body;
    let amountInRupees = Number(amountRupees);
    let receiptId = `tc_${Date.now()}`;
    let orderDoc = null;

    if (orderId) {
      orderDoc = await Order.findById(orderId);
      if (!orderDoc) return res.status(404).json({ message: 'Order not found' });
      if (orderDoc.customer.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Unauthorized for this order' });
      }
      amountInRupees = Number(orderDoc.price || orderDoc.pricingBreakdown?.total || 0);
      receiptId = `tc_ord_${orderDoc._id.toString().slice(-12)}`;
    }

    if (!Number.isFinite(amountInRupees) || amountInRupees < 1) {
      return res.status(400).json({ message: 'Invalid payable amount' });
    }

    const rzpOrder = await rzp.orders.create({
      amount: Math.round(amountInRupees * 100),
      currency: 'INR',
      receipt: receiptId,
      notes: {
        customerId: req.user._id.toString(),
        tailorOrderId: orderDoc?._id?.toString() || '',
      },
    });

    if (orderDoc) {
      orderDoc.payment = {
        ...(orderDoc.payment || {}),
        method: 'razorpay',
        status: 'pending',
        razorpayOrderId: rzpOrder.id,
      };
      await orderDoc.save();
    }

    res.status(201).json({
      razorpayOrderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    console.error('Razorpay create-order error:', err);
    res.status(500).json({ message: 'Unable to initialize Razorpay checkout', error: err.message });
  }
});

// @route  POST /api/payments/verify
// @desc   Cryptographically verifies Razorpay HMAC-SHA256 payment signature & marks order paid
router.post('/verify', protect, authorize('customer'), async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = req.body;
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !orderId) {
      return res.status(400).json({ message: 'Missing payment verification parameters' });
    }

    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
      return res.status(503).json({ message: 'Razorpay verification secret unavailable' });
    }

    const expectedHex = crypto
      .createHmac('sha256', secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const sigBuf = Buffer.from(razorpay_signature, 'utf8');
    const expBuf = Buffer.from(expectedHex, 'utf8');
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return res.status(400).json({ verified: false, message: 'Payment signature verification failed' });
    }

    const orderDoc = await Order.findById(orderId);
    if (!orderDoc) return res.status(404).json({ message: 'Order not found' });
    if (orderDoc.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    orderDoc.payment = {
      method: 'razorpay',
      status: 'paid',
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
      amountPaid: orderDoc.price,
      paidAt: new Date(),
    };
    orderDoc.progressLog.push({
      status: orderDoc.status || 'Pending',
      note: `Online payment verified via Razorpay (${razorpay_payment_id})`,
    });
    await orderDoc.save();

    // Send verified payment + order confirmation email non-blockingly
    const tailorDoc = await Tailor.findById(orderDoc.tailor).populate('user', 'name email');
    sendOrderConfirmationEmail({
      customerEmail: req.user.email,
      customerName: req.user.name,
      tailorEmail: tailorDoc?.user?.email,
      tailorName: tailorDoc?.user?.name,
      order: orderDoc,
    }).catch((e) => console.warn('Email notify skipped:', e.message));

    res.json({
      verified: true,
      message: 'Payment verified and order confirmed!',
      order: orderDoc,
    });
  } catch (err) {
    console.error('Razorpay verify error:', err);
    res.status(500).json({ message: 'Payment verification error', error: err.message });
  }
});

module.exports = router;
