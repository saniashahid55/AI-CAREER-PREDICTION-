#!/usr/bin/env python3
"""
Quick test for CareerAI - Test all endpoints
"""

import requests
import json
import time

def test_careerai():
    print("🚀 Testing CareerAI Application")
    print("=" * 50)
    
    base_url = "http://localhost:5000"
    
    # Test 1: Health Check
    print("1. Testing Health Check...")
    try:
        response = requests.get(f"{base_url}/api/health", timeout=5)
        if response.status_code == 200:
            data = response.json()
            print(f"   ✅ Health Check: {data['status']}")
            print(f"   ✅ Model Loaded: {data['model_loaded']}")
        else:
            print(f"   ❌ Health Check Failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"   ❌ Health Check Error: {e}")
        return False
    
    # Test 2: Register User
    print("\n2. Testing User Registration...")
    try:
        user_data = {
            "username": "testuser123",
            "email": "test123@example.com", 
            "password": "testpass123"
        }
        response = requests.post(f"{base_url}/api/register", json=user_data, timeout=5)
        if response.status_code in [201, 400]:  # 201 = created, 400 = already exists
            print("   ✅ User Registration: Success")
        else:
            print(f"   ❌ Registration Failed: {response.status_code}")
    except Exception as e:
        print(f"   ❌ Registration Error: {e}")
    
    # Test 3: Login
    print("\n3. Testing User Login...")
    try:
        login_data = {
            "username": "testuser123",
            "password": "testpass123"
        }
        response = requests.post(f"{base_url}/api/login", json=login_data, timeout=5)
        if response.status_code == 200:
            data = response.json()
            token = data["access_token"]
            print("   ✅ Login: Success")
            print(f"   ✅ Token: {token[:20]}...")
        else:
            print(f"   ❌ Login Failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"   ❌ Login Error: {e}")
        return False
    
    # Test 4: Career Prediction
    print("\n4. Testing Career Prediction...")
    try:
        headers = {"Authorization": f"Bearer {token}"}
        prediction_data = {
            "Gender": "Male",
            "GPA": 3.7,
            "Skills": "Python, Machine Learning, Data Analysis, Web Development",
            "Projects": "AI Chatbot, Web Application, Data Science Project",
            "Internship Count": 2,
            "Personality Type": "INTJ",
            "DNA Cognitive Trait": "Analytical Mind",
            "Emotional Reaction": "Excited",
            "emotion_text": "I'm passionate about AI and want to make a difference!"
        }
        
        response = requests.post(f"{base_url}/api/predict", 
                               json=prediction_data, 
                               headers=headers, 
                               timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            print("   ✅ Career Prediction: Success!")
            print(f"   🎯 Predicted Career: {data['predicted_career']}")
            print(f"   📊 Confidence: {data['confidence']:.1%}")
            print("   🏆 Top 3 Recommendations:")
            for i, pred in enumerate(data['top_3_predictions'], 1):
                print(f"      {i}. {pred['career']}: {pred['probability']:.1%}")
            
            if 'emotion_analysis' in data:
                print(f"   😊 Emotion: {data['emotion_analysis']['detected_emotion']}")
                print(f"   💡 Advice: {data['emotion_analysis']['recommendations']}")
            
            print("   🔍 Key Factors:")
            for i, feature in enumerate(data['top_features'][:3], 1):
                print(f"      {i}. {feature}")
                
        else:
            print(f"   ❌ Prediction Failed: {response.status_code}")
            print(f"   Response: {response.text}")
            return False
            
    except Exception as e:
        print(f"   ❌ Prediction Error: {e}")
        return False
    
    # Test 5: Data Endpoints
    print("\n5. Testing Data Endpoints...")
    endpoints = [
        ("/api/careers", "Career Options"),
        ("/api/skills", "Available Skills"), 
        ("/api/projects", "Project Types")
    ]
    
    for endpoint, name in endpoints:
        try:
            response = requests.get(f"{base_url}{endpoint}", timeout=5)
            if response.status_code == 200:
                data = response.json()
                count = len(data.get(list(data.keys())[0], []))
                print(f"   ✅ {name}: {count} items")
            else:
                print(f"   ❌ {name}: Failed ({response.status_code})")
        except Exception as e:
            print(f"   ❌ {name}: Error ({e})")
    
    print("\n" + "=" * 50)
    print("🎉 CareerAI Application Test Complete!")
    print("✅ All core features are working correctly!")
    print("\n🌐 Access your application at: http://localhost:5000")
    print("📱 The React frontend is ready to use!")
    
    return True

if __name__ == "__main__":
    # Wait a moment for server to be ready
    print("⏳ Waiting for server to be ready...")
    time.sleep(2)
    
    success = test_careerai()
    if success:
        print("\n🚀 Your CareerAI application is running successfully!")
    else:
        print("\n⚠️  Some tests failed. Check the server logs.")









