# AI Career Prediction System

An intelligent web application that predicts career paths based on student profiles, academic performance, skills, and personality traits using machine learning.

## 🚀 Quick Start

### For Windows Users
1. Double-click `quick_start.bat`
2. Wait for installation to complete
3. Open http://localhost:5000 in your browser

### For All Users
1. Follow the detailed [SETUP_GUIDE.md](SETUP_GUIDE.md)
2. Or run these commands:
   ```bash
   # Install Python dependencies
   pip install -r requirements.txt
   
   # Install and build frontend
   cd frontend
   npm install
   npm run build
   cd ..
   
   # Start the application
   python app.py
   ```

## 📋 Prerequisites

- **Python 3.8+** with pip
- **Node.js 16+** with npm
- **Git** (optional)

## 🎯 Features

- **AI-Powered Predictions**: XGBoost machine learning model
- **User Authentication**: Secure login/registration system
- **Emotion Analysis**: Analyze user emotions from text input
- **Professional UI**: Modern, responsive design with animations
- **Report Generation**: Download detailed prediction reports as PDF
- **Prediction History**: Track and view past predictions
- **Real-time Analysis**: Live confidence scores and recommendations

## 🏗️ Architecture

- **Backend**: Flask (Python) with SQLAlchemy ORM
- **Frontend**: React with modern UI components
- **Database**: SQLite (included)
- **ML Model**: XGBoost with scikit-learn preprocessing
- **Authentication**: JWT tokens

## 📁 Project Structure

```
├── app.py                    # Main Flask application
├── requirements.txt          # Python dependencies
├── SETUP_GUIDE.md           # Detailed setup instructions
├── quick_start.bat          # Windows quick start script
├── model_training.py        # ML model training script
├── *.pkl                    # Trained models and encoders
├── frontend/                # React frontend
│   ├── package.json         # Node.js dependencies
│   ├── requirements.txt     # Frontend dependencies list
│   ├── src/                 # React source code
│   └── build/               # Built frontend
└── client_frontend/         # Client delivery package
```

## 🔧 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| POST | `/api/register` | User registration |
| POST | `/api/login` | User login |
| POST | `/api/predict` | Career prediction |
| GET | `/api/predictions` | Get prediction history |
| GET | `/api/user/profile` | Get user profile |
| GET | `/api/careers` | Get available careers |
| GET | `/api/skills` | Get available skills |
| GET | `/api/projects` | Get available projects |

## 🎨 UI Features

- **Glass Morphism Design**: Modern translucent effects
- **Smooth Animations**: Framer Motion powered transitions
- **Interactive Charts**: Recharts for data visualization
- **Responsive Layout**: Mobile-first design
- **Dark Mode Support**: Professional color schemes
- **Loading States**: Skeleton loaders and spinners
- **PDF Reports**: Professional report generation

## 🧠 Machine Learning

- **Model**: XGBoost Classifier
- **Features**: GPA, Skills, Projects, Personality, DNA traits
- **Preprocessing**: Label encoding, multi-label binarization, scaling
- **Output**: Top 3 career recommendations with confidence scores

## 📊 Sample Prediction

```json
{
  "predicted_career": "Software Engineer",
  "top_3_predictions": [
    {"career": "Software Engineer", "probability": 0.85},
    {"career": "Data Scientist", "probability": 0.72},
    {"career": "Mobile Developer", "probability": 0.68}
  ],
  "confidence": 0.85,
  "emotion_analysis": {
    "detected_emotion": "Excited",
    "recommendations": "Your enthusiasm is great! Consider exploring advanced courses."
  }
}
```

## 🛠️ Development

### Backend Development
```bash
python app.py  # Runs on http://localhost:5000
```

### Frontend Development
```bash
cd frontend
npm start      # Runs on http://localhost:3000
```

### Model Retraining
```bash
python model_training.py
```

## 📝 License

This project is part of a Final Year Project (FYP) for educational purposes.

## 🤝 Support

For setup issues, refer to [SETUP_GUIDE.md](SETUP_GUIDE.md) or check the troubleshooting section.

---

**Note**: This application requires all ML model files (`.pkl`) to be present in the main directory. The models are pre-trained and included with the project.