import json
import joblib
import torch
import torch.nn as nn
import pandas as pd
import numpy as np
import sys

# -----------------------------
# Load Models
# -----------------------------
rf_model = joblib.load("ml_models/data/final_model.pkl")

class Autoencoder(nn.Module):
    def __init__(self, input_dim=53970, latent_dim=50):
        super(Autoencoder, self).__init__()
        self.encoder = nn.Sequential(
            nn.Linear(input_dim, 512),
            nn.ReLU(),
            nn.BatchNorm1d(512),
            nn.Linear(512, 256),
            nn.ReLU(),
            nn.Linear(256, latent_dim),
            nn.Tanh()
        )

    def forward(self, x):
        return self.encoder(x)

autoencoder = Autoencoder()
autoencoder.load_state_dict(torch.load("ml_models/data/autoencoder.pth"))
autoencoder.eval()

# -----------------------------
# Parse Arguments
# -----------------------------
input_json = json.loads(sys.argv[1])

age = float(input_json["age"])
gender = float(input_json["gender"])
tumor_stage = float(input_json["tumor_stage"])
drug_id = float(input_json["drug_id"])
omics_path = input_json["omics_path"]

# -----------------------------
# Process Omics File
# -----------------------------
omics_df = pd.read_csv(omics_path)

gene_matrix = omics_df.iloc[:, 1:].values.astype(np.float32)

X_tensor = torch.tensor(gene_matrix)

with torch.no_grad():
    latent = autoencoder(X_tensor).numpy()

# Take first row (single patient)
latent_vector = latent[0]

# -----------------------------
# Build Feature Vector
# -----------------------------
features = np.append(latent_vector, drug_id)
features = features.reshape(1, -1)

# -----------------------------
# Prediction
# -----------------------------
prob = rf_model.predict_proba(features)[0][1]
label = "Sensitive" if prob >= 0.5 else "Resistant"

# -----------------------------
# Dummy SHAP (Replace Later)
# -----------------------------
shap_values = {
    "Gene_TP53": 0.45,
    "Age": -0.12,
    "Drug_Structure": 0.33,
    "Gene_EGFR": -0.2
}

# -----------------------------
# Output JSON
# -----------------------------
output = {
    "label": label,
    "prob": float(prob),
    "shap": shap_values
}

print(json.dumps(output))