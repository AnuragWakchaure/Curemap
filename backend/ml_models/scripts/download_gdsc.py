from tdc.multi_pred import DrugResponse
import os

os.makedirs("../data", exist_ok=True)

print("Downloading GDSC2 dataset...")

data = DrugResponse(name='GDSC2')
split = data.get_split()

split['train'].to_csv("../data/gdsc_train.csv", index=False)
split['valid'].to_csv("../data/gdsc_valid.csv", index=False)
split['test'].to_csv("../data/gdsc_test.csv", index=False)

print("GDSC2 Download Complete.")