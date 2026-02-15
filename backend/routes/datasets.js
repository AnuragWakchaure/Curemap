const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const auth = require('../middleware/auth'); // Ensure you have this
const Dataset = require('../models/Dataset');

// Configure storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + '_' + file.originalname)
});

const upload = multer({ storage });
const router = express.Router();

// --- UPLOAD ROUTE ---
router.post('/upload', auth, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    // 1. Read file to get Metadata (Row count & Columns)
    const filePath = req.file.path;
    const fileContent = fs.readFileSync(filePath, 'utf8');
    const rows = fileContent.split(/\r?\n/);
    
    // Calculate row count (excluding header and empty lines)
    const rowCount = rows.filter(r => r.trim().length > 0).length - 1;
    
    // Get column names from header
    const header = rows[0];
    const columns = header ? header.split(',').map(s => s.trim()) : [];

    // 2. Save to Database
    const ds = await Dataset.create({
      user: req.user.userId, // Matches your auth middleware
      filename: req.file.filename,
      // Use name sent from Frontend, or fallback to filename
      originalName: req.body.originalName || req.file.originalname,
      path: filePath,      // CRITICAL: Saved for Python script access
      size: req.file.size,
      rowCount: rowCount,  // CRITICAL: For Dashboard stats
      columns: columns
    });

    res.json(ds);

  } catch (e) {
    console.error("Upload Error:", e);
    res.status(500).json({ message: e.message });
  }
});

// --- LIST ROUTE ---
router.get('/', auth, async (req, res) => {
  try {
    const list = await Dataset.find({ user: req.user.userId }).sort({ uploadedAt: -1 });
    res.json(list);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

module.exports = router;