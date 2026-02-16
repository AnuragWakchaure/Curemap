import pandas as pd

gdsc = pd.read_csv("../data/GDSC2-dataset.csv")

# Keep only important columns
gdsc_clean = gdsc[[
    "CELL_LINE_NAME",
    "DRUG_ID",
    "DRUG_NAME",
    "LN_IC50"
]]

# Drop missing values
gdsc_clean = gdsc_clean.dropna()

print("Cleaned GDSC shape:", gdsc_clean.shape)

gdsc_clean.to_csv("../data/gdsc_clean.csv", index=False)

print("Saved gdsc_clean.csv")