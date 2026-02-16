import pandas as pd

print("Loading datasets...")

gdsc = pd.read_csv("../data/gdsc_clean.csv")
latent = pd.read_csv("../data/latent_features.csv")

print("GDSC shape:", gdsc.shape)
print("Latent shape:", latent.shape)

# Merge on cell line name
merged = gdsc.merge(
    latent,
    left_on="CELL_LINE_NAME",
    right_on="CELL_LINE_NAME",
    how="inner"
)

print("Merged shape:", merged.shape)

merged.to_csv("../data/training_dataset.csv", index=False)

print("Saved training_dataset.csv")