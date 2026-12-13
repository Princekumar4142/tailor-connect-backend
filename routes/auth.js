const express = require('express');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const Tailor = require('../models/Tailor');
const { protect } = require('../middleware/auth');
const { sendWelcomeEmail } = require('../utils/mailer');

const router = express.Router();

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
});

// @route  POST /api/auth/register
// @desc   Register a customer or tailor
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
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const { name, email, password, role, phone, address } = req.body;

      const existing = await User.findOne({ email });
      if (existing) {
        return res.status(400).json({ message: 'Email already registered' });
      }

      const user = await User.create({ name, email, password, role, phone, address });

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

// @route  POST /api/auth/google
// @desc   Sign in / Sign up using Google Identity token (credential) or OAuth code
router.post('/google', async (req, res) => {
  try {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    if (!clientId) {
      return res.status(503).json({ message: 'Google OAuth Client ID is not configured' });
    }

    const { credential, code, redirectUri, role } = req.body;
    if (!credential && !code) {
      return res.status(400).json({ message: 'Google credential token or code is required' });
    }

    const oauthClient = new OAuth2Client(clientId, clientSecret, redirectUri || 'postmessage');
    let idToken = credential;
    if (!idToken && code) {
      const { tokens } = await oauthClient.getToken(code);
      idToken = tokens?.id_token;
    }

    const ticket = await oauthClient.verifyIdToken({
      idToken,
      audience: clientId,
    });
    const payload = ticket.getPayload();
    if (!payload?.email) {
      return res.status(400).json({ message: 'Google account did not supply an email address' });
    }

    const email = payload.email.toLowerCase();
    let user = await User.findOne({ email });
    let isNew = false;

    if (!user) {
      isNew = true;
      const requestedRole = role === 'tailor' ? 'tailor' : 'customer';
      user = await User.create({
        name: payload.name || email.split('@')[0],
        email,
        googleId: payload.sub,
        authProvider: 'google',
        avatar: payload.picture || '',
        role: requestedRole,
        address: { city: 'Patna', state: 'Bihar' },
      });

      if (requestedRole === 'tailor') {
        await Tailor.create({ user: user._id, servicesOffered: [], skills: [] });
      }
    } else if (!user.googleId || (!user.avatar && payload.picture)) {
      user.googleId = user.googleId || payload.sub;
      if (!user.avatar && payload.picture) user.avatar = payload.picture;
      await user.save();
    }

    if (isNew) {
      sendWelcomeEmail({ name: user.name, email: user.email, role: user.role }).catch(() => {});
    }

    const token = signToken(user._id);
    res.json({ token, user: sanitizeUser(user), isNew });
  } catch (err) {
    console.error('Google auth error:', err.message);
    res.status(401).json({ message: 'Google authentication failed', error: err.message });
  }
});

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
      const { email, password } = req.body;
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
