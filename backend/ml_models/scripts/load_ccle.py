import pandas as pd

ccle = pd.read_csv("../data/CCLE_expression_full.csv")

print("CCLE Loaded Successfully")
print("Shape:", ccle.shape)

print("\nFirst 5 column names:")
print(ccle.columns[:5])

print("\nFirst 5 rows:")
print(ccle.head())