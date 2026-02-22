from flask import Flask, request, jsonify, send_from_directory
import cv2
import numpy as np
import base64
import time
from deepface import DeepFace
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager, jwt_required, create_access_token, get_jwt_identity
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime, timedelta
import pandas as pd
import numpy as np
import joblib
import os
import re
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.metrics import confusion_matrix, classification_report
import json

# Initialize Flask app
app = Flask(__name__)
app.config['SECRET_KEY'] = 'your-secret-key-change-in-production'
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///career_prediction.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['JWT_SECRET_KEY'] = 'jwt-secret-string-change-in-production'
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(hours=24)

# Initialize extensions
db = SQLAlchemy(app)
jwt = JWTManager(app)
CORS(app)

# Load ML models and encoders
print("Loading ML models and encoders...")
try:
    # Load XGBoost model with compatibility fix
    model = joblib.load('xgboost_model.pkl')
    # Fix for XGBoost version compatibility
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
    feature_columns = joblib.load('feature_columns.pkl')
    print("✅ All models and encoders loaded successfully!")
except Exception as e:
    print(f"❌ Error loading models: {e}")
    model = None

# Database Models
class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(120), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    predictions = db.relationship('Prediction', backref='user', lazy=True)

class Prediction(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    input_data = db.Column(db.Text, nullable=False)  # JSON string
    predictions = db.Column(db.Text, nullable=False)  # JSON string
    confidence_scores = db.Column(db.Text, nullable=False)  # JSON string
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Feedback(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    rating = db.Column(db.Integer, nullable=False)
    comment = db.Column(db.Text, nullable=True)
    predicted_career = db.Column(db.String(120), nullable=True)
    confidence = db.Column(db.Float, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

# Emotion Analysis Functions
def analyze_emotion_from_text(text):
    """Simple emotion analysis based on keywords"""
    emotion_keywords = {
        'excited': ['excited', 'thrilled', 'enthusiastic', 'passionate', 'motivated'],
        'happy': ['happy', 'joyful', 'content', 'pleased', 'satisfied'],
        'confident': ['confident', 'sure', 'certain', 'positive', 'optimistic'],
        'curious': ['curious', 'interested', 'inquisitive', 'eager', 'wondering'],
        'anxious': ['anxious', 'worried', 'nervous', 'concerned', 'stressed'],
        'frustrated': ['frustrated', 'annoyed', 'irritated', 'disappointed', 'upset']
    }
    
    text_lower = text.lower()
    emotion_scores = {}
    
    for emotion, keywords in emotion_keywords.items():
        score = sum(1 for keyword in keywords if keyword in text_lower)
        emotion_scores[emotion] = score
    
    # Return the emotion with highest score, default to 'happy'
    detected_emotion = max(emotion_scores, key=emotion_scores.get) if max(emotion_scores.values()) > 0 else 'happy'
    return detected_emotion

def get_emotion_recommendations(emotion, career_predictions):
    """Get recommendations based on detected emotion"""
    recommendations = {
        'excited': "Your enthusiasm is great! Consider exploring advanced courses in your predicted field.",
        'happy': "Your positive attitude will help you succeed in any career path!",
        'confident': "Your confidence is an asset. Focus on leadership opportunities in your field.",
        'curious': "Your curiosity is valuable! Consider research-oriented roles or continuous learning paths.",
        'anxious': "It's normal to feel uncertain. Start with foundational skills and build confidence gradually.",
        'frustrated': "Don't worry! Career exploration takes time. Focus on your strengths and interests."
    }
    
    return recommendations.get(emotion, "Keep exploring and learning!")

# Career Prediction Function
def predict_career(input_data):
    """Main career prediction function"""
    if model is None:
        return {"error": "Model not loaded"}
    
    try:
        # Convert input to DataFrame
        df = pd.DataFrame([input_data])
        
        # Ensure numeric fields are properly converted
        df['GPA'] = pd.to_numeric(df['GPA'], errors='coerce')
        df['Internship Count'] = pd.to_numeric(df['Internship Count'], errors='coerce')
        
        # Check for NaN values and provide default values
        if pd.isna(df['GPA'].iloc[0]):
            return {"error": "Invalid GPA value. Please provide a numeric GPA between 0 and 4.0"}
        if pd.isna(df['Internship Count'].iloc[0]):
            df['Internship Count'] = 0
        
        # Normalize Skills/Projects: accept list or comma-separated string
        df['Skills'] = df['Skills'].apply(lambda v: v if isinstance(v, list) else [s.strip() for s in str(v).split(',') if s.strip()])
        df['Projects'] = df['Projects'].apply(lambda v: v if isinstance(v, list) else [p.strip() for p in str(v).split(',') if p.strip()])

        # Feature engineering
        df['GPA_Category'] = pd.cut(df['GPA'], 
                                   bins=[0, 2.5, 3.0, 3.5, 4.0],
                                   labels=['Low', 'Below Average', 'Above Average', 'High'])
        df['Skill_Count'] = df['Skills'].apply(lambda lst: len(lst))
        df['Project_Count'] = df['Projects'].apply(lambda lst: len(lst))
        
        # Encode categorical features with error handling for unseen labels
        try:
            df['Gender'] = le_gender.transform(df['Gender'])
        except ValueError as e:
            return {"error": f"Invalid gender value. Available options: {list(le_gender.classes_)}"}
        
        try:
            df['Personality Type'] = le_personality.transform(df['Personality Type'])
        except ValueError as e:
            return {"error": f"Invalid personality type. Available options: {list(le_personality.classes_)}"}
        
        try:
            df['DNA Cognitive Trait'] = le_dna.transform(df['DNA Cognitive Trait'])
        except ValueError as e:
            return {"error": f"Invalid DNA cognitive trait. Available options: {list(le_dna.classes_)}"}
        
        try:
            df['Emotional Reaction'] = le_emotion.transform(df['Emotional Reaction'])
        except ValueError as e:
            return {"error": f"Invalid emotional reaction. Available options: {list(le_emotion.classes_)}"}
        
        try:
            df['GPA_Category'] = le_gpa.transform(df['GPA_Category'])
        except ValueError as e:
            return {"error": f"Invalid GPA category. Available options: {list(le_gpa.classes_)}"}
        
        # Encode skills and projects (expect list of tokens)
        skills_encoded = mlb_skills.transform(df['Skills'])
        projects_encoded = mlb_projects.transform(df['Projects'])
        
        # Combine features
        X = np.hstack([
            df[['Gender', 'GPA', 'GPA_Category', 'Skill_Count', 'Project_Count', 
                'Internship Count', 'Personality Type', 'DNA Cognitive Trait', 
                'Emotional Reaction']].values,
            skills_encoded,
            projects_encoded
        ])
        
        # Scale features
        X_scaled = scaler.transform(X)
        
        # Get predictions and probabilities
        prediction = model.predict(X_scaled)[0]
        probabilities = model.predict_proba(X_scaled)[0]
        
        # Get top 3 predictions
        top_3_idx = probabilities.argsort()[-3:][::-1]
        top_3_careers = le_target.classes_[top_3_idx]
        top_3_probs = probabilities[top_3_idx]
        
        # Get feature importance for explanation
        feature_importance = model.feature_importances_
        top_features_idx = feature_importance.argsort()[-5:][::-1]
        top_features = [feature_columns[i] for i in top_features_idx]
        
        return {
            "predicted_career": le_target.classes_[int(prediction)] if isinstance(prediction, (np.integer, int, np.floating, float)) else str(prediction),
            "top_3_predictions": [
                {"career": career, "probability": float(prob)}
                for career, prob in zip(top_3_careers, top_3_probs)
            ],
            "confidence": float(probabilities[int(prediction)]) if isinstance(prediction, (np.integer, int, np.floating, float)) else float(np.max(probabilities)),
            "top_features": top_features,
            "feature_importance": [float(feature_importance[i]) for i in top_features_idx]
        }
        
    except Exception as e:
        return {"error": f"Prediction failed: {str(e)}"}

# API Routes
@app.route('/')
def index():
    return send_from_directory('frontend/build', 'index.html')

@app.route('/static/css/<path:filename>')
def serve_css(filename):
    """Serve CSS files"""
    return send_from_directory('frontend/build/static/css', filename)

@app.route('/static/js/<path:filename>')
def serve_js(filename):
    """Serve JS files"""
    return send_from_directory('frontend/build/static/js', filename)

# Store last detected emotion per user (in-memory cache)
user_emotion_cache = {}

@app.route('/api/analyze-emotion', methods=['POST'])
@jwt_required()
def analyze_emotion():
    """Analyze facial expression using DeepFace"""
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        if not data or 'image' not in data:
            return jsonify({'error': 'No image data provided'}), 400
        
        # Decode base64 image
        image_data = data['image']
        if image_data.startswith('data:image'):
            image_data = image_data.split(',')[1]
        
        image_bytes = base64.b64decode(image_data)
        nparr = np.frombuffer(image_bytes, np.uint8)
        frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if frame is None:
            return jsonify({'error': 'Failed to decode image'}), 400
        
        # Analyze emotion using DeepFace with better face detection
        try:
            print(f"🔍 Analyzing emotion with DeepFace...")
            # Use enforce_detection=False to allow detection even if face is partially visible
            # Use backend='opencv' for faster detection
            result = DeepFace.analyze(
                frame, 
                actions=['emotion'], 
                enforce_detection=False,  # Allow detection even if face is partially visible
                detector_backend='opencv',  # Use OpenCV for faster detection
                silent=False
            )
            
            if isinstance(result, list):
                result = result[0]
            
            # Get all emotion scores from DeepFace
            emotions = result.get('emotion', {})
            deepface_emotion = result.get('dominant_emotion', 'neutral')
            
            print(f"📊 DeepFace raw emotions: {emotions}")
            print(f"📊 DeepFace dominant emotion: {deepface_emotion}")
            
            # IMPROVED EMOTION DETECTION - Prioritize positive emotions and use all scores
            # Direct mapping for our 5 required emotions
            emotion_mapping = {
                'happy': 'happy',
                'sad': 'sad',
                'neutral': 'neutral',
                'surprise': 'excited',  # Map surprise to excited
                'angry': 'sad',  # Map angry to sad (negative emotion)
                'disgust': 'uninterested',  # Map disgust to uninterested
                'fear': 'sad'  # Map fear to sad (negative emotion)
            }
            
            # ULTRA-AGGRESSIVE HAPPY DETECTION
            # The problem: DeepFace often misreads happy faces as angry/neutral
            # Solution: Heavily prioritize ANY sign of positive emotion
            
            happy_score = emotions.get('happy', 0)
            angry_score = emotions.get('angry', 0)
            sad_score = emotions.get('sad', 0)
            surprise_score = emotions.get('surprise', 0)
            neutral_score = emotions.get('neutral', 0)
            
            # Step 1: If angry is very high (>60%) but ANY positive emotion exists, it's likely a misread
            if angry_score > 60:
                # Check for ANY positive indicators
                positive_indicators = happy_score + surprise_score
                if positive_indicators > 3:  # Any tiny positive signal
                    # This is almost certainly a misread - heavily boost happy
                    happy_score = max(happy_score * 4.0, 50.0)  # Boost to at least 50%
                    print(f"🎯 STRONG MISREAD DETECTED: angry={angry_score:.1f}%, positive={positive_indicators:.1f}% -> forcing happy to {happy_score:.1f}%")
            
            # Step 2: If surprise is high, it's likely excitement (positive)
            if surprise_score > 25:
                happy_score = max(happy_score, surprise_score * 1.2)
                print(f"🎯 High surprise ({surprise_score:.1f}%) - boosting happy to {happy_score:.1f}%")
            
            # Step 3: Calculate target emotions with heavy happy bias
            target_emotions = {
                'happy': happy_score * 1.5,  # Always boost happy by 50%
                'sad': max(sad_score, angry_score * 0.4, emotions.get('fear', 0) * 0.3),  # Heavily reduce negative weights
                'neutral': neutral_score * 0.2,  # Almost eliminate neutral
                'excited': surprise_score * 1.2,  # Boost excited
                'uninterested': emotions.get('disgust', 0)
            }
            
            # Step 4: If happy has ANY score (>1%), give it massive boost
            raw_happy = emotions.get('happy', 0)
            if raw_happy > 1:
                target_emotions['happy'] = max(target_emotions['happy'], raw_happy * 3.0, 30.0)  # Minimum 30% if any happy detected
                print(f"🎯 ANY HAPPY DETECTED: raw={raw_happy:.1f}% -> boosted to {target_emotions['happy']:.1f}%")
            
            # Step 5: Find best emotion
            best_emotion = max(target_emotions, key=target_emotions.get)
            best_score = target_emotions[best_emotion]
            
            # Step 6: CRITICAL OVERRIDES - Always prefer happy if it has ANY presence
            if deepface_emotion.lower() in ['angry', 'sad', 'neutral']:
                # If we detected ANY happy at all, prefer it
                if raw_happy > 1:
                    best_emotion = 'happy'
                    best_score = target_emotions['happy']
                    print(f"🎯 OVERRIDE: Preferring happy (raw: {raw_happy:.1f}%) over {deepface_emotion} (score: {best_score:.1f}%)")
                # If surprise is high, it's likely positive
                elif surprise_score > 20:
                    best_emotion = 'excited'
                    best_score = target_emotions['excited']
                    print(f"🎯 OVERRIDE: Preferring excited ({surprise_score:.1f}%) over {deepface_emotion}")
            
            # Step 7: Final check - if best is neutral but we have ANY non-neutral, prefer it
            if best_emotion == 'neutral' and best_score < 50:
                non_neutral_scores = {k: v for k, v in target_emotions.items() if k != 'neutral' and v > 10}
                if non_neutral_scores:
                    best_emotion = max(non_neutral_scores, key=non_neutral_scores.get)
                    best_score = non_neutral_scores[best_emotion]
                    print(f"🎯 OVERRIDE: Replacing weak neutral with {best_emotion} (score: {best_score:.1f}%)")
            
            # Calculate confidence
            confidence = min(best_score / 100.0, 1.0)
            if confidence < 0.3:
                confidence = 0.3
            
            # Final emotion is the best from our target emotions
            mapped_emotion = best_emotion
            dominant_score = best_score
            
            print(f"📊 Target emotion scores: {target_emotions}")
            print(f"📊 DeepFace dominant: {deepface_emotion}, Happy score: {emotions.get('happy', 0):.1f}%")
            
            print(f"✅ Final emotion: {mapped_emotion} (confidence: {confidence:.2f}, original: {deepface_emotion}, score: {dominant_score:.1f}%)")
            
            # CRITICAL: Store the detected emotion for this user
            user_emotion_cache[user_id] = {
                'expression': mapped_emotion,
                'confidence': confidence,
                'timestamp': time.time()
            }
            print(f"💾 Cached emotion for user {user_id}: {mapped_emotion}")
            
            return jsonify({
                'emotion': mapped_emotion,
                'confidence': confidence,
                'original_emotion': deepface_emotion,
                'all_emotions': emotions,
                'dominant_score': dominant_score
            }), 200
            
        except Exception as e:
            print(f"❌ DeepFace analysis error: {str(e)}")
            import traceback
            traceback.print_exc()
            # If face not detected, return error instead of neutral
            error_msg = str(e).lower()
            if 'face could not be detected' in error_msg or 'no face' in error_msg:
                return jsonify({
                    'error': 'No face detected. Please ensure your face is visible and well-lit.',
                    'emotion': None
                }), 400
            # Return neutral only for other errors
            return jsonify({
                'emotion': 'neutral',
                'confidence': 0.5,
                'error': str(e)
            }), 200
            
    except Exception as e:
        print(f"Error in analyze_emotion: {str(e)}")
        return jsonify({'error': f'Failed to analyze emotion: {str(e)}'}), 500

@app.route('/<path:path>')
def serve_react_app(path):
    """Serve React app for all other routes"""
    try:
        return send_from_directory('frontend/build', path)
    except:
        # If file not found, serve index.html for React routing
        return send_from_directory('frontend/build', 'index.html')

@app.route('/api/register', methods=['POST'])
def register():
    data = request.get_json()
    
    if not data or not data.get('username') or not data.get('email') or not data.get('password'):
        return jsonify({'error': 'Missing required fields'}), 400
    
    if User.query.filter_by(username=data['username']).first():
        return jsonify({'error': 'Username already exists'}), 400
    
    if User.query.filter_by(email=data['email']).first():
        return jsonify({'error': 'Email already exists'}), 400
    
    user = User(
        username=data['username'],
        email=data['email'],
        password_hash=generate_password_hash(data['password'])
    )
    
    db.session.add(user)
    db.session.commit()
    
    return jsonify({'message': 'User created successfully'}), 201

@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    
    if not data or not data.get('username') or not data.get('password'):
        return jsonify({'error': 'Missing username or password'}), 400
    
    user = User.query.filter_by(username=data['username']).first()
    
    if user and check_password_hash(user.password_hash, data['password']):
        access_token = create_access_token(identity=str(user.id))
        return jsonify({
            'access_token': access_token,
            'user_id': user.id,
            'username': user.username
        }), 200
    
    return jsonify({'error': 'Invalid credentials'}), 401

@app.route('/api/predict', methods=['POST'])
@jwt_required()
def predict():
    data = request.get_json()
    user_id = get_jwt_identity()
    
    if not data:
        return jsonify({'error': 'No data provided'}), 400
    
    # Required fields validation
    required_fields = ['Gender', 'GPA', 'Skills', 'Projects', 'Internship Count', 
                      'Personality Type', 'DNA Cognitive Trait']
    
    for field in required_fields:
        if field not in data:
            return jsonify({'error': f'Missing required field: {field}'}), 400
    
    # Get detected expression from face detection or use default
    detected_expression = data.get('detectedExpression')
    print(f"🔍 Received detectedExpression: {detected_expression}")
    print(f"🔍 detectedExpression type: {type(detected_expression)}")
    print(f"🔍 Full request data keys: {list(data.keys())}")
    
    # CRITICAL FIX: Also check if emotion was sent in a different format
    if not detected_expression:
        # Try alternative field names
        detected_expression = data.get('detected_expression') or data.get('emotion') or data.get('faceExpression')
        print(f"🔍 Trying alternative fields, found: {detected_expression}")
    
    # CRITICAL FALLBACK: If no expression in request, use cached emotion from analyze-emotion endpoint
    # Check cache FIRST, even if detected_expression is None
    if not detected_expression or (isinstance(detected_expression, dict) and not detected_expression.get('expression')):
        cached_emotion = user_emotion_cache.get(user_id)
        if cached_emotion:
            # Check if cache is recent (within last 60 seconds - increased window)
            cache_age = time.time() - cached_emotion['timestamp']
            if cache_age < 60:
                detected_expression = {
                    'expression': cached_emotion['expression'],
                    'confidence': cached_emotion['confidence']
                }
                print(f"✅ Using cached emotion from analyze-emotion: {detected_expression} (cache age: {cache_age:.1f}s)")
            else:
                # Cache expired, remove it
                user_emotion_cache.pop(user_id, None)
                print(f"⚠️ Cached emotion expired (age: {cache_age:.1f}s), removed from cache")
        else:
            print(f"⚠️ No cached emotion found for user {user_id}")
    
    if detected_expression and isinstance(detected_expression, dict):
        # Map DeepFace detected expressions to emotional reactions for the model
        expression_to_emotion = {
            'happy': 'Happy',
            'sad': 'Sad',
            'neutral': 'Neutral',
            'excited': 'Happy',  # Map excited to Happy for model compatibility
            'uninterested': 'Sad'  # Map uninterested to Sad for model compatibility
        }
        expression_key = detected_expression.get('expression', '').lower()
        if not expression_key:
            # Try 'emotion' key instead of 'expression'
            expression_key = detected_expression.get('emotion', '').lower()
        emotion_from_face = expression_to_emotion.get(expression_key, 'Neutral')
        print(f"✅ Using detected emotion: {expression_key} -> {emotion_from_face}")
    else:
        emotion_from_face = 'Neutral'
        print(f"⚠️ No detected expression, defaulting to Neutral")
        print(f"⚠️ detected_expression value: {detected_expression}")
        print(f"⚠️ detected_expression is dict: {isinstance(detected_expression, dict) if detected_expression else False}")
    
    # Prepare data for prediction with emotional reaction from face detection
    prediction_data = data.copy()
    prediction_data['Emotional Reaction'] = emotion_from_face
    
    # Perform career prediction
    prediction_result = predict_career(prediction_data)
    
    if 'error' in prediction_result:
        return jsonify(prediction_result), 500
    
    # Use detected expression for emotion analysis (for display in results)
    if detected_expression and isinstance(detected_expression, dict):
        detected_emotion = detected_expression.get('expression', 'neutral')
        print(f"📊 Emotion for analysis display: {detected_emotion}")
    else:
        detected_emotion = 'neutral'
        print(f"⚠️ No emotion for analysis display, defaulting to neutral")
    
    # Map DeepFace detected expressions to emotion for recommendations
    expression_to_emotion_map = {
        'happy': 'happy',
        'sad': 'anxious',
        'neutral': 'happy',
        'excited': 'happy',
        'uninterested': 'anxious'
    }
    emotion_for_recommendations = expression_to_emotion_map.get(detected_emotion.lower(), 'happy')
    
    # Get emotion-based recommendations
    emotion_recommendations = get_emotion_recommendations(emotion_for_recommendations, prediction_result['top_3_predictions'])
    
    # Add emotion analysis to result
    prediction_result['emotion_analysis'] = {
        'detected_emotion': detected_emotion,
        'recommendations': emotion_recommendations
    }
    
    # Save prediction to database
    prediction_record = Prediction(
        user_id=user_id,
        input_data=json.dumps(data),
        predictions=json.dumps(prediction_result['top_3_predictions']),
        confidence_scores=json.dumps([p['probability'] for p in prediction_result['top_3_predictions']])
    )
    
    db.session.add(prediction_record)
    db.session.commit()
    
    return jsonify(prediction_result), 200

@app.route('/api/feedback', methods=['POST'])
@jwt_required()
def submit_feedback():
    data = request.get_json() or {}
    user_id = get_jwt_identity()
    try:
        rating = int(data.get('rating', 0))
        if rating < 1 or rating > 5:
            return jsonify({'error': 'Rating must be 1-5'}), 400
        comment = data.get('comment')
        predicted_career = data.get('predicted_career')
        confidence = float(data.get('confidence')) if data.get('confidence') is not None else None
        fb = Feedback(
            user_id=user_id,
            rating=rating,
            comment=comment,
            predicted_career=predicted_career,
            confidence=confidence
        )
        db.session.add(fb)
        db.session.commit()
        return jsonify({'message': 'Feedback received'}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': f'Failed to save feedback: {str(e)}'}), 500

@app.route('/api/predictions', methods=['GET'])
@jwt_required()
def get_predictions():
    user_id = get_jwt_identity()
    predictions = Prediction.query.filter_by(user_id=user_id).order_by(Prediction.created_at.desc()).all()
    
    result = []
    for pred in predictions:
        result.append({
            'id': pred.id,
            'input_data': json.loads(pred.input_data),
            'predictions': json.loads(pred.predictions),
            'confidence_scores': json.loads(pred.confidence_scores),
            'created_at': pred.created_at.isoformat()
        })
    
    return jsonify(result), 200

@app.route('/api/user/profile', methods=['GET'])
@jwt_required()
def get_profile():
    user_id = get_jwt_identity()
    user = User.query.get(user_id)
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    return jsonify({
        'id': user.id,
        'username': user.username,
        'email': user.email,
        'created_at': user.created_at.isoformat(),
        'total_predictions': len(user.predictions)
    }), 200

@app.route('/api/user/settings', methods=['GET', 'PUT'])
@jwt_required()
def user_settings():
    user_id = get_jwt_identity()
    user = User.query.get(user_id)
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    if request.method == 'GET':
        # Return default settings for now
        default_settings = {
            'profile': {
                'firstName': user.username.split(' ')[0] if ' ' in user.username else '',
                'lastName': user.username.split(' ')[1] if ' ' in user.username else '',
                'email': user.email,
                'bio': '',
                'location': '',
                'website': ''
            },
            'notifications': {
                'emailNotifications': True,
                'pushNotifications': True,
                'careerUpdates': True,
                'weeklyReports': False,
                'marketingEmails': False
            },
            'privacy': {
                'profileVisibility': 'public',
                'showPredictions': True,
                'allowAnalytics': True,
                'dataRetention': '1year'
            },
            'appearance': {
                'theme': 'dark',
                'language': 'en',
                'fontSize': 'medium',
                'animations': True
            },
            'faceDetection': {
                'enabled': True,
                'autoDetect': True,
                'showPreview': True,
                'saveExpressions': True
            }
        }
        return jsonify(default_settings), 200
    
    elif request.method == 'PUT':
        data = request.get_json()
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        # In a real application, you would save these settings to a database
        # For now, we'll just return success
        return jsonify({'message': 'Settings updated successfully'}), 200

@app.route('/api/careers', methods=['GET'])
def get_careers():
    """Get list of all available careers"""
    if le_target:
        careers = le_target.classes_.tolist()
        return jsonify({'careers': careers}), 200
    return jsonify({'error': 'Career data not available'}), 500

@app.route('/api/personality-types', methods=['GET'])
def get_personality_types():
    """Get list of all available personality types"""
    if le_personality:
        return jsonify({'personality_types': le_personality.classes_.tolist()}), 200
    return jsonify({'personality_types': []}), 200

@app.route('/api/dna-traits', methods=['GET'])
def get_dna_traits():
    """Get list of all available DNA cognitive traits"""
    if le_dna:
        return jsonify({'dna_traits': le_dna.classes_.tolist()}), 200
    return jsonify({'dna_traits': []}), 200

@app.route('/api/emotional-reactions', methods=['GET'])
def get_emotional_reactions():
    """Get list of all available emotional reactions"""
    if le_emotion:
        return jsonify({'emotional_reactions': le_emotion.classes_.tolist()}), 200
    return jsonify({'emotional_reactions': []}), 200

@app.route('/api/genders', methods=['GET'])
def get_genders():
    """Get list of all available genders"""
    if le_gender:
        return jsonify({'genders': le_gender.classes_.tolist()}), 200
    return jsonify({'genders': []}), 200

@app.route('/api/skills', methods=['GET'])
def get_skills():
    """Get list of all available skills"""
    if mlb_skills:
        skills = mlb_skills.classes_.tolist()
        return jsonify({'skills': skills}), 200
    return jsonify({'error': 'Skills data not available'}), 500

@app.route('/api/projects', methods=['GET'])
def get_projects():
    """Get list of all available projects"""
    if mlb_projects:
        projects = mlb_projects.classes_.tolist()
        return jsonify({'projects': projects}), 200
    return jsonify({'error': 'Projects data not available'}), 500

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'model_loaded': model is not None,
        'timestamp': datetime.utcnow().isoformat()
    }), 200

# Error handlers
@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Endpoint not found'}), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({'error': 'Internal server error'}), 500

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
        print("✅ Database tables created!")
    
    print("🚀 Starting Career Prediction API Server...")
    print("📊 Model loaded:", model is not None)
    print("🌐 Server running on http://localhost:5000")
    app.run(debug=True, host='0.0.0.0', port=5000)
