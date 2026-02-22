# AI Career Prediction System - Setup Guide

This guide will help you set up and run the AI Career Prediction System from scratch.

## Prerequisites

Before starting, ensure you have the following installed on your system:

### 1. Python (Required)
- **Python 3.8 or higher** (recommended: Python 3.11)
- Download from: https://www.python.org/downloads/
- During installation, make sure to check "Add Python to PATH"

### 2. Node.js (For Frontend)
- **Node.js 16 or higher** (recommended: Node.js 18+)
- Download from: https://nodejs.org/
- This includes npm (Node Package Manager)

### 3. Git (Optional but recommended)
- Download from: https://git-scm.com/downloads

## Installation Steps

### Step 1: Clone or Download the Project
```bash
# If using Git
git clone <repository-url>
cd "Hamza Client (FYP)"

# Or download and extract the ZIP file
```

### Step 2: Set Up Python Backend

1. **Open Command Prompt/Terminal** and navigate to the project directory:
   ```bash
   cd "Hamza Client (FYP)"
   ```

2. **Create a virtual environment** (recommended):
   ```bash
   # Create virtual environment
   python -m venv venv
   
   # Activate virtual environment
   # On Windows:
   venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```

3. **Install Python dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Verify installation**:
   ```bash
   python -c "import flask, pandas, numpy, sklearn, xgboost; print('All packages installed successfully!')"
   ```

### Step 3: Set Up React Frontend

1. **Navigate to frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install Node.js dependencies**:
   ```bash
   npm install
   ```

3. **Build the frontend**:
   ```bash
   npm run build
   ```

4. **Go back to main directory**:
   ```bash
   cd ..
   ```

## Running the Application

### Method 1: Run Everything Together (Recommended)

1. **Start the Flask backend** (from the main project directory):
   ```bash
   python app.py
   ```

2. **Open your web browser** and go to:
   ```
   http://localhost:5000
   ```

The Flask server will automatically serve the React frontend.

### Method 2: Run Frontend and Backend Separately (Development)

1. **Start the Flask backend** (Terminal 1):
   ```bash
   python app.py
   ```

2. **Start the React development server** (Terminal 2):
   ```bash
   cd frontend
   npm start
   ```

3. **Access the application**:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## Verification

### Test Backend API
```bash
curl http://localhost:5000/api/health
```
Expected response:
```json
{
  "status": "healthy",
  "model_loaded": true,
  "timestamp": "2025-10-03T..."
}
```

### Test Frontend
1. Open http://localhost:5000 in your browser
2. You should see the AI Career Prediction System landing page
3. Try registering a new account and making a prediction

## Troubleshooting

### Common Issues

1. **"Module not found" errors**:
   - Make sure you're in the correct directory
   - Ensure virtual environment is activated
   - Reinstall requirements: `pip install -r requirements.txt`

2. **Port already in use**:
   - Change the port in `app.py` (line 375): `app.run(debug=True, host='0.0.0.0', port=5001)`
   - Or kill the process using the port

3. **Frontend not loading**:
   - Make sure you ran `npm run build` in the frontend directory
   - Check that the `frontend/build` directory exists

4. **Model loading errors**:
   - Ensure all `.pkl` files are in the main directory
   - Check that the model files are not corrupted

### File Structure
```
Hamza Client (FYP)/
├── app.py                          # Main Flask application
├── requirements.txt                # Python dependencies
├── model_training.py              # Model training script
├── *.pkl                          # Trained models and encoders
├── career_prediction.db           # SQLite database (created automatically)
├── frontend/                      # React frontend
│   ├── package.json              # Node.js dependencies
│   ├── src/                      # React source code
│   └── build/                    # Built frontend (created after npm run build)
└── client_frontend/              # Client delivery package
```

## Features

- **User Authentication**: Register and login system
- **Career Prediction**: AI-powered career recommendations
- **Emotion Analysis**: Analyze user emotions from text
- **Professional UI**: Modern, responsive design
- **Report Generation**: Download prediction reports as PDF
- **Prediction History**: View past predictions

## API Endpoints

- `GET /api/health` - Health check
- `POST /api/register` - User registration
- `POST /api/login` - User login
- `POST /api/predict` - Career prediction (requires authentication)
- `GET /api/predictions` - Get user's prediction history
- `GET /api/user/profile` - Get user profile
- `GET /api/careers` - Get available careers
- `GET /api/skills` - Get available skills
- `GET /api/projects` - Get available projects

## Support

If you encounter any issues:
1. Check the troubleshooting section above
2. Verify all prerequisites are installed
3. Ensure you're following the steps in order
4. Check the terminal/console for error messages

## Notes

- The application uses SQLite database (no additional database setup required)
- All ML models are pre-trained and included
- The system is designed to work offline (no external API dependencies)
- Default admin credentials are not set (users must register)




