import React, { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { 
  Brain, Target, TrendingUp, AlertCircle, CheckCircle, Download, 
  FileText, Sparkles, Zap, Star, Award, Clock, Users, BarChart3,
  ChevronDown, ChevronUp, Info, Lightbulb, Rocket, Briefcase,
  Heart, MessageCircle, Camera, Send
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Confetti from 'react-confetti';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import axios from 'axios';
import toast from 'react-hot-toast';
import FaceDetection from './FaceDetection';

const PredictionForm = () => {
  const [loading, setLoading] = useState(false);
  const [predictionResult, setPredictionResult] = useState(null);
  const [availableSkills, setAvailableSkills] = useState([]);
  const [availableProjects, setAvailableProjects] = useState([]);
  const [availableCareers, setAvailableCareers] = useState([]);
  const [availablePersonalityTypes, setAvailablePersonalityTypes] = useState([]);
  const [availableDnaTraits, setAvailableDnaTraits] = useState([]);
  const [availableEmotionalReactions, setAvailableEmotionalReactions] = useState([]);
  const [availableGenders, setAvailableGenders] = useState([]);
  const [showConfetti, setShowConfetti] = useState(false);
  const [expandedSections, setExpandedSections] = useState({
    skills: false,
    projects: false,
    personality: false,
    faceDetection: false
  });
  const [detectedExpression, setDetectedExpression] = useState(null);
  const [triggerFaceDetection, setTriggerFaceDetection] = useState(false);
  const faceDetectionRef = useRef(null);
  const [feedbackRating, setFeedbackRating] = useState(0);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  
  const { register, handleSubmit, formState: { errors }, watch, setValue } = useForm();

  // MBTI code to full name mapping
  const MBTI_FULL = {
    INTJ: 'Architect', INTP: 'Logician', ENTJ: 'Commander', ENTP: 'Debater',
    INFJ: 'Advocate', INFP: 'Mediator', ENFJ: 'Protagonist', ENFP: 'Campaigner',
    ISTJ: 'Logistician', ISFJ: 'Defender', ESTJ: 'Executive', ESFJ: 'Consul',
    ISTP: 'Virtuoso', ISFP: 'Adventurer', ESTP: 'Entrepreneur', ESFP: 'Entertainer'
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [skillsRes, projectsRes, careersRes, personalityRes, dnaRes, emotionRes, genderRes] = await Promise.all([
        axios.get('/api/skills'),
        axios.get('/api/projects'),
        axios.get('/api/careers'),
        axios.get('/api/personality-types'),
        axios.get('/api/dna-traits'),
        axios.get('/api/emotional-reactions'),
        axios.get('/api/genders')
      ]);
      
      setAvailableSkills(skillsRes.data.skills || []);
      setAvailableProjects(projectsRes.data.projects || []);
      setAvailableCareers(careersRes.data.careers || []);
      setAvailablePersonalityTypes(personalityRes.data.personality_types || []);
      setAvailableDnaTraits(dnaRes.data.dna_traits || []);
      setAvailableEmotionalReactions(emotionRes.data.emotional_reactions || []);
      setAvailableGenders(genderRes.data.genders || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load form data');
    }
  };

  const handleFaceExpressionDetected = (expressionData) => {
    setDetectedExpression(expressionData);
  };

  const handleDetectionComplete = (expressionData) => {
    console.log('📥 handleDetectionComplete called in PredictionForm');
    console.log('📥 expressionData received:', expressionData);
    console.log('📥 expressionData type:', typeof expressionData);
    console.log('📥 expressionData.expression:', expressionData?.expression);
    console.log('📥 expressionData keys:', expressionData ? Object.keys(expressionData) : 'null');
    
    // CRITICAL: Check MULTIPLE sources for the expression data
    const finalExpressionData = expressionData || 
                                window.lastDetectedExpression || 
                                (window.detectedEmotion ? {
                                  expression: window.detectedEmotion,
                                  confidence: window.detectedEmotionConfidence || 0.7
                                } : null) ||
                                (() => {
                                  try {
                                    const stored = sessionStorage.getItem('lastDetectedExpression');
                                    return stored ? JSON.parse(stored) : null;
                                  } catch (e) {
                                    return null;
                                  }
                                })();
    console.log('📥 Final expressionData to use:', finalExpressionData);
    console.log('📥 Sources checked: expressionData, window.lastDetectedExpression, window.detectedEmotion, sessionStorage');
    
    // Clear all timeouts and intervals since we're completing now
    if (window.faceDetectionFallbackTimeout) {
      clearTimeout(window.faceDetectionFallbackTimeout);
      window.faceDetectionFallbackTimeout = null;
    }
    if (window.faceDetectionFinalTimeout) {
      clearTimeout(window.faceDetectionFinalTimeout);
      window.faceDetectionFinalTimeout = null;
    }
    if (window.faceDetectionCheckInterval) {
      clearInterval(window.faceDetectionCheckInterval);
      window.faceDetectionCheckInterval = null;
    }
    
    // Reset trigger immediately to prevent re-triggering
    setTriggerFaceDetection(false);
    
    if (finalExpressionData && finalExpressionData.expression) {
      console.log('✅ Expression detected:', finalExpressionData.expression, 'with confidence:', finalExpressionData.confidence);
      setDetectedExpression(finalExpressionData);
      toast.success(`✅ Detected expression: ${finalExpressionData.expression} (${(finalExpressionData.confidence * 100).toFixed(1)}%)`, { id: 'face-detection' });
    } else {
      console.log('⚠️ No expression detected in expressionData');
      console.log('⚠️ expressionData value:', JSON.stringify(finalExpressionData));
      console.log('⚠️ window.lastDetectedExpression:', window.lastDetectedExpression);
      setDetectedExpression(null); // Set to null explicitly
      toast.error('⚠️ Could not detect facial expression. Proceeding without it.', { id: 'face-detection' });
    }
    
    // Proceed immediately - don't wait for state updates
    console.log('🚀 Proceeding with form submission immediately...');
    const data = window.pendingFormData;
    if (!data) {
      console.error('❌ Form data not found in handleDetectionComplete');
      toast.error('Form data not found');
      return;
    }

    setLoading(true);
    setPredictionResult(null);
    toast.dismiss('face-detection');

    // CRITICAL: Use finalExpressionData (with fallback) to build payload
    // Ensure we ALWAYS have a valid expression object
    let expressionPayload = null;
    
    if (finalExpressionData && finalExpressionData.expression) {
      expressionPayload = {
        expression: finalExpressionData.expression,
        confidence: finalExpressionData.confidence || 0.7
      };
      console.log('✅ Built expressionPayload:', expressionPayload);
    } else {
      console.error('❌ CRITICAL: No expression data available!');
      console.error('❌ finalExpressionData:', finalExpressionData);
      console.error('❌ window.lastDetectedExpression:', window.lastDetectedExpression);
      console.error('❌ detectedExpression state:', detectedExpression);
    }
    
    console.log('📦 Expression payload to send:', expressionPayload);
    console.log('📦 Full payload keys:', Object.keys(data));
    
    const payload = {
      ...data,
      detectedExpression: expressionPayload
    };
    
    // CRITICAL: Double-check the payload before sending
    console.log('📡 Sending prediction request with detectedExpression:', payload.detectedExpression);
    console.log('📡 Full payload detectedExpression (stringified):', JSON.stringify(payload.detectedExpression));
    console.log('📡 Payload has detectedExpression key:', 'detectedExpression' in payload);
    console.log('📡 Payload detectedExpression value:', payload.detectedExpression);
    
    // CRITICAL: Add a small delay to ensure backend cache is ready
    // Sometimes emotion detection completes just before this, so wait 500ms
    setTimeout(() => {
      console.log('📡 Sending prediction request NOW with detectedExpression:', payload.detectedExpression);
      axios.post('/api/predict', payload)
        .then(response => {
          console.log('✅ Prediction successful:', response.data);
          setPredictionResult(response.data);
          setShowConfetti(true);
          setTimeout(() => setShowConfetti(false), 4000);
          toast.success('🎉 Prediction completed successfully!');
        })
        .catch(error => {
          console.error('❌ Prediction error:', error);
          toast.error(error.response?.data?.error || 'Prediction failed');
        })
        .finally(() => {
          console.log('🏁 Prediction process finished');
          setLoading(false);
          setTriggerFaceDetection(false);
          window.pendingFormData = null;
        });
    }, 500); // 500ms delay to ensure backend cache is ready
  };

  const proceedWithSubmission = async () => {
    console.log('📤 proceedWithSubmission called');
    
    const data = window.pendingFormData;
    if (!data) {
      console.error('❌ Form data not found in proceedWithSubmission');
      toast.error('Form data not found');
      setTriggerFaceDetection(false);
      return;
    }

    console.log('🔄 Starting prediction API call...');
    setLoading(true);
    setPredictionResult(null);
    toast.dismiss('face-detection');

    try {
      const payload = {
        ...data,
        detectedExpression: detectedExpression ? {
          expression: detectedExpression.expression,
          confidence: detectedExpression.confidence
        } : null
      };
      
      console.log('📡 Sending prediction request with data:', { ...payload, Skills: '[hidden]', Projects: '[hidden]' });
      
      const response = await axios.post('/api/predict', payload);

      console.log('✅ Prediction successful:', response.data);
      setPredictionResult(response.data);
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 4000);
      toast.success('🎉 Prediction completed successfully!');
    } catch (error) {
      console.error('❌ Prediction error:', error);
      toast.error(error.response?.data?.error || 'Prediction failed');
    } finally {
      console.log('🏁 Prediction process finished');
      setLoading(false);
      setTriggerFaceDetection(false);
      window.pendingFormData = null;
    }
  };

  const onSubmit = async (data) => {
    // Prevent double submission
    if (loading || triggerFaceDetection) {
      console.log('Form submission blocked: loading=', loading, 'triggerFaceDetection=', triggerFaceDetection);
      return;
    }

    console.log('📝 Form submitted, starting face detection process...');
    
    // Reset detected expression
    setDetectedExpression(null);
    
    // Store form data for later submission
    window.pendingFormData = {
      ...data,
      Skills: data.Skills.join(', '),
      Projects: data.Projects.join(', ')
    };
    
    // Trigger face detection before submitting
    console.log('🎬 Triggering face detection...');
    toast.loading('Detecting facial expression... Please look at your camera.', { id: 'face-detection', duration: 10000 });
    setTriggerFaceDetection(true);
    
        // CRITICAL: Wait for emotion detection to complete
        // Check every 2 seconds if emotion is ready, proceed when ready
        const checkInterval = setInterval(() => {
          if (window.pendingFormData && !loading) {
            const hasEmotion = detectedExpression || window.lastDetectedExpression || window.detectedEmotion;
            if (hasEmotion) {
              console.log('✅ Emotion detected during check, proceeding with prediction...');
              clearInterval(checkInterval);
              clearTimeout(firstTimeoutId);
              clearTimeout(finalTimeoutId);
              handleDetectionComplete(detectedExpression || window.lastDetectedExpression || 
                (window.detectedEmotion ? { expression: window.detectedEmotion, confidence: window.detectedEmotionConfidence || 0.7 } : null));
            }
          }
        }, 2000); // Check every 2 seconds
        
        // First timeout at 8 seconds - check if we have emotion data
        const firstTimeoutId = setTimeout(() => {
          if (window.pendingFormData && !loading) {
            console.log('⚠️ FIRST TIMEOUT (8s): Checking for detected emotion...');
            clearInterval(checkInterval);
            const hasEmotion = detectedExpression || window.lastDetectedExpression || window.detectedEmotion;
            if (hasEmotion) {
              console.log('✅ Emotion detected, proceeding with prediction...');
              clearTimeout(finalTimeoutId);
              handleDetectionComplete(detectedExpression || window.lastDetectedExpression || 
                (window.detectedEmotion ? { expression: window.detectedEmotion, confidence: window.detectedEmotionConfidence || 0.7 } : null));
            } else {
              console.log('⚠️ No emotion detected yet, waiting 7 more seconds...');
              toast.loading('Still detecting emotion... Please wait...', { id: 'face-detection', duration: 7000 });
            }
          }
        }, 8000); // 8 seconds
        
        // Final fallback timeout - force completion after 15 seconds
        const finalTimeoutId = setTimeout(() => {
          if (window.pendingFormData && !loading) {
            console.log('⚠️ FINAL TIMEOUT (15s): Forcing prediction completion');
            clearInterval(checkInterval);
            setTriggerFaceDetection(false);
            
            // Use whatever emotion we have, or proceed without it
            const finalExpression = detectedExpression || 
                                   window.lastDetectedExpression || 
                                   (window.detectedEmotion ? {
                                     expression: window.detectedEmotion,
                                     confidence: window.detectedEmotionConfidence || 0.7
                                   } : null);
            
            console.log('⚠️ Final expression to use:', finalExpression);
            
            if (finalExpression) {
              toast.success(`Using detected emotion: ${finalExpression.expression}`, { id: 'face-detection' });
              handleDetectionComplete(finalExpression);
            } else {
              toast.error('⚠️ Could not detect emotion. Proceeding without it.', { id: 'face-detection' });
              handleDetectionComplete(null);
            }
          }
        }, 15000); // 15 seconds final timeout
        
        // Store interval and timeout IDs for cleanup
        window.faceDetectionCheckInterval = checkInterval;
        
        // Store both timeout IDs
        window.faceDetectionFallbackTimeout = firstTimeoutId;
        window.faceDetectionFinalTimeout = finalTimeoutId;
  };

  // Handle the case where face detection completes
  useEffect(() => {
    if (window.pendingFormData && detectedExpression !== null && !loading) {
      // Form will be submitted by handleDetectionComplete
    }
  }, [detectedExpression, loading]);

  const generateReport = async () => {
    if (!predictionResult) return;

    try {
      toast.loading('Generating report...', { id: 'report' });
      
      const pdf = new jsPDF();
      const element = document.getElementById('prediction-report');
      
      if (element) {
        const canvas = await html2canvas(element, {
          scale: 2,
          useCORS: true,
          allowTaint: true
        });
        
        const imgData = canvas.toDataURL('image/png');
        const imgWidth = 210;
        const pageHeight = 295;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        let heightLeft = imgHeight;

        let position = 0;

        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;

        while (heightLeft >= 0) {
          position = heightLeft - imgHeight;
          pdf.addPage();
          pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
          heightLeft -= pageHeight;
        }

        pdf.save(`career-prediction-report-${new Date().toISOString().split('T')[0]}.pdf`);
        toast.success('Report downloaded successfully!', { id: 'report' });
      }
    } catch (error) {
      console.error('Report generation error:', error);
      toast.error('Failed to generate report', { id: 'report' });
    }
  };

  // These arrays are now populated from the API in fetchData()

  const COLORS = ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe'];

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  return (
    <div className="min-h-screen" style={{ paddingTop: '100px' }}>
      {showConfetti && <Confetti />}
      
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <motion.div 
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex justify-center mb-6">
            <motion.div 
              className="p-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full"
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <Brain className="h-12 w-12 text-white" />
            </motion.div>
          </div>
          <motion.h1 
            className="text-4xl font-bold text-white mb-4 gradient-text"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            FusionAI Career Prediction
          </motion.h1>
          <motion.p 
            className="text-xl text-gray-200 max-w-3xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            Get personalized career recommendations powered by advanced machine learning and emotion analysis
          </motion.p>
        </motion.div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Form */}
          <motion.div 
            className="xl:col-span-2"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <div className="card">
              <div className="card-header">
                <h2 className="card-title flex items-center">
                  <Target className="h-6 w-6 mr-2 text-primary-600" />
                  Your Profile
                </h2>
                <p className="card-subtitle">Tell us about yourself for accurate predictions</p>
              </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
              {/* Basic Information */}
              <motion.div 
                className="grid grid-cols-1 md:grid-cols-2 gap-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <div className="form-group">
                  <label className="form-label flex items-center">
                    <Users className="h-4 w-4 mr-2" />
                    Gender
                  </label>
                  <select
                    {...register('Gender', { required: 'Gender is required' })}
                    className="form-select"
                    style={{ 
                      backgroundColor: '#ffffff',
                      color: '#111827'
                    }}
                  >
                    <option value="" style={{ color: '#6b7280' }}>Select Gender</option>
                    {availableGenders.map((gender) => (
                      <option key={gender} value={gender} style={{ color: '#111827', backgroundColor: '#ffffff' }}>{gender}</option>
                    ))}
                  </select>
                  {errors.Gender && (
                    <p className="form-error">{errors.Gender.message}</p>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label flex items-center">
                    <Award className="h-4 w-4 mr-2" />
                    CGPA
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="4"
                    {...register('GPA', { 
                      required: 'GPA is required',
                      min: { value: 0, message: 'GPA must be at least 0' },
                      max: { value: 4, message: 'GPA must be at most 4' }
                    })}
                    className="form-input"
                    placeholder="3.5"
                  />
                  {errors.GPA && (
                    <p className="form-error">{errors.GPA.message}</p>
                  )}
                </div>
              </motion.div>

              {/* Skills Section */}
              <motion.div 
                className="form-group"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
              >
                <div className="flex items-center justify-between mb-4">
                  <label className="form-label flex items-center">
                    <Zap className="h-4 w-4 mr-2" />
                    Skills
                  </label>
                  <button
                    type="button"
                    onClick={() => toggleSection('skills')}
                    className="font-medium text-sm flex items-center"
                    style={{ color: '#60a5fa', backgroundColor: 'transparent', border: 'none', cursor: 'pointer' }}
                  >
                    <span style={{ color: '#60a5fa', fontWeight: 600 }}>{expandedSections.skills ? 'Show Less' : 'Show All'}</span>
                    {expandedSections.skills ? <ChevronUp className="h-4 w-4 ml-1" style={{ color: '#60a5fa' }} /> : <ChevronDown className="h-4 w-4 ml-1" style={{ color: '#60a5fa' }} />}
                  </button>
                </div>
                
                <AnimatePresence>
                  <motion.div 
                    className={`grid gap-3 border rounded-16 p-4 bg-white/10 ${
                      expandedSections.skills ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4'
                    } max-h-${expandedSections.skills ? '96' : '48'} overflow-y-auto`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    {availableSkills.slice(0, expandedSections.skills ? availableSkills.length : 20).map((skill) => (
                      <motion.label 
                        key={skill} 
                        className="flex items-center space-x-2 text-sm cursor-pointer hover:bg-white/20 p-2 rounded-lg transition-colors"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <input
                          type="checkbox"
                          value={skill}
                          {...register('Skills')}
                          className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                        />
                        <span className="text-white">{skill}</span>
                      </motion.label>
                    ))}
                  </motion.div>
                </AnimatePresence>
                {errors.Skills && (
                  <p className="form-error">{errors.Skills.message}</p>
                )}
              </motion.div>

              {/* Projects Section */}
              <motion.div 
                className="form-group"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
              >
                <div className="flex items-center justify-between mb-4">
                  <label className="form-label flex items-center">
                    <FileText className="h-4 w-4 mr-2" />
                    Projects
                  </label>
                  <button
                    type="button"
                    onClick={() => toggleSection('projects')}
                    className="font-medium text-sm flex items-center"
                    style={{ color: '#60a5fa', backgroundColor: 'transparent', border: 'none', cursor: 'pointer' }}
                  >
                    <span style={{ color: '#60a5fa', fontWeight: 600 }}>{expandedSections.projects ? 'Show Less' : 'Show All'}</span>
                    {expandedSections.projects ? <ChevronUp className="h-4 w-4 ml-1" style={{ color: '#60a5fa' }} /> : <ChevronDown className="h-4 w-4 ml-1" style={{ color: '#60a5fa' }} />}
                  </button>
                </div>
                
                <AnimatePresence>
                  <motion.div 
                    className={`grid gap-3 border rounded-16 p-4 bg-white/10 ${
                      expandedSections.projects ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4'
                    } max-h-${expandedSections.projects ? '96' : '48'} overflow-y-auto`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    {availableProjects.slice(0, expandedSections.projects ? availableProjects.length : 20).map((project) => (
                      <motion.label 
                        key={project} 
                        className="flex items-center space-x-2 text-sm cursor-pointer hover:bg-white/20 p-2 rounded-lg transition-colors"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <input
                          type="checkbox"
                          value={project}
                          {...register('Projects')}
                          className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                        />
                        <span className="text-white">{project}</span>
                      </motion.label>
                    ))}
                  </motion.div>
                </AnimatePresence>
                {errors.Projects && (
                  <p className="form-error">{errors.Projects.message}</p>
                )}
              </motion.div>

              {/* Internship Count */}
              <motion.div 
                className="form-group"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
              >
                <label className="form-label flex items-center">
                  <Briefcase className="h-4 w-4 mr-2" />
                  Internship Count
                </label>
                <input
                  type="number"
                  min="0"
                  {...register('Internship Count', { 
                    required: 'Internship count is required',
                    min: { value: 0, message: 'Must be 0 or greater' }
                  })}
                  className="form-input"
                  placeholder="2"
                />
                {errors['Internship Count'] && (
                  <p className="form-error">{errors['Internship Count'].message}</p>
                )}
              </motion.div>

              {/* Personality Section */}
              <motion.div 
                className="form-group"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9 }}
              >
                <div className="flex items-center justify-between mb-4">
                  <label className="form-label flex items-center">
                    <Brain className="h-4 w-4 mr-2" />
                    Personality Type
                  </label>
                  <button
                    type="button"
                    onClick={() => toggleSection('personality')}
                    className="text-primary-600 hover:text-primary-700 font-medium text-sm flex items-center"
                  >
                    <Info className="h-4 w-4 mr-1" />
                    {expandedSections.personality ? 'Hide Info' : 'Show Info'}
                  </button>
                </div>
                
                  <select
                    {...register('Personality Type', { required: 'Personality type is required' })}
                    className="form-select"
                    style={{ 
                      backgroundColor: '#ffffff',
                      color: '#111827'
                    }}
                  >
                    <option value="" style={{ color: '#6b7280' }}>Select Personality Type</option>
                    {availablePersonalityTypes.map((type) => {
                      const code = (typeof type === 'string' ? type : String(type)).toUpperCase();
                      const label = MBTI_FULL[code] ? `${code} — ${MBTI_FULL[code]}` : code;
                      return (
                        <option key={code} value={code} style={{ color: '#111827', backgroundColor: '#ffffff' }}>{label}</option>
                      );
                    })}
                  </select>
                
                <AnimatePresence>
                  {expandedSections.personality && (
                    <motion.div 
                      className="mt-4 p-4 bg-blue-50 rounded-16 border border-blue-200"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <p className="text-sm text-blue-800">
                        <Lightbulb className="h-4 w-4 inline mr-2" />
                        Personality types help us understand your work style and preferences for better career matching.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
                
                {errors['Personality Type'] && (
                  <p className="form-error">{errors['Personality Type'].message}</p>
                )}
              </motion.div>

              {/* DNA Cognitive Trait */}
              <motion.div 
                className="form-group"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.0 }}
              >
                <label className="form-label flex items-center">
                  <Star className="h-4 w-4 mr-2" />
                  DNA Cognitive Trait
                </label>
                <select
                  {...register('DNA Cognitive Trait', { required: 'DNA cognitive trait is required' })}
                  className="form-select"
                  style={{ 
                    backgroundColor: '#ffffff',
                    color: '#111827'
                  }}
                >
                  <option value="" style={{ color: '#6b7280' }}>Select Cognitive Trait</option>
                  {availableDnaTraits.map((trait) => (
                    <option key={trait} value={trait} style={{ color: '#111827', backgroundColor: '#ffffff' }}>{trait}</option>
                  ))}
                </select>
                {errors['DNA Cognitive Trait'] && (
                  <p className="form-error">{errors['DNA Cognitive Trait'].message}</p>
                )}
              </motion.div>

              {/* Hidden Face Detection Component for Automatic Detection */}
              <div style={{ position: 'absolute', top: '-9999px', left: '-9999px', width: '640px', height: '480px', overflow: 'hidden', zIndex: -1 }}>
                <FaceDetection
                  ref={faceDetectionRef}
                  triggerDetection={triggerFaceDetection}
                  onDetectionComplete={handleDetectionComplete}
                  showPreview={false}
                  autoDetect={true}
                />
              </div>

              {/* Submit Button */}
              <motion.button
                type="submit"
                disabled={loading}
                className="w-full btn btn-primary py-4 text-lg font-semibold"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.3 }}
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-3"></div>
                    Analyzing Your Profile...
                  </div>
                ) : (
                  <div className="flex items-center justify-center">
                    <Rocket className="h-6 w-6 mr-3" />
                    Predict My Career
                    <Sparkles className="h-5 w-5 ml-3" />
                  </div>
                )}
              </motion.button>

              {/* Feedback Section - Moved to end of form */}
              {predictionResult && (
                <motion.div 
                  className="card mt-8"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8 }}
                >
                  <div className="flex items-center mb-4">
                    <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mr-4">
                      <MessageCircle className="h-6 w-6 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-white">Your Feedback</h3>
                  </div>

                  <p className="text-sm text-gray-200 mb-3">How helpful was this prediction?</p>
                  <div className="flex items-center gap-2 mb-4">
                    {[1,2,3,4,5].map((n) => (
                      <button
                        type="button"
                        key={n}
                        onClick={() => setFeedbackRating(n)}
                        className="p-1 rounded hover-lift"
                        aria-label={`Rate ${n} star${n>1?'s':''}`}
                        disabled={feedbackSubmitted}
                      >
                        <Star
                          className={`h-8 w-8 ${n <= feedbackRating ? 'text-yellow-400' : 'text-gray-300'}`}
                          fill={n <= feedbackRating ? 'currentColor' : 'none'}
                          strokeWidth={n <= feedbackRating ? 0 : 2}
                          style={{ 
                            filter: n <= feedbackRating ? 'drop-shadow(0 0 4px rgba(251, 191, 36, 0.8))' : 'none'
                          }}
                        />
                      </button>
                    ))}
                  </div>

                  <label className="form-label">Comments (optional)</label>
                  <textarea
                    className="form-textarea mb-4"
                    placeholder="Tell us what worked well or what could improve..."
                    rows="3"
                    value={feedbackComment}
                    onChange={(e) => setFeedbackComment(e.target.value)}
                    disabled={feedbackSubmitted}
                  />

                  <button
                    className="btn btn-primary flex items-center gap-2"
                    onClick={async () => {
                      if (feedbackSubmitted || isSubmittingFeedback) return;
                      if (feedbackRating === 0) {
                        toast.error('Please select a star rating');
                        return;
                      }
                      try {
                        setIsSubmittingFeedback(true);
                        await axios.post('/api/feedback', {
                          rating: feedbackRating,
                          comment: feedbackComment,
                          predicted_career: predictionResult?.predicted_career,
                          confidence: predictionResult?.confidence,
                        });
                        setFeedbackSubmitted(true);
                        toast.success('Thanks for your feedback!');
                      } catch (err) {
                        console.error('Feedback submit error:', err);
                        toast.error('Failed to submit feedback');
                      } finally {
                        setIsSubmittingFeedback(false);
                      }
                    }}
                    disabled={feedbackSubmitted || isSubmittingFeedback}
                  >
                    <Send className="h-5 w-5" />
                    {feedbackSubmitted ? 'Feedback submitted' : isSubmittingFeedback ? 'Submitting...' : 'Submit Feedback'}
                  </button>
                </motion.div>
              )}
            </form>
            </div>
          </motion.div>

          {/* Results Sidebar */}
          <motion.div 
            className="space-y-6"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
          {predictionResult && (
            <>
              {/* Main Prediction */}
              <motion.div 
                className="card bg-gradient-to-br from-blue-50 to-purple-50 border-blue-200"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
              >
                <div className="flex items-center mb-6">
                  <div className="p-3 bg-gradient-to-r from-green-500 to-teal-600 rounded-full mr-4">
                    <CheckCircle className="h-8 w-8 text-white" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-white">Prediction Results</h3>
                    <p className="text-gray-200">AI-powered career insights</p>
                  </div>
                </div>
                
                <div className="text-center mb-8">
                  <motion.div 
                    className="text-4xl font-bold text-primary-600 mb-3"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
                  >
                    {predictionResult.predicted_career}
                  </motion.div>
                  <div className="flex items-center justify-center mb-4">
                    <div className="w-24 bg-gray-200 rounded-full h-3 mr-3">
                      <motion.div 
                        className="bg-gradient-to-r from-blue-500 to-purple-600 h-3 rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${predictionResult.confidence * 100}%` }}
                        transition={{ delay: 0.5, duration: 1 }}
                      ></motion.div>
                    </div>
                    <span className="text-lg font-semibold text-primary-600">
                      {(predictionResult.confidence * 100).toFixed(1)}%
                    </span>
                  </div>
                  <p className="text-gray-600">Confidence Score</p>
                </div>

                {/* Top 3 Predictions */}
                <div className="space-y-4">
                  <h4 className="font-semibold text-gray-900 flex items-center">
                    <BarChart3 className="h-5 w-5 mr-2" />
                    Top 3 Career Recommendations:
                  </h4>
                  {predictionResult.top_3_predictions.map((pred, index) => (
                    <motion.div 
                      key={index} 
                      className="flex items-center justify-between p-4 bg-white rounded-16 border border-gray-200"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 * index }}
                    >
                      <div className="flex items-center">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 ${
                          index === 0 ? 'bg-gradient-to-r from-blue-500 to-purple-600' : 'bg-gray-100'
                        }`}>
                          <span className={`text-sm font-bold ${
                            index === 0 ? 'text-white' : 'text-gray-600'
                          }`}>
                            {index + 1}
                          </span>
                        </div>
                        <span className="font-medium text-white">{pred.career}</span>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-semibold text-primary-600">
                          {(pred.probability * 100).toFixed(1)}%
                        </div>
                        <div className={`w-16 h-2 rounded-full ${
                          index === 0 ? 'bg-blue-200' : 'bg-gray-200'
                        }`}>
                          <div 
                            className={`h-2 rounded-full ${
                              index === 0 ? 'bg-gradient-to-r from-blue-500 to-purple-600' : 'bg-gray-400'
                            }`}
                            style={{ width: `${pred.probability * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Download Report Button */}
                <motion.button
                  onClick={generateReport}
                  className="w-full mt-6 btn btn-success flex items-center justify-center"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Download className="h-5 w-5 mr-2" />
                  Download Report
                </motion.button>
              </motion.div>

              {/* Emotion Analysis */}
              {predictionResult.emotion_analysis && (
                <motion.div 
                  className="card bg-gradient-to-br from-green-50 to-blue-50 border-green-200"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                >
                  <div className="flex items-center mb-4">
                    <div className="p-3 bg-gradient-to-r from-green-500 to-teal-600 rounded-full mr-4">
                      <Brain className="h-6 w-6 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-white">Emotion Analysis</h3>
                  </div>
                  
                  <div className="mb-4">
                    <div className="text-lg font-semibold text-green-600 mb-2">
                      Detected Emotion: {predictionResult.emotion_analysis.detected_emotion}
                    </div>
                    <div className="text-white bg-white/10 p-4 rounded-12 border border-green-400/30">
                      {predictionResult.emotion_analysis.recommendations}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Feature Importance */}
              <motion.div 
                className="card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
              >
                <div className="flex items-center mb-4">
                  <div className="p-3 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full mr-4">
                    <TrendingUp className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-white">Key Factors</h3>
                </div>
                
                <div className="space-y-3">
                  <p className="text-gray-200 mb-4">
                    These factors most influenced your career prediction:
                  </p>
                  {predictionResult.top_features.map((feature, index) => (
                    <motion.div 
                      key={index} 
                      className="flex items-center justify-between"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 * index }}
                    >
                      <span className="text-white">{feature}</span>
                      <div className="flex items-center">
                        <div className="w-24 bg-gray-200 rounded-full h-2 mr-2">
                          <motion.div 
                            className="bg-gradient-to-r from-purple-500 to-pink-600 h-2 rounded-full"
                            initial={{ width: 0 }}
                            animate={{ width: `${(predictionResult.feature_importance[index] / Math.max(...predictionResult.feature_importance)) * 100}%` }}
                            transition={{ delay: 0.2 * index, duration: 0.8 }}
                          ></motion.div>
                        </div>
                        <span className="text-sm text-gray-300">
                          {(predictionResult.feature_importance[index] * 100).toFixed(1)}%
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </>
          )}

          {/* Instructions */}
          {!predictionResult && (
            <motion.div 
              className="card bg-gradient-to-br from-gray-50 to-blue-50"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <div className="flex items-center mb-6">
                <div className="p-3 bg-gradient-to-r from-gray-500 to-blue-600 rounded-full mr-4">
                  <AlertCircle className="h-8 w-8 text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white">How it Works</h3>
                  <p className="text-gray-200">AI-powered career prediction</p>
                </div>
              </div>
              
              <div className="space-y-6">
                {[
                  {
                    step: 1,
                    title: "Fill out your profile",
                    description: "Provide accurate information about your skills, experience, and personality",
                    icon: <Target className="h-6 w-6" />
                  },
                  {
                    step: 2,
                    title: "AI Analysis",
                    description: "Our advanced machine learning model analyzes your profile",
                    icon: <Brain className="h-6 w-6" />
                  },
                  {
                    step: 3,
                    title: "Get Recommendations",
                    description: "Receive personalized career suggestions with confidence scores",
                    icon: <Award className="h-6 w-6" />
                  }
                ].map((item, index) => (
                  <motion.div 
                    key={index}
                    className="flex items-start"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 * index }}
                  >
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mr-4 text-white">
                      {item.icon}
                    </div>
                    <div>
                      <h4 className="font-semibold text-white mb-1">{item.title}</h4>
                      <p className="text-sm text-gray-200">{item.description}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
          </motion.div>
        </div>
      </div>

      {/* Hidden Report Template */}
      {predictionResult && (
        <div id="prediction-report" className="hidden" style={{ backgroundColor: '#ffffff', minHeight: '100vh' }}>
          <div className="bg-white p-8" style={{ backgroundColor: '#ffffff', color: '#000000' }}>
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold mb-2" style={{ color: '#000000', fontWeight: 'bold' }}>Career Prediction Report</h1>
              <p style={{ color: '#374151', fontSize: '14px' }}>Generated on {new Date().toLocaleDateString()}</p>
            </div>
            
            <div className="mb-8">
              <h2 className="text-2xl font-bold mb-4" style={{ color: '#000000', fontWeight: 'bold' }}>Prediction Results</h2>
              <div className="p-6 rounded-lg" style={{ backgroundColor: '#dbeafe', border: '1px solid #93c5fd' }}>
                <h3 className="text-xl font-semibold mb-2" style={{ color: '#1e3a8a', fontWeight: '600' }}>
                  Recommended Career: {predictionResult.predicted_career}
                </h3>
                <p style={{ color: '#1e40af', fontSize: '16px', fontWeight: '500' }}>
                  Confidence Score: {(predictionResult.confidence * 100).toFixed(1)}%
                </p>
              </div>
            </div>

            <div className="mb-8">
              <h2 className="text-2xl font-bold mb-4" style={{ color: '#000000', fontWeight: 'bold' }}>Top 3 Career Recommendations</h2>
              <div className="space-y-3">
                {predictionResult.top_3_predictions.map((pred, index) => (
                  <div key={index} className="flex justify-between items-center p-4 rounded-lg" style={{ backgroundColor: '#f3f4f6', border: '1px solid #d1d5db' }}>
                    <span className="font-medium" style={{ color: '#111827', fontSize: '16px', fontWeight: '500' }}>{pred.career}</span>
                    <span style={{ color: '#2563eb', fontSize: '16px', fontWeight: '600' }}>
                      {(pred.probability * 100).toFixed(1)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {predictionResult.emotion_analysis && (
              <div className="mb-8">
                <h2 className="text-2xl font-bold mb-4" style={{ color: '#000000', fontWeight: 'bold' }}>Emotion Analysis</h2>
                <div className="p-6 rounded-lg" style={{ backgroundColor: '#dcfce7', border: '1px solid #86efac' }}>
                  <p style={{ color: '#166534', fontSize: '16px' }}>
                    <strong style={{ color: '#166534', fontWeight: '600' }}>Detected Emotion:</strong> {predictionResult.emotion_analysis.detected_emotion}
                  </p>
                  <p style={{ color: '#166534', fontSize: '16px', marginTop: '8px' }}>
                    <strong style={{ color: '#166534', fontWeight: '600' }}>Recommendation:</strong> {predictionResult.emotion_analysis.recommendations}
                  </p>
                </div>
              </div>
            )}

            <div className="mb-8">
              <h2 className="text-2xl font-bold mb-4" style={{ color: '#000000', fontWeight: 'bold' }}>Key Influencing Factors</h2>
              <div className="space-y-2">
                {predictionResult.top_features.map((feature, index) => (
                  <div key={index} className="flex justify-between items-center p-3 rounded-lg" style={{ backgroundColor: '#f3f4f6', border: '1px solid #d1d5db' }}>
                    <span style={{ color: '#111827', fontSize: '15px' }}>{feature}</span>
                    <span style={{ color: '#374151', fontSize: '15px', fontWeight: '500' }}>
                      {(predictionResult.feature_importance[index] * 100).toFixed(1)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="text-center text-sm" style={{ marginTop: '40px', paddingTop: '20px', borderTop: '1px solid #e5e7eb' }}>
              <p style={{ color: '#6b7280', fontSize: '12px', marginBottom: '4px' }}>This report was generated by FusionAI - AI-Powered Career Prediction System</p>
              <p style={{ color: '#6b7280', fontSize: '12px' }}>For more information, visit our application at localhost:5000</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PredictionForm;