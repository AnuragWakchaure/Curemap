const express = require("express");
const router = express.Router();
const multer = require("multer");
const { spawn } = require("child_process");

// Upload config
const upload = multer({ dest: "uploads/temp/" });

// ----------------------------
// HYBRID ML PREDICTION ROUTE
// ----------------------------
router.post("/predict-hybrid", upload.single("omics_file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Omics file required" });
    }

    const payload = {
      age: req.body.age,
      gender: req.body.gender,
      tumor_stage: req.body.tumor_stage,
      drug_id: req.body.drug_id || 101, // default for now
      omics_path: req.file.path
    };

    // IMPORTANT:
    // Since you are running backend/index.js
    // Path should be relative to backend folder

    const py = spawn("python", [
      "ml_models/inference.py",
      JSON.stringify(payload)
    ]);

    let data = "";
    let errorData = "";

    py.stdout.on("data", (chunk) => {
      data += chunk.toString();
    });

    py.stderr.on("data", (chunk) => {
      errorData += chunk.toString();
    });

    py.on("close", (code) => {
      if (code !== 0) {
        console.error("Python Error:", errorData);
        return res.status(500).json({ error: "ML prediction failed" });
      }

      try {
        const result = JSON.parse(data);
        res.json(result);
      } catch (err) {
        console.error("JSON Parse Error:", err);
        res.status(500).json({ error: "Invalid ML response" });
      }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;