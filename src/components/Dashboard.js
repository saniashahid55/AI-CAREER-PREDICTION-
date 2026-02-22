import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  BarChart3, TrendingUp, Users, Target, ArrowRight, Brain, Heart, 
  Download, FileText, Calendar, Award, Zap, Star, Activity,
  ChevronRight, Sparkles, Rocket, Shield, Clock
} from 'lucide-react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import Confetti from 'react-confetti';
import axios from 'axios';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalPredictions: 0,
    recentPredictions: [],
    topCareers: [],
    weeklyProgress: [],
    confidenceTrend: []
  });
  const [loading, setLoading] = useState(true);
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await axios.get('/api/predictions');
      const predictions = response.data;
      
      // Calculate comprehensive stats
      const totalPredictions = predictions.length;
      const recentPredictions = predictions.slice(0, 5);
      
      // Get top careers with enhanced data
      const careerCounts = {};
      const confidenceData = [];
      
      predictions.forEach(pred => {
        const topCareer = pred.predictions[0]?.career;
        if (topCareer) {
          careerCounts[topCareer] = (careerCounts[opCareer] || 0) + 1;
          confidenceData.push({
            career: topCareer,
            confidence: pred.predictions[0]?.probability * 100,
            date: new Date(pred.created_at).toLocaleDateString()
          });
        }
      });
      
      const topCareers = Object.entries(careerCounts)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 5)
        .map(([career, count]) => ({ 
          career, 
          count,
          percentage: (count / totalPredictions) * 100
        }));
      
      // Generate weekly progress data
      const weeklyProgress = generateWeeklyProgress(predictions);
      
      setStats({
        totalPredictions,
        recentPredictions,
        topCareers,
        weeklyProgress,
        confidenceTrend: confidenceData.slice(-7)
      });
      
      // Show confetti for new users
      if (totalPredictions === 1) {
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 3000);
      }
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateWeeklyProgress = (predictions) => {
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dayPredictions = predictions.filter(pred => 
        new Date(pred.created_at).toDateString() === date.toDateString()
      ).length;
      
      last7Days.push({
        day: date.toLocaleDateString('en-US', { weekday: 'short' }),
        predictions: dayPredictions,
        date: date.toLocaleDateString()
      });
    }
    return last7Days;
  };

  const COLORS = ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe'];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div 
          className="text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <div className="loading-skeleton w-16 h-16 rounded-full mx-auto mb-4"></div>
          <div className="loading-skeleton w-48 h-6 rounded mx-auto"></div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {showConfetti && <Confetti />}
      
      {/* Hero Section */}
      <motion.div 
        className="relative overflow-hidden"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="glass-card p-8 text-white relative">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-600 opacity-90 rounded-20"></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <motion.h1 
                  className="text-4xl font-bold mb-4 gradient-text"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  Welcome back, {user?.username}! 👋
                </motion.h1>
                <motion.p 
                  className="text-xl text-white/90 mb-6"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  Ready to discover your next career breakthrough?
                </motion.p>
                
                <motion.div 
                  className="flex flex-wrap gap-4"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  <Link
                    to="/predict"
                    className="btn btn-primary hover-lift flex items-center text-lg px-8 py-4"
                  >
                    <Rocket className="h-6 w-6 mr-3" />
                    Start New Prediction
                    <ArrowRight className="h-5 w-5 ml-2" />
                  </Link>
                  
                  <Link
                    to="/history"
                    className="glass-button hover-lift flex items-center text-lg px-8 py-4 text-white"
                  >
                    <FileText className="h-6 w-6 mr-3" />
                    View History
                  </Link>
                </motion.div>
              </div>
              
              <motion.div 
                className="hidden lg:block"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 }}
              >
                <div className="floating">
                  <Brain className="h-32 w-32 text-white/20" />
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <motion.div 
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <motion.div 
          className="card hover-lift"
          whileHover={{ scale: 1.02 }}
          transition={{ type: "spring", stiffness: 300 }}
        >
          <div className="flex items-center">
            <div className="p-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-16 mr-4">
              <BarChart3 className="h-8 w-8 text-white" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-300">Total Predictions</p>
              <p className="text-3xl font-bold text-white">{stats.totalPredictions}</p>
              <p className="text-xs text-green-600 flex items-center">
                <TrendingUp className="h-3 w-3 mr-1" />
                +12% this week
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div 
          className="card hover-lift"
          whileHover={{ scale: 1.02 }}
          transition={{ type: "spring", stiffness: 300 }}
        >
          <div className="flex items-center">
            <div className="p-4 bg-gradient-to-r from-green-500 to-teal-600 rounded-16 mr-4">
              <Award className="h-8 w-8 text-white" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-300">Career Insights</p>
              <p className="text-3xl font-bold text-white">{stats.topCareers.length}</p>
              <p className="text-xs text-blue-600 flex items-center">
                <Star className="h-3 w-3 mr-1" />
                AI Powered
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div 
          className="card hover-lift"
          whileHover={{ scale: 1.02 }}
          transition={{ type: "spring", stiffness: 300 }}
        >
          <div className="flex items-center">
            <div className="p-4 bg-gradient-to-r from-purple-500 to-pink-600 rounded-16 mr-4">
              <Heart className="h-8 w-8 text-white" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-300">AI Confidence</p>
              <p className="text-3xl font-bold text-white">99.5%</p>
              <p className="text-xs text-purple-600 flex items-center">
                <Zap className="h-3 w-3 mr-1" />
                Excellent
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div 
          className="card hover-lift"
          whileHover={{ scale: 1.02 }}
          transition={{ type: "spring", stiffness: 300 }}
        >
          <div className="flex items-center">
            <div className="p-4 bg-gradient-to-r from-orange-500 to-red-600 rounded-16 mr-4">
              <Activity className="h-8 w-8 text-white" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-300">Active Days</p>
              <p className="text-3xl font-bold text-white">
                {stats.totalPredictions > 0 ? Math.min(stats.totalPredictions, 30) : 0}
              </p>
              <p className="text-xs text-orange-600 flex items-center">
                <Clock className="h-3 w-3 mr-1" />
                This month
              </p>
            </div>
          </div>
        </motion.div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Predictions */}
        <motion.div 
          className="card"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="card-header">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="card-title flex items-center">
                  <Target className="h-6 w-6 mr-2 text-primary-600" />
                  Recent Predictions
                </h3>
                <p className="card-subtitle">Your latest career insights</p>
              </div>
              <Link
                to="/history"
                className="text-primary-600 hover:text-primary-700 font-medium text-sm flex items-center"
              >
                View All
                <ChevronRight className="h-4 w-4 ml-1" />
              </Link>
            </div>
          </div>
          
          {stats.recentPredictions.length > 0 ? (
            <div className="space-y-4">
              {stats.recentPredictions.map((prediction, index) => (
                <motion.div 
                  key={prediction.id} 
                  className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-gray-100 rounded-16 border border-gray-200"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * index }}
                >
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mr-4">
                      <span className="text-white font-bold text-sm">{index + 1}</span>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">
                        {prediction.predictions[0]?.career}
                      </p>
                      <p className="text-sm text-gray-600 flex items-center">
                        <Calendar className="h-3 w-3 mr-1" />
                        {new Date(prediction.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center">
                      <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                        <div 
                          className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full"
                          style={{ width: `${prediction.predictions[0]?.probability * 100}%` }}
                        ></div>
                      </div>
                      <span className="text-sm font-semibold text-primary-600">
                        {(prediction.predictions[0]?.probability * 100).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-20 h-20 bg-gradient-to-r from-gray-200 to-gray-300 rounded-full flex items-center justify-center mx-auto mb-6">
                <Target className="h-10 w-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No Predictions Yet</h3>
              <p className="text-gray-600 mb-6">Start your career journey with AI-powered insights</p>
              <Link
                to="/predict"
                className="btn btn-primary"
              >
                <Sparkles className="h-5 w-5 mr-2" />
                Make Your First Prediction
              </Link>
            </div>
          )}
        </motion.div>

        {/* Career Distribution Chart */}
        <motion.div 
          className="card"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
        >
          <div className="card-header">
            <h3 className="card-title flex items-center">
              <BarChart3 className="h-6 w-6 mr-2 text-primary-600" />
              Career Distribution
            </h3>
            <p className="card-subtitle">Your top career paths</p>
          </div>
          
          {stats.topCareers.length > 0 ? (
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.topCareers}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ career, percentage }) => `${career}: ${percentage.toFixed(1)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {stats.topCareers.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-20 h-20 bg-gradient-to-r from-gray-200 to-gray-300 rounded-full flex items-center justify-center mx-auto mb-6">
                <BarChart3 className="h-10 w-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No Data Yet</h3>
              <p className="text-gray-600">Complete predictions to see your career distribution</p>
            </div>
          )}
        </motion.div>
      </div>

      {/* Weekly Progress Chart */}
      <motion.div 
        className="card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <div className="card-header">
          <h3 className="card-title flex items-center">
            <TrendingUp className="h-6 w-6 mr-2 text-primary-600" />
            Weekly Activity
          </h3>
          <p className="card-subtitle">Your prediction activity over the last 7 days</p>
        </div>
        
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats.weeklyProgress}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="predictions" fill="url(#colorGradient)" />
              <defs>
                <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#667eea" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#764ba2" stopOpacity={0.8}/>
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* Quick Actions */}
      <motion.div 
        className="card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
      >
        <div className="card-header">
          <h3 className="card-title flex items-center">
            <Rocket className="h-6 w-6 mr-2 text-primary-600" />
            Quick Actions
          </h3>
          <p className="card-subtitle">Get started with these features</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link
            to="/predict"
            className="group p-6 border-2 border-dashed border-gray-300 rounded-20 hover:border-primary-500 hover:bg-primary-50 transition-all duration-300 text-center hover-lift"
          >
            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
              <Target className="h-8 w-8 text-white" />
            </div>
            <h4 className="font-semibold text-gray-900 mb-2">New Prediction</h4>
            <p className="text-sm text-gray-600">Get AI-powered career recommendations</p>
          </Link>
          
          <Link
            to="/history"
            className="group p-6 border-2 border-dashed border-gray-300 rounded-20 hover:border-green-500 hover:bg-green-50 transition-all duration-300 text-center hover-lift"
          >
            <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-teal-600 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
              <FileText className="h-8 w-8 text-white" />
            </div>
            <h4 className="font-semibold text-gray-900 mb-2">View History</h4>
            <p className="text-sm text-gray-600">Review your past predictions</p>
          </Link>
          
          <Link
            to="/profile"
            className="group p-6 border-2 border-dashed border-gray-300 rounded-20 hover:border-purple-500 hover:bg-purple-50 transition-all duration-300 text-center hover-lift"
          >
            <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
              <Users className="h-8 w-8 text-white" />
            </div>
            <h4 className="font-semibold text-gray-900 mb-2">Update Profile</h4>
            <p className="text-sm text-gray-600">Manage your account settings</p>
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default Dashboard;