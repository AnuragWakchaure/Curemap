import pandas as pd
import numpy as np
import torch
import torch.nn as nn
from torch.utils.data import DataLoader, TensorDataset

print("Loading CCLE data...")

ccle = pd.read_csv("../data/CCLE_expression_full.csv")
model = pd.read_csv("../data/Model.csv")

# Rename ID column
ccle = ccle.rename(columns={"Unnamed: 0": "ModelID"})

# Merge with model metadata
ccle = ccle.merge(
    model[["ModelID", "StrippedCellLineName"]],
    on="ModelID",
    how="left"
)

# Remove rows without mapping
ccle = ccle.dropna(subset=["StrippedCellLineName"])

print("CCLE shape:", ccle.shape)

# Separate genes
gene_data = ccle.iloc[:, 1:-1].astype(np.float32)

print("Gene matrix shape:", gene_data.shape)

# Convert to tensor
X = torch.tensor(gene_data.values)

dataset = TensorDataset(X)
loader = DataLoader(dataset, batch_size=32, shuffle=True)

# Define Autoencoder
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

input_dim = gene_data.shape[1]
model_ae = Autoencoder(input_dim)

optimizer = torch.optim.Adam(model_ae.parameters(), lr=0.001)
criterion = nn.MSELoss()

print("Training Autoencoder...")

for epoch in range(10):
    total_loss = 0
    for batch in loader:
        data = batch[0]
        encoded, decoded = model_ae(data)
        loss = criterion(decoded, data)

        optimizer.zero_grad()
        loss.backward()
        optimizer.step()

        total_loss += loss.item()

    print(f"Epoch {epoch+1}, Loss: {total_loss:.4f}")

torch.save(model_ae.state_dict(), "../data/autoencoder.pth")

print("Autoencoder saved.")