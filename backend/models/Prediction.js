const mongoose = require('mongoose');

const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  
  // --- 1. INPUT VECTORS (What you fed the model) ---
  inputs: {
    // Clinical Vector (Context)
    clinical: {
      age: Number,
      gender: { type: String, enum: ['0', '1'] }, // 0: Female, 1: Male
      tumor_stage: String
    },
    // Drug Vector (Target)
    drug: {
      name: String, // e.g., "Cisplatin"
      smiles: String // Chemical Fingerprint (Innovation: Drug Repurposing)
    },
    // Omics Vector (Source)
    datasetId: { type: mongoose.Schema.Types.ObjectId, ref: 'Dataset' }, // Link to the gene file
    datasetName: String // Snapshot of name for history
  },

  // --- 2. DEEP LEARNING OUTPUTS (The "Engineering") ---
  // This array stores the 50 features your Autoencoder extracted.
  // Show this in your database to prove you didn't just use standard PCA.
  latentFeatures: [Number], 

  // --- 3. PREDICTION RESULT ---
  result: {
    label: { type: String, enum: ['Sensitive', 'Resistant'] },
    prob: Number // Confidence score (0.0 to 1.0)
  },

  // --- 4. EXPLAINABILITY (SHAP) ---
  // Stores feature importance (e.g., { "Gene_TP53": 0.45, "Age": -0.12 })
  explainability: { type: Map, of: Number },

  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Prediction', schema);