import pandas as pd
import numpy as np
import joblib
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.metrics import confusion_matrix, classification_report, accuracy_score
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, MultiLabelBinarizer, StandardScaler
import os

print("=" * 60)
print("Generating Confusion Matrix for Career Prediction Model")
print("=" * 60)

# === Step 1: Load Model and Encoders ===
print("\n1. Loading model and encoders...")
try:
    model = joblib.load('xgboost_model.pkl')
    if hasattr(model, 'use_label_encoder'):
        model.use_label_encoder = False
    scaler = joblib.load('feature_scaler.pkl')
    mlb_skills = joblib.load('skills_mlb.pkl')
    mlb_projects = joblib.load('projects_mlb.pkl')
    le_gpa = joblib.load('gpa_category_encoder.pkl')
    le_gender = joblib.load('gender_encoder.pkl')
    le_personality = joblib.load('personality_type_encoder.pkl')
    le_dna = joblib.load('dna_cognitive_trait_encoder.pkl')
    le_emotion = joblib.load('emotional_reaction_encoder.pkl')
    le_target = joblib.load('target_label_encoder.pkl')
    print("✅ All models and encoders loaded successfully!")
except Exception as e:
    print(f"❌ Error loading models: {e}")
    exit(1)

# === Step 2: Load Dataset ===
print("\n2. Loading dataset...")
dataset_file = "career_prediction_tech_dataset_500mb.csv"
if not os.path.exists(dataset_file):
    print(f"❌ Dataset file '{dataset_file}' not found!")
    print("Please ensure the dataset file exists in the current directory.")
    exit(1)

df = pd.read_csv(dataset_file)
print(f"✅ Dataset loaded: {len(df)} records")

# === Step 3: Preprocess Data ===
print("\n3. Preprocessing data...")

# Feature engineering
df['GPA_Category'] = pd.cut(df['GPA'], 
                           bins=[0, 2.5, 3.0, 3.5, 4.0],
                           labels=['Low', 'Below Average', 'Above Average', 'High'])
df['Skill_Count'] = df['Skills'].str.count(',') + 1
df['Project_Count'] = df['Projects'].str.count(',') + 1

# Encode categorical features
df['Gender'] = le_gender.transform(df['Gender'])
df['Personality Type'] = le_personality.transform(df['Personality Type'])
df['DNA Cognitive Trait'] = le_dna.transform(df['DNA Cognitive Trait'])
df['Emotional Reaction'] = le_emotion.transform(df['Emotional Reaction'])
df['GPA_Category'] = le_gpa.transform(df['GPA_Category'])

# Encode skills and projects
skills_encoded = mlb_skills.transform(df['Skills'].str.split(', '))
projects_encoded = mlb_projects.transform(df['Projects'].str.split(', '))

# Combine features
X = np.hstack([
    df[['Gender', 'GPA', 'GPA_Category', 'Skill_Count', 'Project_Count', 
        'Internship Count', 'Personality Type', 'DNA Cognitive Trait', 
        'Emotional Reaction']].values,
    skills_encoded,
    projects_encoded
])

# Encode target
y = le_target.transform(df['Target Career'])

# === Step 4: Split Data (same as training) ===
print("\n4. Splitting data into train/test sets...")
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)
print(f"✅ Train set: {len(X_train)} samples")
print(f"✅ Test set: {len(X_test)} samples")

# === Step 5: Scale Features ===
print("\n5. Scaling features...")
X_test_scaled = scaler.transform(X_test)
print("✅ Features scaled")

# === Step 6: Make Predictions ===
print("\n6. Making predictions on test set...")
y_pred = model.predict(X_test_scaled)
print("✅ Predictions completed")

# === Step 7: Calculate Metrics ===
print("\n7. Calculating metrics...")
accuracy = accuracy_score(y_test, y_pred)
print(f"✅ Test Accuracy: {accuracy:.4f} ({accuracy*100:.2f}%)")

# === Step 8: Generate Confusion Matrix ===
print("\n8. Generating confusion matrix...")
cm = confusion_matrix(y_test, y_pred)
career_labels = le_target.classes_

# === Step 9: Create Visualization ===
print("\n9. Creating confusion matrix visualization...")

# Set style
plt.style.use('default')
sns.set_palette("husl")

# Create figure with appropriate size
fig, ax = plt.subplots(figsize=(16, 12))

# Create heatmap
sns.heatmap(cm, 
            annot=True, 
            fmt='d', 
            cmap='Blues',
            xticklabels=career_labels,
            yticklabels=career_labels,
            cbar_kws={'label': 'Count'},
            ax=ax,
            linewidths=0.5,
            linecolor='gray')

# Customize plot
ax.set_title('Confusion Matrix - Career Prediction Model', 
             fontsize=18, fontweight='bold', pad=20)
ax.set_xlabel('Predicted Career', fontsize=14, fontweight='bold')
ax.set_ylabel('Actual Career', fontsize=14, fontweight='bold')

# Rotate labels for better readability
plt.xticks(rotation=45, ha='right', fontsize=10)
plt.yticks(rotation=0, fontsize=10)

# Add accuracy text
textstr = f'Test Accuracy: {accuracy:.4f} ({accuracy*100:.2f}%)'
props = dict(boxstyle='round', facecolor='wheat', alpha=0.5)
ax.text(0.02, 0.98, textstr, transform=ax.transAxes, fontsize=12,
        verticalalignment='top', bbox=props, fontweight='bold')

plt.tight_layout()

# === Step 10: Save Image ===
output_file = 'confusion_matrix.png'
print(f"\n10. Saving confusion matrix to '{output_file}'...")
plt.savefig(output_file, dpi=300, bbox_inches='tight', facecolor='white')
plt.close()
print(f"✅ Confusion matrix saved successfully!")

# === Step 11: Generate Classification Report ===
print("\n11. Generating classification report...")
report = classification_report(y_test, y_pred, target_names=career_labels, output_dict=True)
report_df = pd.DataFrame(report).transpose()
report_file = 'classification_report.csv'
report_df.to_csv(report_file)
print(f"✅ Classification report saved to '{report_file}'")

# === Step 12: Print Summary ===
print("\n" + "=" * 60)
print("SUMMARY")
print("=" * 60)
print(f"Model: XGBoost Classifier")
print(f"Test Samples: {len(X_test)}")
print(f"Number of Classes: {len(career_labels)}")
print(f"Test Accuracy: {accuracy:.4f} ({accuracy*100:.2f}%)")
print(f"\nOutput Files:")
print(f"  - {output_file} (Confusion Matrix Image)")
print(f"  - {report_file} (Classification Report)")
print("\n✅ Confusion matrix generation completed successfully!")
print("=" * 60)

