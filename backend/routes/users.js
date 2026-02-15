// backend/routes/users.js
const express = require('express');
const router = express.Router();
const User = require('../models/User');
const authJwt = require('../middleware/authJwt'); // middleware that sets req.user

// get current user's profile
router.get('/me', authJwt, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).lean();
    if (!user) return res.status(404).json({ message: 'User not found' });
    // send only safe fields
    const { passwordHash, ...safe } = user;
    res.json(safe);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// update current user's profile
router.put('/me', authJwt, async (req, res) => {
  try {
    const updates = {
      name: req.body.name,
      firstName: req.body.firstName,
      lastName: req.body.lastName,
      avatar: req.body.avatar,
      institution: req.body.institution,
      bio: req.body.bio,
      phone: req.body.phone,
      country: req.body.country,
      city: req.body.city,
      postalCode: req.body.postalCode,
      taxId: req.body.taxId,
      updatedAt: Date.now(),
    };

    // remove undefined fields so they don't overwrite
    Object.keys(updates).forEach((k) => updates[k] === undefined && delete updates[k]);

    const user = await User.findByIdAndUpdate(req.user.id, updates, { new: true }).lean();
    if (!user) return res.status(404).json({ message: 'User not found' });

    const { passwordHash, ...safe } = user;
    res.json(safe);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Unable to update profile' });
  }
});

module.exports = router;
