import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Eye, EyeOff, Brain, Mail, Lock, User, Sparkles, Target, TrendingUp, Briefcase, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    
    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return;
    }
    
    setLoading(true);

    const result = await register(formData.username, formData.email, formData.password);
    
    if (result.success) {
      toast.success('Registration successful! Please login.');
      navigate('/login');
    } else {
      toast.error(result.error);
    }
    
    setLoading(false);
  };

  const passwordRequirements = [
    { met: formData.password.length >= 6, text: 'At least 6 characters' },
    { met: formData.password === formData.confirmPassword && formData.confirmPassword.length > 0, text: 'Passwords match' }
  ];

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 py-8 px-4">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 0)`,
          backgroundSize: '40px 40px'
        }}></div>
      </div>

      {/* Animated Career Icons - Subtle Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-10">
        <motion.div
          className="absolute top-20 left-10"
          animate={{ rotate: [0, 360], scale: [1, 1.1, 1] }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
        >
          <Briefcase className="h-32 w-32 text-purple-400" />
        </motion.div>
        <motion.div
          className="absolute top-40 right-20"
          animate={{ y: [0, 30, 0], rotate: [0, -10, 0] }}
          transition={{ duration: 12, repeat: Infinity }}
        >
          <Target className="h-24 w-24 text-blue-400" />
        </motion.div>
        <motion.div
          className="absolute bottom-32 left-20"
          animate={{ y: [0, -25, 0], rotate: [0, 15, 0] }}
          transition={{ duration: 15, repeat: Infinity }}
        >
          <TrendingUp className="h-28 w-28 text-pink-400" />
        </motion.div>
        <motion.div
          className="absolute bottom-20 right-16"
          animate={{ rotate: [0, -360], scale: [1, 0.9, 1] }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
        >
          <Brain className="h-20 w-20 text-indigo-400" />
        </motion.div>
      </div>

      {/* Gradient Orbs */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-purple-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
      <div className="absolute top-0 right-0 w-96 h-96 bg-pink-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
      <div className="absolute bottom-0 left-1/2 w-96 h-96 bg-blue-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
          <div className="w-full max-w-md">
            {/* Register Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="bg-gray-800/90 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-700/50 p-10"
            >
              {/* Logo and Title */}
              <div className="text-center mb-8">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                  className="flex justify-center mb-6"
                >
                  <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full blur-lg opacity-50"></div>
                    <div className="relative bg-gradient-to-r from-purple-600 to-pink-600 p-4 rounded-full shadow-lg">
                      <Brain className="h-10 w-10 text-white" />
                    </div>
                  </div>
                </motion.div>
                <h1 className="text-4xl font-bold text-white mb-2">Get Started</h1>
                <p className="text-gray-400 text-sm">Create your account to discover your career path</p>
              </div>

              {/* Registration Form */}
              <form className="space-y-5" onSubmit={handleSubmit}>
                {/* Username Field */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <label htmlFor="username" className="block text-sm font-semibold text-gray-300 mb-2">
                    Username
                  </label>
                  <div className="relative group">
                    <div className={`absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors ${
                      focusedField === 'username' ? 'text-purple-400' : 'text-gray-500'
                    }`}>
                      <User className="h-5 w-5" />
                    </div>
                    <input
                      id="username"
                      name="username"
                      type="text"
                      required
                      value={formData.username}
                      onChange={handleChange}
                      onFocus={() => setFocusedField('username')}
                      onBlur={() => setFocusedField(null)}
                      className={`password-input w-full pl-12 pr-12 py-3.5 border rounded-xl focus:outline-none focus:ring-2 transition-all bg-gray-900/50 backdrop-blur-sm ${
                        focusedField === 'username' 
                          ? 'border-purple-500 ring-purple-500/50 text-white' 
                          : 'border-gray-600 focus:border-purple-500 focus:ring-purple-500/50 text-white placeholder-gray-500'
                      }`}
                      placeholder="Choose a username"
                    />
                  </div>
                </motion.div>

                {/* Email Field */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.35 }}
                >
                  <label htmlFor="email" className="block text-sm font-semibold text-gray-300 mb-2">
                    Email Address
                  </label>
                  <div className="relative group">
                    <div className={`absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors ${
                      focusedField === 'email' ? 'text-purple-400' : 'text-gray-500'
                    }`}>
                      <Mail className="h-5 w-5" />
                    </div>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      onFocus={() => setFocusedField('email')}
                      onBlur={() => setFocusedField(null)}
                      className={`password-input w-full pl-12 pr-12 py-3.5 border rounded-xl focus:outline-none focus:ring-2 transition-all bg-gray-900/50 backdrop-blur-sm ${
                        focusedField === 'email' 
                          ? 'border-purple-500 ring-purple-500/50 text-white' 
                          : 'border-gray-600 focus:border-purple-500 focus:ring-purple-500/50 text-white placeholder-gray-500'
                      }`}
                      placeholder="Enter your email"
                    />
                  </div>
                </motion.div>
                
                {/* Password Field */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  <label htmlFor="password" className="block text-sm font-semibold text-gray-300 mb-2">
                    Password
                  </label>
                  <div className="relative group">
                    <div className={`absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors ${
                      focusedField === 'password' ? 'text-purple-400' : 'text-gray-500'
                    }`}>
                      <Lock className="h-5 w-5" />
                    </div>
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={formData.password}
                      onChange={handleChange}
                      onFocus={() => setFocusedField('password')}
                      onBlur={() => setFocusedField(null)}
                      className={`password-input w-full pl-12 pr-12 py-3.5 border rounded-xl focus:outline-none focus:ring-2 transition-all bg-gray-900/50 backdrop-blur-sm ${
                        focusedField === 'password' 
                          ? 'border-purple-500 ring-purple-500/50 text-white' 
                          : 'border-gray-600 focus:border-purple-500 focus:ring-purple-500/50 text-white placeholder-gray-500'
                      }`}
                      placeholder="Create a password"
                    />
                    <button
                      type="button"
                      className="absolute right-0 top-0 bottom-0 pr-4 flex items-center text-white hover:text-purple-300 transition-colors z-10"
                      onClick={() => setShowPassword(!showPassword)}
                      style={{ color: '#ffffff' }}
                    >
                      {showPassword ? (
                        <EyeOff className="h-5 w-5" style={{ color: '#ffffff' }} />
                      ) : (
                        <Eye className="h-5 w-5" style={{ color: '#ffffff' }} />
                      )}
                    </button>
                  </div>
                </motion.div>
                
                {/* Confirm Password Field */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.45 }}
                >
                  <label htmlFor="confirmPassword" className="block text-sm font-semibold text-gray-300 mb-2">
                    Confirm Password
                  </label>
                  <div className="relative group">
                    <div className={`absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors ${
                      focusedField === 'confirmPassword' ? 'text-purple-400' : 'text-gray-500'
                    }`}>
                      <Lock className="h-5 w-5" />
                    </div>
                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      onFocus={() => setFocusedField('confirmPassword')}
                      onBlur={() => setFocusedField(null)}
                      className={`password-input w-full pl-12 pr-12 py-3.5 border rounded-xl focus:outline-none focus:ring-2 transition-all bg-gray-900/50 backdrop-blur-sm ${
                        focusedField === 'confirmPassword' 
                          ? 'border-purple-500 ring-purple-500/50 text-white' 
                          : 'border-gray-600 focus:border-purple-500 focus:ring-purple-500/50 text-white placeholder-gray-500'
                      }`}
                      placeholder="Confirm your password"
                    />
                    <button
                      type="button"
                      className="absolute right-0 top-0 bottom-0 pr-4 flex items-center text-white hover:text-purple-300 transition-colors z-10"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      style={{ color: '#ffffff' }}
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-5 w-5" style={{ color: '#ffffff' }} />
                      ) : (
                        <Eye className="h-5 w-5" style={{ color: '#ffffff' }} />
                      )}
                    </button>
                  </div>
                  {/* Password Requirements */}
                  {formData.password && (
                    <div className="mt-3 space-y-2">
                      {passwordRequirements.map((req, idx) => (
                        <div key={idx} className={`flex items-center gap-2 text-xs ${
                          req.met ? 'text-green-400' : 'text-gray-500'
                        }`}>
                          <CheckCircle className={`h-3.5 w-3.5 ${req.met ? 'text-green-400' : 'text-gray-600'}`} />
                          <span>{req.text}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>

                {/* Submit Button */}
                <motion.button
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 font-bold py-3.5 px-6 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] mt-2"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-black"></div>
                      <span className="font-bold text-base" style={{ color: '#000000', fontWeight: 'bold' }}>Creating account...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-5 w-5" style={{ color: '#000000' }} />
                      <span className="font-bold text-base" style={{ color: '#000000', fontWeight: 'bold' }}>Create Account</span>
                    </>
                  )}
                </motion.button>
              </form>

              {/* Divider */}
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-700"></div>
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-gray-800 px-3 text-gray-500">OR</span>
                </div>
              </div>

              {/* Login Link */}
              <div className="text-center">
                <p className="text-sm text-gray-400">
                  Already have an account?{' '}
                  <Link
                    to="/login"
                    className="font-semibold text-purple-400 hover:text-purple-300 transition-colors"
                  >
                    Sign in
                  </Link>
                </p>
              </div>
            </motion.div>

            {/* Footer */}
            <div className="text-center mt-6">
              <p className="text-xs text-gray-500">
                © 2024 FusionAI. Secure & Private.
              </p>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes blob {
          0%, 100% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
};

export default Register;