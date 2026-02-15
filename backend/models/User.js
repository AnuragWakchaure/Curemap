// backend/models/User.js
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  // core
  email: { type: String, required: true, unique: true, index: true },
  passwordHash: { type: String }, // if you support local auth
  googleId: { type: String, index: true },

  // display
  name: { type: String }, // full name convenience
  firstName: { type: String },
  lastName: { type: String },
  avatar: { type: String }, // url or base64 string

  // profile details
  institution: { type: String },
  bio: { type: String },

  // contact
  phone: { type: String },

  // address block
  country: { type: String },
  city: { type: String },
  postalCode: { type: String },
 

  // created/updated
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

// update updatedAt automatically
userSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  // keep name in sync with parts if missing
  if (!this.name && (this.firstName || this.lastName)) {
    this.name = `${this.firstName || ''}${this.firstName && this.lastName ? ' ' : ''}${this.lastName || ''}`.trim();
  }
  next();
});

module.exports = mongoose.model('User', userSchema);
