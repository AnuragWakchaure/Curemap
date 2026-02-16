import pandas as pd
import numpy as np
import torch
import torch.nn as nn

print("Loading CCLE and model metadata...")

# -------------------------
# Load datasets
# -------------------------
ccle = pd.read_csv("../data/CCLE_expression_full.csv")
model_meta = pd.read_csv("../data/Model.csv")

# Rename ID column
ccle = ccle.rename(columns={"Unnamed: 0": "ModelID"})

# Merge to get cell line names
ccle = ccle.merge(
    model_meta[["ModelID", "StrippedCellLineName"]],
    on="ModelID",
    how="left"
)

# Remove rows without mapping
ccle = ccle.dropna(subset=["StrippedCellLineName"])

print("CCLE shape:", ccle.shape)

# -------------------------
# Extract gene matrix
# -------------------------
gene_data = ccle.iloc[:, 1:-1].astype(np.float32)
print("Gene matrix shape:", gene_data.shape)

# -------------------------
# Define SAME Autoencoder architecture as training
# -------------------------
class Autoencoder(nn.Module):
    def __init__(self, input_dim, latent_dim=50):
        super().__init__()
        self.encoder = nn.Sequential(
            nn.Linear(input_dim, 512),
            nn.ReLU(),
            nn.Linear(512, 128),
            nn.ReLU(),
            nn.Linear(128, latent_dim)
        )
        self.decoder = nn.Sequential(
            nn.Linear(latent_dim, 128),
            nn.ReLU(),
            nn.Linear(128, 512),
            nn.ReLU(),
            nn.Linear(512, input_dim)
        )

    def forward(self, x):
        encoded = self.encoder(x)
        decoded = self.decoder(encoded)
        return encoded, decoded


# -------------------------
# Load trained autoencoder
# -------------------------
input_dim = gene_data.shape[1]
model = Autoencoder(input_dim)

model.load_state_dict(torch.load("../data/autoencoder.pth"))
model.eval()

print("Extracting latent features...")

# -------------------------
# Convert to tensor
# -------------------------
X = torch.tensor(gene_data.values)

# Extract encoded (latent) features
with torch.no_grad():
    encoded, _ = model(X)
    latent = encoded.numpy()

# -------------------------
# Save latent features
# -------------------------
latent_df = pd.DataFrame(latent)
latent_df["CELL_LINE_NAME"] = ccle["StrippedCellLineName"].values

latent_df.to_csv("../data/latent_features.csv", index=False)

print("Latent features saved successfully.")
print("Final Shape:", latent_df.shape)