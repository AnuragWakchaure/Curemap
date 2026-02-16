import pandas as pd
import numpy as np

print("Loading datasets...")

gdsc = pd.read_csv("../data/gdsc_clean.csv")
ccle = pd.read_csv("../data/CCLE_expression_full.csv")
model = pd.read_csv("../data/Model.csv")

# Rename CCLE ID column
ccle = ccle.rename(columns={"Unnamed: 0": "ModelID"})

# Map ModelID → CellLineName
ccle = ccle.merge(
    model[["ModelID", "StrippedCellLineName"]],
    on="ModelID",
    how="left"
)

print("Filtering CCLE to only GDSC cell lines...")

# Keep only cell lines present in GDSC
gdsc_cell_lines = set(gdsc["CELL_LINE_NAME"].unique())
ccle = ccle[ccle["StrippedCellLineName"].isin(gdsc_cell_lines)]

print("Filtered CCLE shape:", ccle.shape)

# Convert gene features to float32 to reduce memory
gene_columns = ccle.columns[1:-1]  # skip ModelID and StrippedCellLineName
ccle[gene_columns] = ccle[gene_columns].astype(np.float32)

print("Applying variance filtering...")

# Remove low variance genes
variances = ccle[gene_columns].var()
high_var_genes = variances[variances > 0.01].index

ccle_reduced = ccle[["StrippedCellLineName"] + list(high_var_genes)]

print("Reduced CCLE shape:", ccle_reduced.shape)

print("Now merging with GDSC...")

final = gdsc.merge(
    ccle_reduced,
    left_on="CELL_LINE_NAME",
    right_on="StrippedCellLineName",
    how="inner"
)

print("Final merged shape:", final.shape)

final.to_csv("../data/final_training_dataset.csv", index=False)

print("Saved final_training_dataset.csv")