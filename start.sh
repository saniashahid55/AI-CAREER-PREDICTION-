#!/bin/bash

# CareerAI - AI Career Prediction System Startup Script

echo "🚀 Starting CareerAI - AI Career Prediction System"
echo "=================================================="

# Check if Python is installed
if ! command -v python &> /dev/null; then
    echo "❌ Python is not installed. Please install Python 3.8+ first."
    exit 1
fi

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 16+ first."
    exit 1
fi

echo "✅ Python and Node.js are installed"

# Install Python dependencies
echo "📦 Installing Python dependencies..."
pip install -r requirements.txt

if [ $? -ne 0 ]; then
    echo "❌ Failed to install Python dependencies"
    exit 1
fi

echo "✅ Python dependencies installed"

# Install Node.js dependencies
echo "📦 Installing Node.js dependencies..."
cd frontend
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install Node.js dependencies"
    exit 1
fi

echo "✅ Node.js dependencies installed"

# Build React frontend
echo "🔨 Building React frontend..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ Failed to build React frontend"
    exit 1
fi

echo "✅ React frontend built successfully"

# Go back to root directory
cd ..

# Check if model files exist
echo "🔍 Checking for required model files..."
required_files=(
    "xgboost_model.pkl"
    "feature_scaler.pkl"
    "skills_mlb.pkl"
    "projects_mlb.pkl"
    "gpa_category_encoder.pkl"
    "gender_encoder.pkl"
    "personality_type_encoder.pkl"
    "dna_cognitive_trait_encoder.pkl"
    "emotional_reaction_encoder.pkl"
    "target_label_encoder.pkl"
    "feature_columns.pkl"
)

missing_files=()
for file in "${required_files[@]}"; do
    if [ ! -f "$file" ]; then
        missing_files+=("$file")
    fi
done

if [ ${#missing_files[@]} -ne 0 ]; then
    echo "❌ Missing required model files:"
    for file in "${missing_files[@]}"; do
        echo "   - $file"
    done
    echo ""
    echo "Please run the model training script first:"
    echo "   python model_training.py"
    exit 1
fi

echo "✅ All required model files found"

# Start the Flask backend
echo "🌐 Starting Flask backend server..."
echo "   Backend will be available at: http://localhost:5000"
echo "   API documentation: http://localhost:5000/api/health"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""

python app.py






