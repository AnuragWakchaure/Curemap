import pandas as pd
import numpy as np

print("Loading training dataset...")

df = pd.read_csv("../data/training_dataset.csv")

print("Dataset shape:", df.shape)

# -----------------------------------
# Create binary label from LN_IC50
# -----------------------------------
median_ic50 = df["LN_IC50"].median()

print("Median LN_IC50:", median_ic50)

df["Label"] = np.where(df["LN_IC50"] <= median_ic50, 1, 0)

print("Label distribution:")
print(df["Label"].value_counts())

# -----------------------------------
# Drop unused columns
# -----------------------------------
df = df.drop(columns=["LN_IC50"])

df.to_csv("../data/final_ml_dataset.csv", index=False)

print("Saved final_ml_dataset.csv")
print("Final shape:", df.shape)