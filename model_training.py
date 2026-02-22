import pandas as pd
import numpy as np
import joblib
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, MultiLabelBinarizer, StandardScaler
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report
from xgboost import XGBClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.svm import SVC
from sklearn.naive_bayes import GaussianNB
from sklearn.neighbors import KNeighborsClassifier
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import GradientBoostingClassifier
import matplotlib.pyplot as plt
import seaborn as sns

# === Step 1: Load Dataset ===
print("Loading dataset...")
df = pd.read_csv("career_prediction_tech_dataset_500mb.csv")

# Print dataset info
print("\nDataset Info:")
print(f"Number of records: {len(df)}")
print(f"Number of features: {len(df.columns)}")
print("\nTarget Career Distribution:")
print(df['Target Career'].value_counts(normalize=True).round(3))

# === Step 2: Feature Engineering ===
print("\nPerforming feature engineering...")

# Convert GPA to categorical bins
df['GPA_Category'] = pd.cut(df['GPA'], 
                           bins=[0, 2.5, 3.0, 3.5, 4.0],
                           labels=['Low', 'Below Average', 'Above Average', 'High'])

# Create skill count feature
df['Skill_Count'] = df['Skills'].str.count(',') + 1

# Create project count feature
df['Project_Count'] = df['Projects'].str.count(',') + 1

# === Step 3: Encode Categorical Columns ===
print("Encoding categorical features...")
encoders = {}

# Encode GPA Category
le_gpa = LabelEncoder()
df['GPA_Category'] = le_gpa.fit_transform(df['GPA_Category'])
encoders['GPA_Category'] = le_gpa
joblib.dump(le_gpa, "gpa_category_encoder.pkl")

for col in ['Gender', 'Personality Type', 'DNA Cognitive Trait', 'Emotional Reaction']:
    le = LabelEncoder()
    df[col] = le.fit_transform(df[col])
    encoders[col] = le
    joblib.dump(le, f"{col.replace(' ', '_').lower()}_encoder.pkl")

# Remove Name as it's not a useful feature
df = df.drop('Name', axis=1)

# === Step 4: MultiLabel Encoding ===
print("Encoding multi-label features...")
mlb_skills = MultiLabelBinarizer()
skills_encoded = mlb_skills.fit_transform(df['Skills'].str.split(', '))
print(f"Number of unique skills: {skills_encoded.shape[1]}")
joblib.dump(mlb_skills, 'skills_mlb.pkl')  # Save skills binarizer

mlb_projects = MultiLabelBinarizer()
projects_encoded = mlb_projects.fit_transform(df['Projects'].str.split(', '))
print(f"Number of unique projects: {projects_encoded.shape[1]}")
joblib.dump(mlb_projects, 'projects_mlb.pkl')  # Save projects binarizer

# === Step 5: Combine All Features ===
print("\nPreparing final feature matrix...")
X = np.hstack([
    df[['Gender', 'GPA', 'GPA_Category', 'Skill_Count', 'Project_Count', 
        'Internship Count', 'Personality Type', 'DNA Cognitive Trait', 
        'Emotional Reaction']].values,
    skills_encoded,
    projects_encoded
])

# === Step 6: Encode Target ===
le_target = LabelEncoder()
y = le_target.fit_transform(df['Target Career'])
print(f"Number of target classes: {len(le_target.classes_)}")
print("Target classes:", le_target.classes_)
joblib.dump(le_target, 'target_label_encoder.pkl')  # Save target encoder

# === Step 7: Train-Test Split ===
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

# === Step 8: Scale Features ===
scaler = StandardScaler()
X_train = scaler.fit_transform(X_train)
X_test = scaler.transform(X_test)
joblib.dump(scaler, "feature_scaler.pkl")

# === Step 9: Define Models ===
print("\nTraining XGBoost model only...")
model = XGBClassifier(
    use_label_encoder=False, 
    eval_metric='mlogloss',
    n_estimators=100,
    max_depth=8,
    learning_rate=0.1,
    n_jobs=1
)

# === Step 10: Train and Evaluate Model ===
print("\nTraining XGBoost...")
model.fit(X_train, y_train)
y_pred = model.predict(X_test)
acc = accuracy_score(y_test, y_pred)
print(f"XGBoost Accuracy: {acc:.4f}")

# Save the model
print(f"\nSaving XGBoost model...")
joblib.dump(model, "xgboost_model.pkl")
print(f"✅ XGBoost model saved as xgboost_model.pkl")

# Analyze feature importance
print("\nAnalyzing feature importance...")
feature_names = (
    ['Gender', 'GPA', 'GPA_Category', 'Skill_Count', 'Project_Count', 
     'Internship Count', 'Personality Type', 'DNA Cognitive Trait', 
     'Emotional Reaction'] +
    [f'Skill_{skill}' for skill in mlb_skills.classes_] +
    [f'Project_{project}' for project in mlb_projects.classes_]
)

