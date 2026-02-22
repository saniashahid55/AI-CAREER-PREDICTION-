import pandas as pd
import joblib
import numpy as np

# Load the test data
print("Loading test data...")
test_df = pd.read_csv('test_dataset.csv')

# Load the model and encoders
print("\nLoading model and encoders...")
model = joblib.load('xgboost_model.pkl')
scaler = joblib.load('feature_scaler.pkl')
mlb_skills = joblib.load('skills_mlb.pkl')
mlb_projects = joblib.load('projects_mlb.pkl')

# Print dataset info
print("\nTest Dataset Info:")
print(f"Number of records: {len(test_df)}")
print("\nColumns:", test_df.columns.tolist())

# Analyze skills and projects
print("\nAnalyzing skills and projects...")
all_skills = set()
all_projects = set()

for skills in test_df['Skills'].str.split(', '):
    all_skills.update(skills)
for projects in test_df['Projects'].str.split(', '):
    all_projects.update(projects)

print(f"\nNumber of unique skills in test data: {len(all_skills)}")
print(f"Number of unique projects in test data: {len(all_projects)}")

# Compare with model's expected features
print("\nModel Feature Analysis:")
print(f"Number of features expected by scaler: {scaler.n_features_in_}")
print(f"Number of skills in model: {len(mlb_skills.classes_)}")
print(f"Number of projects in model: {len(mlb_projects.classes_)}")

# Print sample of skills and projects that are in test data but not in model
model_skills = set(mlb_skills.classes_)
model_projects = set(mlb_projects.classes_)

missing_skills = all_skills - model_skills
missing_projects = all_projects - model_projects

print("\nSkills in test data but not in model:")
print(sorted(list(missing_skills)))

print("\nProjects in test data but not in model:")
print(sorted(list(missing_projects)))

# Print first row as sample
print("\nFirst row sample:")
print(test_df.iloc[0].to_dict()) 