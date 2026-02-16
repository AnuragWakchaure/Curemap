import pandas as pd
import numpy as np
import joblib

from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, f1_score, roc_auc_score, classification_report

print("Loading final ML dataset...")

# ---------------------------------------------------
# Load dataset
# ---------------------------------------------------
df = pd.read_csv("../data/final_ml_dataset.csv")

print("Dataset shape:", df.shape)

# ---------------------------------------------------
# Feature Engineering
# ---------------------------------------------------
# 50 latent features
latent_columns = df.columns[4:54]

# Build feature matrix
X = df[latent_columns].copy()

# Add DRUG_ID as numerical feature
# (This allows model to distinguish drug effects)
X["DRUG_ID"] = df["DRUG_ID"]

# Target label
y = df["Label"]

print("Final feature shape:", X.shape)

# ---------------------------------------------------
# SPLIT BY CELL LINE (Avoid biological leakage)
# ---------------------------------------------------
cell_lines = df["CELL_LINE_NAME"].unique()

train_cells, test_cells = train_test_split(
    cell_lines,
    test_size=0.2,
    random_state=42
)

train_df = df[df["CELL_LINE_NAME"].isin(train_cells)]
test_df = df[df["CELL_LINE_NAME"].isin(test_cells)]

X_train = train_df[latent_columns].copy()
X_train["DRUG_ID"] = train_df["DRUG_ID"]
y_train = train_df["Label"]

X_test = test_df[latent_columns].copy()
X_test["DRUG_ID"] = test_df["DRUG_ID"]
y_test = test_df["Label"]

print("Training samples:", X_train.shape[0])
print("Testing samples:", X_test.shape[0])

# ---------------------------------------------------
# Train Random Forest
# ---------------------------------------------------
model = RandomForestClassifier(
    n_estimators=300,
    max_depth=20,
    random_state=42,
    n_jobs=-1
)

print("Training model...")
model.fit(X_train, y_train)

# ---------------------------------------------------
# Evaluation
# ---------------------------------------------------
y_pred = model.predict(X_test)
y_prob = model.predict_proba(X_test)[:, 1]

print("\nEvaluation Results:")
print("Accuracy:", accuracy_score(y_test, y_pred))
print("F1 Score:", f1_score(y_test, y_pred))
print("AUC:", roc_auc_score(y_test, y_prob))

print("\nClassification Report:")
print(classification_report(y_test, y_pred))

# ---------------------------------------------------
# Save Model
# ---------------------------------------------------
joblib.dump(model, "../data/final_model.pkl")

print("\nModel saved as final_model.pkl")