@echo off

REM CareerAI - AI Career Prediction System Startup Script for Windows

echo 🚀 Starting CareerAI - AI Career Prediction System
echo ==================================================

REM Check if Python is installed
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Python is not installed. Please install Python 3.8+ first.
    pause
    exit /b 1
)

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js 16+ first.
    pause
    exit /b 1
)

echo ✅ Python and Node.js are installed

REM Install Python dependencies
echo 📦 Installing Python dependencies...
pip install -r requirements.txt

if %errorlevel% neq 0 (
    echo ❌ Failed to install Python dependencies
    pause
    exit /b 1
)

echo ✅ Python dependencies installed

REM Install Node.js dependencies
echo 📦 Installing Node.js dependencies...
cd frontend
npm install

if %errorlevel% neq 0 (
    echo ❌ Failed to install Node.js dependencies
    pause
    exit /b 1
)

echo ✅ Node.js dependencies installed

REM Build React frontend
echo 🔨 Building React frontend...
npm run build

if %errorlevel% neq 0 (
    echo ❌ Failed to build React frontend
    pause
    exit /b 1
)

echo ✅ React frontend built successfully

REM Go back to root directory
cd ..

REM Check if model files exist
echo 🔍 Checking for required model files...
set missing_files=0

if not exist "xgboost_model.pkl" set missing_files=1
if not exist "feature_scaler.pkl" set missing_files=1
if not exist "skills_mlb.pkl" set missing_files=1
if not exist "projects_mlb.pkl" set missing_files=1
if not exist "gpa_category_encoder.pkl" set missing_files=1
if not exist "gender_encoder.pkl" set missing_files=1
if not exist "personality_type_encoder.pkl" set missing_files=1
if not exist "dna_cognitive_trait_encoder.pkl" set missing_files=1
if not exist "emotional_reaction_encoder.pkl" set missing_files=1
if not exist "target_label_encoder.pkl" set missing_files=1
if not exist "feature_columns.pkl" set missing_files=1

if %missing_files% equ 1 (
    echo ❌ Missing required model files
    echo.
    echo Please run the model training script first:
    echo    python model_training.py
    pause
    exit /b 1
)

echo ✅ All required model files found

REM Start the Flask backend
echo 🌐 Starting Flask backend server...
echo    Backend will be available at: http://localhost:5000
echo    API documentation: http://localhost:5000/api/health
echo.
echo Press Ctrl+C to stop the server
echo.

python app.py









