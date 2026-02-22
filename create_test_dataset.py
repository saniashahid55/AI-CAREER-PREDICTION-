import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split

# Load the original dataset
print("Loading original dataset...")
df = pd.read_csv("career_prediction_tech_dataset_500mb.csv")

# Split the data into training (80%) and test (20%) sets
# Using stratify to ensure balanced distribution of careers
print("\nSplitting data into training and test sets...")
train_df, test_df = train_test_split(
    df, 
    test_size=0.2,  # 20% for testing
    random_state=42,
    stratify=df['Target Career']  # Ensure balanced career distribution
)

# Save the test set
test_file = "test_dataset.csv"
test_df.to_csv(test_file, index=False)

# Print dataset information
print(f"\nDataset split complete:")
print(f"Training set size: {len(train_df):,} records")
print(f"Test set size: {len(test_df):,} records")

print("\nCareer distribution in test set:")
print(test_df['Target Career'].value_counts(normalize=True).round(3))

print(f"\n✅ Test dataset saved as {test_file}")
print("\nYou can now use this test dataset with test_model.py to evaluate the model's performance.") 