# Save feature columns for use in test scripts
joblib.dump(feature_names, 'feature_columns.pkl')
print("✅ Feature columns saved to 'feature_columns.pkl'")

# Get feature importance for XGBoost
importance = model.feature_importances_
# Create a DataFrame for better visualization
importance_df = pd.DataFrame({
    'Feature': feature_names,
    'Importance': importance
})
# Sort by importance
importance_df = importance_df.sort_values('Importance', ascending=False)

# Plot top 20 most important features
plt.figure(figsize=(12, 6))
sns.barplot(data=importance_df.head(20), x='Importance', y='Feature')
plt.title('Top 20 Most Important Features for Career Prediction')
plt.tight_layout()
plt.savefig('feature_importance.png')
plt.close()

print("\nTop 10 Most Important Features:")
print(importance_df.head(10).to_string(index=False))

# Save feature importance to CSV
importance_df.to_csv('feature_importance.csv', index=False)
print("\n✅ Feature importance saved to 'feature_importance.csv'")

print(f"\n✅ Best model: XGBoost (Accuracy: {acc:.4f})")

# === Step 12: Test Model on Sample Cases ===
print("\nTesting model on sample cases...")
# Create some sample test cases
sample_cases = [
    # Case 1: AI Engineer profile
    {
        'Gender': 'Male',
        'GPA': 3.8,
        'Skills': 'Python, Machine Learning, Deep Learning, TensorFlow, PyTorch, Computer Vision, Natural Language Processing',
        'Internship Count': 2,
        'Projects': 'AI Chatbot, Computer Vision Project, Deep Learning Model, NLP Application',
        'Personality Type': 'INTJ',
        'DNA Cognitive Trait': 'Analytical Mind',
        'Emotional Reaction': 'Excited'
    },
    # Case 2: Web Developer profile
    {
        'Gender': 'Female',
        'GPA': 3.5,
        'Skills': 'HTML, CSS, JavaScript, React, Node.js, SQL, REST APIs',
        'Internship Count': 1,
        'Projects': 'Web Application, E-commerce Website, Portfolio Website, Blog CMS',
        'Personality Type': 'ENFP',
        'DNA Cognitive Trait': 'Creative Thinker',
        'Emotional Reaction': 'Happy'
    }
]

# Process and predict sample cases
for i, case in enumerate(sample_cases, 1):
    print(f"\nSample Case {i}:")
    # Convert case to feature vector
    case_df = pd.DataFrame([case])
    
    # Apply same preprocessing
    case_df['GPA_Category'] = pd.cut(case_df['GPA'], 
                                    bins=[0, 2.5, 3.0, 3.5, 4.0],
                                    labels=['Low', 'Below Average', 'Above Average', 'High'])
    case_df['Skill_Count'] = case_df['Skills'].str.count(',') + 1
    case_df['Project_Count'] = case_df['Projects'].str.count(',') + 1
    
    # Encode categorical features
    for col in ['Gender', 'Personality Type', 'DNA Cognitive Trait', 'Emotional Reaction']:
        case_df[col] = encoders[col].transform(case_df[col])
    case_df['GPA_Category'] = le_gpa.transform(case_df['GPA_Category'])
    
    # Encode skills and projects
    case_skills = mlb_skills.transform(case_df['Skills'].str.split(', '))
    case_projects = mlb_projects.transform(case_df['Projects'].str.split(', '))
    
    # Combine features
    case_X = np.hstack([
        case_df[['Gender', 'GPA', 'GPA_Category', 'Skill_Count', 'Project_Count', 
                'Internship Count', 'Personality Type', 'DNA Cognitive Trait', 
                'Emotional Reaction']].values,
        case_skills,
        case_projects
    ])
    
    # Scale features
    case_X = scaler.transform(case_X)
    
    # Get prediction and probabilities
    pred = model.predict(case_X)
    proba = model.predict_proba(case_X)
    
    # Get top 3 predictions
    top_3_idx = proba[0].argsort()[-3:][::-1]
    top_3_careers = le_target.classes_[top_3_idx]
    top_3_probs = proba[0][top_3_idx]
    
    print(f"Predicted Career: {le_target.classes_[pred[0]]}")
    print("\nTop 3 Career Predictions with Probabilities:")
    for career, prob in zip(top_3_careers, top_3_probs):
        print(f"- {career}: {prob:.2%}")

# === Step 13: Plot Accuracy Comparison ===
plt.figure(figsize=(10, 5))
sns.barplot(x=["XGBoost"], 
            y=[acc],
            hue=["XGBoost"],
            legend=False)
plt.xticks(rotation=45)
plt.title("Model Accuracy Comparison")
plt.ylabel("Accuracy")
plt.tight_layout()
plt.show()

# Print detailed classification report for best model
print("\nDetailed Classification Report for Best Model:")
print(classification_report(y_test, 
                          model.predict(X_test),
                          target_names=le_target.classes_))
