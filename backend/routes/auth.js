const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User.js');
const router = express.Router();
const passport = require('passport');

// GET /api/user/me  (protected)
const auth = require('../middleware/auth');
// inside router (use same router or create new)
router.get('/me', auth, async (req,res) => {
  const User = require('../models/User');
  const u = await User.findById(req.user.userId).select('-passwordHash');
  res.json(u);
});


// register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, institution } = req.body;
    if(!email || !password) return res.status(400).json({ message: 'Missing' });
    const exists = await User.findOne({ email });
    if(exists) return res.status(400).json({ message: 'User exists' });
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    const u = await User.create({ name, email, passwordHash, institution });
    const token = jwt.sign({ userId: u._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: u._id, name: u.name, email: u.email }});
  } catch(e) { res.status(500).json({ message: e.message }); }
});

// login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const u = await User.findOne({ email });
    if(!u) return res.status(400).json({ message: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, u.passwordHash);
    if(!ok) return res.status(400).json({ message: 'Invalid credentials' });
    const token = jwt.sign({ userId: u._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: u._id, name: u.name, email: u.email }});
  } catch(e) { res.status(500).json({ message: e.message }); }
});

const FRONTEND = process.env.FRONTEND_URL || 'http://localhost:5173';

// Start OAuth flow
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

// Google OAuth callback
router.get('/google/callback',
  passport.authenticate('google', { failureRedirect: `${FRONTEND}/login` }),
  (req, res) => {
    // user is available on req.user
    const user = req.user;
    // create JWT
    const token = jwt.sign({
      id: user._id,
      email: user.email,
      name: user.name
    }, process.env.JWT_SECRET, { expiresIn: '7d' });
    return res.redirect(`${FRONTEND}/auth/success?token=${token}`);
  });
module.exports = router;
