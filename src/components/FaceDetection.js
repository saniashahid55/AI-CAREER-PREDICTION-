import React, { useState, useRef, useEffect, forwardRef, useImperativeHandle } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, X, Smile, Frown, Meh, Heart, Zap } from 'lucide-react';
import axios from 'axios';

const FaceDetection = forwardRef(({ onExpressionDetected, showPreview = true, autoDetect = true, triggerDetection = false, onDetectionComplete = null }, ref) => {
  // Store callback in ref to avoid stale closures
  const onDetectionCompleteRef = useRef(onDetectionComplete);
  
  useEffect(() => {
    onDetectionCompleteRef.current = onDetectionComplete;
  }, [onDetectionComplete]);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [isDetecting, setIsDetecting] = useState(false);
  const [currentExpression, setCurrentExpression] = useState(null);
  const [error, setError] = useState(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [detectionHistory, setDetectionHistory] = useState([]);
  const [isAutoDetecting, setIsAutoDetecting] = useState(false);
  const isAutoDetectingRef = useRef(false);
  const detectionTimeoutRef = useRef(null);
  const maxDetectionTimeRef = useRef(10000); // 10 seconds - increased to allow more time
  const detectionAttemptsRef = useRef(0);
  const maxDetectionAttemptsRef = useRef(60); // 60 attempts
  const expressionSamplesRef = useRef([]);
  const minSamplesRef = useRef(5); // Increased to 5 samples for better accuracy
  const detectionIntervalRef = useRef(null);

  // Emotion labels: Happy, Sad, Neutral, Excited, Uninterested
  const EMOTION_LABELS = ['happy', 'sad', 'neutral', 'excited', 'uninterested'];
  
  // Expose methods via ref
  useImperativeHandle(ref, () => ({
    startDetection: startDetectionForCapture,
    stopDetection: stopDetection
  }));

  const expressionIcons = {
    happy: <Smile className="h-6 w-6 text-yellow-400" />,
    sad: <Frown className="h-6 w-6 text-blue-400" />,
    neutral: <Meh className="h-6 w-6 text-gray-400" />,
    excited: <Zap className="h-6 w-6 text-purple-400" />,
    uninterested: <Meh className="h-6 w-6 text-orange-400" />
  };

  const expressionColors = {
    happy: 'from-yellow-400 to-orange-500',
    sad: 'from-blue-400 to-indigo-500',
    neutral: 'from-gray-400 to-slate-500',
    excited: 'from-purple-400 to-pink-500',
    uninterested: 'from-orange-400 to-red-500'
  };

  useEffect(() => {
    return () => {
      stopDetection();
      if (detectionIntervalRef.current) {
        clearInterval(detectionIntervalRef.current);
      }
    };
  }, []);

  // Handle trigger detection from parent
  useEffect(() => {
    if (triggerDetection && !isStreaming && !isAutoDetectingRef.current) {
      console.log(`Trigger detection: ${triggerDetection}, Streaming: ${isStreaming}`);
      
      console.log('✅ Starting face detection...');
      detectionAttemptsRef.current = 0;
      expressionSamplesRef.current = [];
      startDetectionForCapture();
      
      detectionTimeoutRef.current = setTimeout(() => {
        console.log('⏱️ Face detection timeout reached!');
        if (isAutoDetectingRef.current) {
          // Use the best emotion from samples if available
          let bestEmotion = null;
          if (expressionSamplesRef.current.length > 0) {
            // Get the most common emotion from samples
            const emotionCounts = {};
            expressionSamplesRef.current.forEach(sample => {
              if (!emotionCounts[sample.expression]) {
                emotionCounts[sample.expression] = { count: 0, totalConfidence: 0 };
              }
              emotionCounts[sample.expression].count++;
              emotionCounts[sample.expression].totalConfidence += sample.confidence;
            });
            
            const bestExpression = Object.keys(emotionCounts).reduce((a, b) => 
              emotionCounts[a].count > emotionCounts[b].count ? a : b
            );
            const avgConfidence = emotionCounts[bestExpression].totalConfidence / emotionCounts[bestExpression].count;
            
            bestEmotion = {
              expression: bestExpression,
              confidence: avgConfidence
            };
            console.log(`⏱️ Timeout: Using best emotion from samples: ${bestExpression} (${(avgConfidence * 100).toFixed(1)}%)`);
          }
          
          const callback = onDetectionCompleteRef.current || onDetectionComplete;
          if (callback) {
            callback(bestEmotion);
          }
          stopDetection();
        }
      }, maxDetectionTimeRef.current);
    }
    
    return () => {
      if (detectionTimeoutRef.current) {
        clearTimeout(detectionTimeoutRef.current);
      }
    };
  }, [triggerDetection, isStreaming]);

  const startDetectionForCapture = async () => {
    try {
      isAutoDetectingRef.current = true;
      setIsAutoDetecting(true);
      
      console.log('Requesting camera access...');
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user'
        } 
      });
      
      if (videoRef.current) {
        console.log('Setting video stream...');
        videoRef.current.srcObject = stream;
        videoRef.current.width = 640;
        videoRef.current.height = 480;
        
        setIsStreaming(true);
        setIsDetecting(true);
        
        // Wait for video to be ready
        await new Promise((resolve) => {
          if (videoRef.current) {
            const checkReady = () => {
              if (videoRef.current && videoRef.current.readyState >= 2) {
                console.log('Video is ready, starting detection...');
                resolve();
              } else {
                setTimeout(checkReady, 100);
              }
            };
            videoRef.current.onloadedmetadata = () => {
              setTimeout(checkReady, 200);
            };
            setTimeout(() => resolve(), 2000);
            checkReady();
          } else {
            resolve();
          }
        });
        
        await new Promise(resolve => setTimeout(resolve, 500));
        
        console.log('Starting detection loop...');
        detectExpressions();
      }
    } catch (err) {
      console.error('Error accessing camera:', err);
      setError('Camera access denied. Please allow camera permissions.');
      if (detectionTimeoutRef.current) {
        clearTimeout(detectionTimeoutRef.current);
      }
      const callback = onDetectionCompleteRef.current || onDetectionComplete;
      if (callback) {
        callback(null);
      }
      isAutoDetectingRef.current = false;
      setIsAutoDetecting(false);
    }
  };

  const stopDetection = () => {
    console.log('🛑 Stopping detection...');
    if (detectionTimeoutRef.current) {
      clearTimeout(detectionTimeoutRef.current);
      detectionTimeoutRef.current = null;
    }
    if (detectionIntervalRef.current) {
      clearInterval(detectionIntervalRef.current);
      detectionIntervalRef.current = null;
    }
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach(track => {
        track.stop();
      });
      videoRef.current.srcObject = null;
    }
    setIsStreaming(false);
    setIsDetecting(false);
    setCurrentExpression(null);
    isAutoDetectingRef.current = false;
    setIsAutoDetecting(false);
    detectionAttemptsRef.current = 0;
    expressionSamplesRef.current = [];
    console.log('✅ Detection stopped');
  };

  // Send frame to backend for DeepFace analysis
  const analyzeFrame = async (frameData) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('/api/analyze-emotion', {
        image: frameData
      }, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        timeout: 10000 // Increased timeout for DeepFace processing
      });
      
      if (response.data && response.data.emotion) {
        return response.data;
      } else {
        console.warn('⚠️ Invalid response from emotion analysis:', response.data);
        return null;
      }
    } catch (err) {
      console.error('❌ Error analyzing frame:', err.response?.data || err.message);
      return null;
    }
  };

  const detectExpressions = async () => {
    detectionAttemptsRef.current += 1;
    
    if (detectionAttemptsRef.current > maxDetectionAttemptsRef.current) {
      console.log(`⚠️ Max detection attempts reached. Forcing completion...`);
      if (isAutoDetectingRef.current) {
        if (detectionTimeoutRef.current) {
          clearTimeout(detectionTimeoutRef.current);
          detectionTimeoutRef.current = null;
        }
        const callback = onDetectionCompleteRef.current || onDetectionComplete;
        if (callback) {
          callback(null);
        }
        stopDetection();
      }
      return;
    }
    
    if (!isAutoDetectingRef.current && !isStreaming) {
      return;
    }

    if (!videoRef.current) {
      if (isStreaming && isAutoDetectingRef.current) {
        setTimeout(() => detectExpressions(), 300);
      }
      return;
    }

    if (videoRef.current.readyState < 2) {
      if (isStreaming && isAutoDetectingRef.current) {
        setTimeout(() => detectExpressions(), 300);
      }
      return;
    }

    if (videoRef.current.videoWidth === 0 || videoRef.current.videoHeight === 0) {
      if (isStreaming && isAutoDetectingRef.current) {
        setTimeout(() => detectExpressions(), 300);
      }
      return;
    }

    try {
      // Capture frame from video
      if (!canvasRef.current) {
        canvasRef.current = document.createElement('canvas');
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
      }
      
      const ctx = canvasRef.current.getContext('2d');
      ctx.drawImage(videoRef.current, 0, 0, canvasRef.current.width, canvasRef.current.height);
      
      // Convert to base64
      const frameData = canvasRef.current.toDataURL('image/jpeg', 0.8);
      
      // Send to backend for analysis
      const emotionResult = await analyzeFrame(frameData);
      
      if (emotionResult) {
        if (emotionResult.error) {
          console.warn(`⚠️ Emotion analysis error: ${emotionResult.error}`);
        }
        
        if (emotionResult.emotion) {
          console.log(`📊 Detected emotion: ${emotionResult.emotion} (confidence: ${(emotionResult.confidence * 100).toFixed(1)}%)`);
          if (emotionResult.all_emotions) {
            console.log(`📊 All emotion scores:`, emotionResult.all_emotions);
          }
          
          if (isAutoDetectingRef.current) {
          // Always add ALL emotions - we'll filter later in final decision
          const shouldAdd = true; // Accept all samples for better accuracy
          
          if (shouldAdd) {
            const sample = {
              expression: emotionResult.emotion,
              confidence: emotionResult.confidence,
              timestamp: Date.now(),
              allExpressions: emotionResult.all_emotions,
              targetEmotions: emotionResult.target_emotions
            };
            expressionSamplesRef.current.push(sample);
            console.log(`✅ Added sample: ${emotionResult.emotion} (${(emotionResult.confidence * 100).toFixed(1)}%)`);
          } else {
            console.log(`⏭️ Skipping low-confidence neutral sample`);
          }

          // Keep samples from last 3 seconds (increased for better accuracy)
          const threeSecondsAgo = Date.now() - 3000;
          expressionSamplesRef.current = expressionSamplesRef.current.filter(
            sample => sample.timestamp > threeSecondsAgo
          );

          setCurrentExpression({
            type: emotionResult.emotion,
            confidence: emotionResult.confidence,
            timestamp: new Date()
          });

          // Add to history
          setDetectionHistory(prev => [
            {
              expression: emotionResult.emotion,
              confidence: emotionResult.confidence,
              timestamp: new Date()
            },
            ...prev.slice(0, 9)
          ]);

          if (expressionSamplesRef.current.length >= minSamplesRef.current) {
            console.log(`📊 Analyzing ${expressionSamplesRef.current.length} samples...`);
            
            // Get the last emotion result for additional data
            const lastEmotionResult = expressionSamplesRef.current[expressionSamplesRef.current.length - 1];
            console.log(`📊 Last sample:`, lastEmotionResult);
            
            // IMPROVED: Use majority vote with confidence weighting
            // This ensures we get the most consistent emotion across samples
            const emotionCounts = {};
            expressionSamplesRef.current.forEach(sample => {
              if (!emotionCounts[sample.expression]) {
                emotionCounts[sample.expression] = { count: 0, totalConfidence: 0, scores: [] };
              }
              emotionCounts[sample.expression].count++;
              emotionCounts[sample.expression].totalConfidence += sample.confidence;
              emotionCounts[sample.expression].scores.push(sample.confidence);
            });

            console.log(`📊 Emotion counts:`, emotionCounts);

            // Calculate weighted scores for each emotion
            // Score = (count * average_confidence) with bonuses
            const emotionScores = {};
            Object.keys(emotionCounts).forEach(emotion => {
              const data = emotionCounts[emotion];
              const avgConfidence = data.totalConfidence / data.count;
              let score = data.count * avgConfidence;
              
              // Bonus for non-neutral emotions
              if (emotion !== 'neutral') {
                score *= 1.5;
              }
              
              // Extra bonus for happy (often misread)
              if (emotion === 'happy') {
                score *= 1.3;
              }
              
              emotionScores[emotion] = score;
            });

            console.log(`📊 Weighted emotion scores:`, emotionScores);

            // Find the emotion with highest weighted score
            let bestExpression = Object.keys(emotionScores).reduce((a, b) => 
              emotionScores[a] > emotionScores[b] ? a : b
            );
            
            // CRITICAL: If happy appears in ANY sample, give it extra consideration
            // This handles cases where happy is misread as angry/sad
            if (emotionCounts['happy'] && emotionCounts['happy'].count > 0) {
              const happyScore = emotionScores['happy'];
              const bestScore = emotionScores[bestExpression];
              
              // If happy is within 30% of the best, prefer happy
              if (happyScore > bestScore * 0.7) {
                bestExpression = 'happy';
                console.log(`🎯 Preferring happy (score: ${happyScore.toFixed(1)}) over ${bestExpression} (score: ${bestScore.toFixed(1)})`);
              }
            }
            
            console.log(`🎯 Selected emotion: ${bestExpression} (weighted score: ${emotionScores[bestExpression].toFixed(1)})`);

            const bestSamples = expressionSamplesRef.current.filter(s => s.expression === bestExpression);
            const finalConfidence = bestSamples.reduce((sum, s) => sum + s.confidence, 0) / bestSamples.length;

            console.log(`✅ Final expression: ${bestExpression} (confidence: ${(finalConfidence * 100).toFixed(1)}%) based on ${expressionSamplesRef.current.length} samples`);

            // Build expressionData with all available information
            const expressionData = {
              expression: bestExpression,
              confidence: finalConfidence
            };
            
            // Add debug info if available from last result
            if (lastEmotionResult && lastEmotionResult.allExpressions) {
              expressionData.allExpressions = lastEmotionResult.allExpressions;
            }
            if (lastEmotionResult && lastEmotionResult.targetEmotions) {
              expressionData.targetEmotions = lastEmotionResult.targetEmotions;
            }
            
            console.log(`📦 Built expressionData object:`, expressionData);

            if (onExpressionDetected) {
              console.log('📞 Calling onExpressionDetected with:', expressionData);
              onExpressionDetected(expressionData);
            }

            console.log(`🎯 Face detected after ${detectionAttemptsRef.current} attempts with ${expressionSamplesRef.current.length} samples!`);
            if (detectionTimeoutRef.current) {
              clearTimeout(detectionTimeoutRef.current);
              detectionTimeoutRef.current = null;
            }
            // CRITICAL: Store expressionData in MULTIPLE ways to ensure it persists
            window.lastDetectedExpression = expressionData;
            window.detectedEmotion = expressionData.expression;
            window.detectedEmotionConfidence = expressionData.confidence;
            console.log('💾 Stored expressionData in window.lastDetectedExpression:', expressionData);
            console.log('💾 Stored window.detectedEmotion:', window.detectedEmotion);
            console.log('💾 Stored window.detectedEmotionConfidence:', window.detectedEmotionConfidence);
            
            // Also store in sessionStorage as backup
            try {
              sessionStorage.setItem('lastDetectedExpression', JSON.stringify(expressionData));
              console.log('💾 Stored in sessionStorage as well');
            } catch (e) {
              console.warn('⚠️ Could not store in sessionStorage:', e);
            }
            
            const callback = onDetectionCompleteRef.current || onDetectionComplete;
            if (callback) {
              try {
                console.log('📞 Calling onDetectionComplete callback with:', expressionData);
                console.log('📞 Callback type:', typeof callback);
                console.log('📞 Callback function:', callback.toString().substring(0, 200));
                const result = callback(expressionData);
                console.log('✅ onDetectionComplete callback executed successfully, returned:', result);
              } catch (err) {
                console.error('❌ Error calling onDetectionComplete:', err);
                console.error('❌ Error stack:', err.stack);
                // Even if callback fails, store the expression
                window.lastDetectedExpression = expressionData;
                window.detectedEmotion = expressionData.expression;
                window.detectedEmotionConfidence = expressionData.confidence;
              }
            } else {
              console.error('❌ No onDetectionComplete callback available!');
              console.error('❌ onDetectionCompleteRef.current:', onDetectionCompleteRef.current);
              console.error('❌ onDetectionComplete prop:', onDetectionComplete);
              // Store anyway so it can be retrieved
              window.lastDetectedExpression = expressionData;
              window.detectedEmotion = expressionData.expression;
              window.detectedEmotionConfidence = expressionData.confidence;
            }
            stopDetection();
            return;
          } else {
            console.log(`📊 Collecting samples... (${expressionSamplesRef.current.length}/${minSamplesRef.current})`);
            if (isStreaming && isAutoDetectingRef.current) {
              setTimeout(() => detectExpressions(), 500);
            }
          }
          }
        } else {
          console.log('⚠️ No emotion in result, continuing...');
          if (isStreaming && isAutoDetectingRef.current) {
            setTimeout(() => detectExpressions(), 500);
          }
        }
      } else {
        console.log('⚠️ No result from emotion analysis, continuing...');
        if (isStreaming && isAutoDetectingRef.current) {
          setTimeout(() => detectExpressions(), 500);
        }
      }
    } catch (err) {
      console.error('Error detecting expressions:', err);
      if (isAutoDetectingRef.current && onDetectionComplete) {
        if (detectionTimeoutRef.current) {
          clearTimeout(detectionTimeoutRef.current);
          detectionTimeoutRef.current = null;
        }
        const callback = onDetectionCompleteRef.current || onDetectionComplete;
        if (callback) {
          callback(null);
        }
        stopDetection();
      } else if (isStreaming && isAutoDetectingRef.current) {
        setTimeout(() => detectExpressions(), 500);
      }
    }
  };

  // When hidden and auto-detecting, render minimal UI
  if (!showPreview && (isAutoDetecting || isStreaming)) {
    return (
      <div style={{ 
        position: 'fixed', 
        top: '-9999px', 
        left: '-9999px', 
        width: '640px', 
        height: '480px', 
        overflow: 'hidden',
        zIndex: -1
      }}>
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          width={640}
          height={480}
          style={{ 
            width: '640px', 
            height: '480px',
            objectFit: 'cover'
          }}
        />
        <canvas
          ref={canvasRef}
          style={{ 
            position: 'absolute', 
            top: 0, 
            left: 0, 
            width: '640px', 
            height: '480px',
            pointerEvents: 'none'
          }}
          width={640}
          height={480}
        />
      </div>
    );
  }

  return (
    <div className="face-detection-container">
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <Camera className="h-6 w-6" />
            Face Expression Detection (DeepFace)
          </h3>
          {isStreaming && (
            <button
              onClick={stopDetection}
              className="p-2 bg-red-600 hover:bg-red-700 text-white rounded-xl transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-6">
            <div className="flex items-center gap-2 text-red-400">
              <X className="h-5 w-5" />
              <span>{error}</span>
            </div>
          </div>
        )}

        {!isStreaming && (
          <div className="text-center py-8">
            <Camera className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-300 mb-4">Face detection will start automatically</p>
          </div>
        )}

        {isStreaming && (
          <div className="space-y-6">
            <div className="relative">
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className={showPreview ? "w-full h-64 object-cover rounded-xl" : ""}
                style={!showPreview ? { position: 'absolute', width: '640px', height: '480px', opacity: 0, pointerEvents: 'none', zIndex: -1 } : {}}
              />
              <canvas
                ref={canvasRef}
                className={showPreview ? "absolute top-0 left-0 w-full h-full rounded-xl" : ""}
                style={!showPreview ? { position: 'absolute', width: '640px', height: '480px', opacity: 0, pointerEvents: 'none', zIndex: -1 } : {}}
                width={640}
                height={480}
              />
            </div>

            <AnimatePresence>
              {currentExpression && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className={`bg-gradient-to-r ${expressionColors[currentExpression.type]} p-6 rounded-xl text-white`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {expressionIcons[currentExpression.type]}
                      <div>
                        <h4 className="text-lg font-semibold capitalize">
                          {currentExpression.type}
                        </h4>
                        <p className="text-sm opacity-90">
                          Confidence: {(currentExpression.confidence * 100).toFixed(1)}%
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {detectionHistory.length > 0 && (
              <div>
                <h4 className="text-white font-semibold mb-3">Recent Detections</h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {detectionHistory.slice(0, 6).map((detection, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-white/5 p-3 rounded-lg"
                    >
                      <div className="flex items-center gap-2 mb-1">
                        {expressionIcons[detection.expression]}
                        <span className="text-white text-sm font-medium capitalize">
                          {detection.expression}
                        </span>
                      </div>
                      <p className="text-gray-400 text-xs">
                        {(detection.confidence * 100).toFixed(0)}%
                      </p>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
});

FaceDetection.displayName = 'FaceDetection';

export default FaceDetection;
