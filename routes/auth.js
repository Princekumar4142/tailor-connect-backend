const express = require('express');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Tailor = require('../models/Tailor');
const EmailOtp = require('../models/EmailOtp');
const { protect } = require('../middleware/auth');
const { sendRegistrationOtpEmail, sendWelcomeEmail } = require('../utils/mailer');

const router = express.Router();

const OTP_SECRET = () => process.env.JWT_SECRET || 'tc-otp-fallback-secret';

const hashOtp = (email, otp) =>
  crypto
    .createHmac('sha256', OTP_SECRET())
    .update(`${String(email || '').toLowerCase().trim()}:${String(otp || '').trim()}`)
    .digest('hex');

const safeEqualHex = (hexA, hexB) => {
  try {
    const a = Buffer.from(hexA, 'hex');
    const b = Buffer.from(hexB, 'hex');
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
};

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  address: user.address,
  avatar: user.avatar,
  emailVerified: Boolean(user.emailVerified),
});

// @route  POST /api/auth/send-otp
// @desc   Generate & deliver 6-digit email verification OTP prior to registration
router.post(
  '/send-otp',
  [body('email').isEmail().withMessage('Valid email is required')],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0]?.msg || 'Valid email is required' });
    }

    try {
      const email = req.body.email.toLowerCase().trim();
      const name = String(req.body.name || '').trim();

      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ message: 'Email is already registered. Please sign in instead.' });
      }

      const prevOtp = await EmailOtp.findOne({ email });
      if (prevOtp?.lastSentAt && Date.now() - new Date(prevOtp.lastSentAt).getTime() < 25000) {
        const waitSec = Math.ceil((25000 - (Date.now() - new Date(prevOtp.lastSentAt).getTime())) / 1000);
        return res.status(429).json({ message: `Please wait ${waitSec}s before requesting a new OTP.` });
      }

      const otp = String(crypto.randomInt(100000, 1000000));
      const mailRes = await sendRegistrationOtpEmail({ email, name, otp });
      if (!mailRes?.sent) {
        return res.status(502).json({
          message: 'Could not send verification email right now. Please verify your email address or try again.',
        });
      }

      await EmailOtp.findOneAndUpdate(
        { email },
        {
          otpHash: hashOtp(email, otp),
          attempts: 0,
          verified: false,
          lastSentAt: new Date(),
          expiresAt: new Date(Date.now() + 10 * 60 * 1000),
        },
        { upsert: true, new: true }
      );

      res.json({
        message: '6-digit verification code sent to your email',
        expiresInSeconds: 600,
      });
    } catch (err) {
      res.status(500).json({ message: 'Error dispatching OTP email', error: err.message });
    }
  }
);

// @route  POST /api/auth/verify-otp
// @desc   Verify email OTP and issue short-lived registration verification token
router.post(
  '/verify-otp',
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('otp').trim().isLength({ min: 6, max: 6 }).withMessage('Enter the 6-digit verification code'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0]?.msg || 'Invalid verification payload' });
    }

    try {
      const email = req.body.email.toLowerCase().trim();
      const otp = String(req.body.otp).trim();

      const record = await EmailOtp.findOne({ email });
      if (!record || record.expiresAt < new Date()) {
        return res.status(400).json({ message: 'Verification OTP expired or not requested. Please resend OTP.' });
      }
      if (record.attempts >= 5) {
        return res.status(429).json({ message: 'Too many wrong attempts. Please request a fresh OTP.' });
      }

      if (!safeEqualHex(hashOtp(email, otp), record.otpHash)) {
        record.attempts += 1;
        await record.save();
        return res.status(400).json({ message: 'Invalid verification code. Please check your inbox.' });
      }

      record.verified = true;
      await record.save();

      const verificationToken = jwt.sign(
        { purpose: 'email_otp_verify', email },
        OTP_SECRET(),
        { expiresIn: '15m' }
      );

      res.json({ verified: true, verificationToken, message: 'Email verified successfully' });
    } catch (err) {
      res.status(500).json({ message: 'OTP verification failed', error: err.message });
    }
  }
);

// @route  POST /api/auth/register
// @desc   Register a customer or tailor (strictly requires verified Email OTP)
router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('role').isIn(['customer', 'tailor']).withMessage('Role must be customer or tailor'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0]?.msg, errors: errors.array() });
    }

    try {
      const { name, password, role, phone, address, otp, verificationToken } = req.body;
      const email = req.body.email.toLowerCase().trim();

      const existing = await User.findOne({ email });
      if (existing) {
        return res.status(400).json({ message: 'Email already registered' });
      }

      // Enforce Email OTP verification prior to creating account
      const otpRecord = await EmailOtp.findOne({ email });
      if (!otpRecord || otpRecord.expiresAt < new Date()) {
        return res.status(400).json({ message: 'Please verify your email with a valid 6-digit OTP first.' });
      }

      let emailProofValid = false;
      if (verificationToken) {
        try {
          const decoded = jwt.verify(verificationToken, OTP_SECRET());
          if (decoded?.purpose === 'email_otp_verify' && decoded?.email === email && otpRecord.verified) {
            emailProofValid = true;
          }
        } catch {
          emailProofValid = false;
        }
      } else if (otp) {
        if (otpRecord.attempts >= 5) {
          return res.status(429).json({ message: 'Too many invalid OTP attempts. Please request a new OTP.' });
        }
        if (safeEqualHex(hashOtp(email, otp), otpRecord.otpHash)) {
          emailProofValid = true;
        } else {
          otpRecord.attempts += 1;
          await otpRecord.save();
        }
      }

      if (!emailProofValid) {
        return res.status(400).json({ message: 'Invalid or unverified Email OTP. Please check your verification code.' });
      }

      const user = await User.create({
        name,
        email,
        password,
        role,
        phone,
        address,
        emailVerified: true,
      });

      await EmailOtp.deleteOne({ email }).catch(() => {});

      // Auto-create a bare Tailor profile so tailors can immediately be listed & edited
      if (role === 'tailor') {
        await Tailor.create({ user: user._id, servicesOffered: [], skills: [] });
      }

      sendWelcomeEmail({ name: user.name, email: user.email, role: user.role }).catch(() => {});

      const token = signToken(user._id);
      res.status(201).json({ token, user: sanitizeUser(user) });
    } catch (err) {
      res.status(500).json({ message: 'Server error during registration', error: err.message });
    }
  }
);

// @route  POST /api/auth/login
router.post(
  '/login',
  [body('email').isEmail(), body('password').notEmpty()],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const email = req.body.email.toLowerCase().trim();
      const { password } = req.body;
      const user = await User.findOne({ email }).select('+password');
      if (!user || !(await user.comparePassword(password))) {
        return res.status(401).json({ message: 'Invalid email or password' });
      }

      const token = signToken(user._id);
      res.json({ token, user: sanitizeUser(user) });
    } catch (err) {
      res.status(500).json({ message: 'Server error during login', error: err.message });
    }
  }
);

// @route  GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

module.exports = router;
