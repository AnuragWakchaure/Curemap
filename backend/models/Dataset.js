const mongoose = require('mongoose');

const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  // --- File Metadata ---
  filename: { type: String, required: true }, // System generated name (e.g., uuid-123.csv)
  originalName: { type: String, required: true }, // User friendly name (e.g., "Lung Cancer Batch 1")
  path: { type: String, required: true }, // VITAL: Path to file for Python script
  
  // --- Stats for Dashboard ---
  size: Number, // File size in bytes
  rowCount: { type: Number, default: 0 }, // Number of patients in the file
  columns: [String], // Store gene names if needed
  
  description: String,
  uploadedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Dataset', schema);