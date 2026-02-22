import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  Brain, 
  Zap, 
  Target, 
  TrendingUp, 
  Users, 
  Star,
  ArrowRight,
  Play,
  CheckCircle,
  Sparkles,
  BarChart3,
  Lightbulb
} from 'lucide-react';

const HeroSection = () => {
  const { user } = useAuth();
  const [currentText, setCurrentText] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  const heroTexts = [
    "FusionAI - Discover Your Perfect Career Path",
    "FusionAI - AI-Powered Career Guidance",
    "FusionAI - Unlock Your Professional Potential",
    "FusionAI - Find Your Dream Job Today"
  ];

  const features = [
    {
      icon: <Brain size={24} />,
      title: "AI-Powered Analysis",
      description: "Advanced machine learning algorithms analyze your skills and preferences"
    },
    {
      icon: <Target size={24} />,
      title: "Precise Matching",
      description: "Get accurate career recommendations based on your profile"
    },
    {
      icon: <TrendingUp size={24} />,
      title: "Growth Insights",
      description: "Understand career growth potential and salary expectations"
    },
    {
      icon: <Users size={24} />,
      title: "Community Support",
      description: "Connect with professionals and get mentorship opportunities"
    }
  ];

  const stats = [
    { number: "10K+", label: "Students Helped" },
    { number: "95%", label: "Success Rate" },
    { number: "500+", label: "Career Paths" },
    { number: "24/7", label: "AI Support" }
  ];

  const testimonials = [
    {
      quote: "FusionAI helped me discover my passion for data science. The AI analysis was incredibly accurate!",
      author: "Sarah Johnson",
      role: "Data Scientist at Google",
      avatar: "SJ"
    },
    {
      quote: "I was lost in my career choices until I used FusionAI. Now I'm thriving in software engineering.",
      author: "Mike Chen",
      role: "Software Engineer at Microsoft",
      avatar: "MC"
    },
    {
      quote: "The career predictions were spot-on. I got my dream job within 3 months of using the platform.",
      author: "Emily Rodriguez",
      role: "Product Manager at Amazon",
      avatar: "ER"
    }
  ];

  useEffect(() => {
    setIsVisible(true);
    const interval = setInterval(() => {
      setCurrentText((prev) => (prev + 1) % heroTexts.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="hero-section cyber-bg">
      {/* Animated Background Elements */}
      <div className="hero-background">
        <div className="floating-shape shape-1"></div>
        <div className="floating-shape shape-2"></div>
        <div className="floating-shape shape-3"></div>
        <div className="floating-shape shape-4"></div>
      </div>
      
      {/* Floating Particles */}
      <div className="particle-container">
        {[...Array(20)].map((_, i) => (
          <div 
            key={i} 
            className="particle floating-element"
            style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 6}s`,
              animationDuration: `${6 + Math.random() * 4}s`
            }}
          />
        ))}
      </div>
      
      {/* Matrix Rain Effect */}
      <div className="matrix-rain">
        {[...Array(50)].map((_, i) => (
          <div 
            key={i}
            className="matrix-char"
            style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 10}s`,
              animationDuration: `${10 + Math.random() * 5}s`
            }}
          >
            {String.fromCharCode(0x30A0 + Math.random() * 96)}
          </div>
        ))}
      </div>

      <div className="hero-content">
        {/* Main Hero Content */}
        <div className="hero-main">
          <div className="hero-badge" style={{ 
            background: 'rgba(255, 255, 255, 0.25)', 
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.4)',
            color: '#ffffff',
            textShadow: '0 1px 3px rgba(0, 0, 0, 0.3)'
          }}>
            <Sparkles size={16} style={{ color: '#ffffff' }} />
            <span style={{ color: '#ffffff', fontWeight: 600 }}>FusionAI - AI-Powered Career Prediction</span>
          </div>
          
          <h1 className="hero-title fusionai-title" style={{ 
            color: '#ffffff',
            textShadow: '0 2px 20px rgba(255, 255, 255, 0.9), 0 0 40px rgba(255, 255, 255, 0.6), 0 0 60px rgba(255, 255, 255, 0.4)'
          }}>
            <span className="hero-title-line" style={{ color: '#ffffff', WebkitTextFillColor: '#ffffff' }}>
              {heroTexts[currentText]}
            </span>
          </h1>
          
          <p className="hero-subtitle">
            Discover your ideal career path with our advanced AI technology. 
            Get personalized recommendations, skill assessments, and career insights 
            that will guide you towards success.
          </p>

          <div className="hero-cta">
            {user ? (
              <div className="cta-buttons">
                <Link to="/predict" className="btn btn-primary btn-large">
                  <Zap size={20} />
                  <span>Start Prediction</span>
                  <ArrowRight size={20} />
                </Link>
                <Link to="/dashboard" className="btn btn-outline btn-large">
                  <BarChart3 size={20} />
                  <span>View Dashboard</span>
                </Link>
              </div>
            ) : (
              <div className="cta-buttons">
                <Link to="/register" className="btn btn-primary btn-large btn-fusionai">
                  <Sparkles size={20} />
                  <span>Get Started Free</span>
                  <ArrowRight size={20} />
                </Link>
                <button className="btn btn-outline btn-large">
                  <Play size={20} />
                  <span>Watch Demo</span>
                </button>
              </div>
            )}
          </div>

          {/* Trust Indicators */}
          <div className="trust-indicators">
            <div className="trust-text">
              <CheckCircle size={16} />
              <span>No credit card required</span>
            </div>
            <div className="trust-text">
              <CheckCircle size={16} />
              <span>Free forever plan</span>
            </div>
            <div className="trust-text">
              <CheckCircle size={16} />
              <span>Privacy protected</span>
            </div>
          </div>
        </div>

        {/* Hero Visual */}
        <div className="hero-visual">
          <div className="hero-card">
            <div className="hero-card-header">
              <div className="hero-card-avatar">
                <Brain size={24} />
              </div>
              <div className="hero-card-info">
                <h3>AI Career Analysis</h3>
                <p>Analyzing your profile...</p>
              </div>
              <div className="hero-card-status">
                <div className="status-dot online"></div>
              </div>
            </div>
            
            <div className="hero-card-content">
              <div className="analysis-item">
                <div className="analysis-label">Skills Match</div>
                <div className="analysis-bar">
                  <div className="analysis-fill" style={{ width: '85%' }}></div>
                </div>
                <div className="analysis-value">85%</div>
              </div>
              
              <div className="analysis-item">
                <div className="analysis-label">Interest Alignment</div>
                <div className="analysis-bar">
                  <div className="analysis-fill" style={{ width: '92%' }}></div>
                </div>
                <div className="analysis-value">92%</div>
              </div>
              
              <div className="analysis-item">
                <div className="analysis-label">Career Fit</div>
                <div className="analysis-bar">
                  <div className="analysis-fill" style={{ width: '78%' }}></div>
                </div>
                <div className="analysis-value">78%</div>
              </div>
            </div>
            
            <div className="hero-card-footer">
              <div className="recommended-career">
                <Lightbulb size={16} />
                <span>Recommended: Software Engineer</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="hero-features">
        <div className="features-grid">
          {features.map((feature, index) => (
            <div key={index} className="feature-card">
              <div className="feature-icon">
                {feature.icon}
              </div>
              <h3 className="feature-title">{feature.title}</h3>
              <p className="feature-description">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Stats Section */}
      <div className="hero-stats">
        <div className="stats-grid">
          {stats.map((stat, index) => (
            <div key={index} className="stats-card">
              <div className="stats-number">{stat.number}</div>
              <div className="stats-label">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Testimonials Section */}
      <div className="hero-testimonials">
        <h2 className="testimonials-title">What Our Users Say</h2>
        <div className="testimonials-grid">
          {testimonials.map((testimonial, index) => (
            <div key={index} className="testimonial-card">
              <div className="testimonial-quote">
                "{testimonial.quote}"
              </div>
              <div className="testimonial-author">
                <div className="testimonial-avatar">
                  {testimonial.avatar}
                </div>
                <div className="testimonial-info">
                  <h4>{testimonial.author}</h4>
                  <p>{testimonial.role}</p>
                  <div className="testimonial-rating">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={16} className="star-filled" />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HeroSection;




