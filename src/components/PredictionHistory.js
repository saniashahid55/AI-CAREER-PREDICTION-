import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Target, TrendingUp, Filter, Search } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const PredictionHistory = () => {
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCareer, setFilterCareer] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    fetchPredictions();
  }, []);

  const fetchPredictions = async () => {
    try {
      const response = await axios.get('/api/predictions');
      setPredictions(response.data);
    } catch (error) {
      console.error('Error fetching predictions:', error);
      toast.error('Failed to load prediction history');
    } finally {
      setLoading(false);
    }
  };

  const filteredPredictions = predictions
    .filter(prediction => {
      const matchesSearch = prediction.predictions.some(pred => 
        pred.career.toLowerCase().includes(searchTerm.toLowerCase())
      );
      const matchesFilter = !filterCareer || prediction.predictions[0]?.career === filterCareer;
      return matchesSearch && matchesFilter;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.created_at) - new Date(a.created_at);
        case 'oldest':
          return new Date(a.created_at) - new Date(b.created_at);
        case 'confidence':
          return b.predictions[0]?.probability - a.predictions[0]?.probability;
        default:
          return 0;
      }
    });

  const uniqueCareers = [...new Set(predictions.map(pred => pred.predictions[0]?.career).filter(Boolean))];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="flex justify-center mb-4">
          <div className="p-3 bg-blue-100 rounded-full">
            <TrendingUp className="h-8 w-8 text-blue-600" />
          </div>
        </div>
        <h1 className="text-3xl font-bold text-white mb-2">
          Prediction History
        </h1>
        <p className="text-gray-200">
          Review your past career predictions and track your journey
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg">
              <Target className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-300">Total Predictions</p>
              <p className="text-2xl font-bold text-white">{predictions.length}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-lg">
              <TrendingUp className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-300">Unique Careers</p>
              <p className="text-2xl font-bold text-white">{uniqueCareers.length}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 bg-purple-100 rounded-lg">
              <Calendar className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-300">Avg Confidence</p>
              <p className="text-2xl font-bold text-white">
                {predictions.length > 0 
                  ? (predictions.reduce((sum, pred) => sum + pred.predictions[0]?.probability, 0) / predictions.length * 100).toFixed(1)
                  : 0}%
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search careers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-input pl-10"
              />
            </div>
          </div>
          
          <div className="flex gap-4">
            <select
              value={filterCareer}
              onChange={(e) => setFilterCareer(e.target.value)}
              className="form-select"
              style={{ 
                backgroundColor: '#ffffff',
                color: '#111827'
              }}
            >
              <option value="" style={{ color: '#6b7280' }}>All Careers</option>
              {uniqueCareers.map(career => (
                <option key={career} value={career} style={{ color: '#111827', backgroundColor: '#ffffff' }}>{career}</option>
              ))}
            </select>
            
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="form-select"
              style={{ 
                backgroundColor: '#ffffff',
                color: '#111827'
              }}
            >
              <option value="newest" style={{ color: '#111827', backgroundColor: '#ffffff' }}>Newest First</option>
              <option value="oldest" style={{ color: '#111827', backgroundColor: '#ffffff' }}>Oldest First</option>
              <option value="confidence" style={{ color: '#111827', backgroundColor: '#ffffff' }}>Highest Confidence</option>
            </select>
          </div>
        </div>
      </div>

      {/* Predictions List */}
      {filteredPredictions.length > 0 ? (
        <div className="space-y-4">
          {filteredPredictions.map((prediction) => (
            <div key={prediction.id} className="card hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center">
                  <div className="p-2 bg-blue-100 rounded-lg mr-3">
                    <Target className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">
                      {prediction.predictions[0]?.career}
                    </h3>
                    <div className="flex items-center text-sm text-gray-300">
                      <Calendar className="h-4 w-4 mr-1" />
                      {new Date(prediction.created_at).toLocaleDateString()}
                      <Clock className="h-4 w-4 ml-3 mr-1" />
                      {new Date(prediction.created_at).toLocaleTimeString()}
                    </div>
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="text-lg font-bold text-blue-600">
                    {(prediction.predictions[0]?.probability * 100).toFixed(1)}%
                  </div>
                  <div className="text-sm text-gray-300">Confidence</div>
                </div>
              </div>

              {/* Top 3 Predictions */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                {prediction.predictions.map((pred, index) => (
                  <div key={index} className={`p-3 rounded-lg border ${
                    index === 0 ? 'bg-blue-500/20 border-blue-400/30' : 'bg-white/10 border-white/20'
                  }`}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center mr-2 ${
                          index === 0 ? 'bg-blue-500/30' : 'bg-white/20'
                        }`}>
                          <span className={`text-xs font-bold ${
                            index === 0 ? 'text-blue-300' : 'text-white'
                          }`}>
                            {index + 1}
                          </span>
                        </div>
                        <span className={`font-medium ${
                          index === 0 ? 'text-blue-300' : 'text-white'
                        }`}>
                          {pred.career}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className={`text-sm ${
                        index === 0 ? 'text-blue-400' : 'text-gray-300'
                      }`}>
                        {(pred.probability * 100).toFixed(1)}%
                      </span>
                      <div className={`w-16 h-2 rounded-full ${
                        index === 0 ? 'bg-blue-500/30' : 'bg-white/20'
                      }`}>
                        <div 
                          className={`h-2 rounded-full ${
                            index === 0 ? 'bg-blue-400' : 'bg-white/50'
                          }`}
                          style={{ width: `${pred.probability * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Input Summary */}
                <div className="border-t border-white/20 pt-4">
                <h4 className="font-semibold text-white mb-2">Profile Summary</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-gray-300">GPA:</span>
                    <span className="ml-1 font-medium text-white">{prediction.input_data.GPA}</span>
                  </div>
                  <div>
                    <span className="text-gray-300">Gender:</span>
                    <span className="ml-1 font-medium text-white">{prediction.input_data.Gender}</span>
                  </div>
                  <div>
                    <span className="text-gray-300">Personality:</span>
                    <span className="ml-1 font-medium text-white">{prediction.input_data['Personality Type']}</span>
                  </div>
                  <div>
                    <span className="text-gray-300">Internships:</span>
                    <span className="ml-1 font-medium text-white">{prediction.input_data['Internship Count']}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card text-center py-12">
          <Target className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">
            {predictions.length === 0 ? 'No Predictions Yet' : 'No Matching Results'}
          </h3>
          <p className="text-gray-300 mb-6">
            {predictions.length === 0 
              ? 'Start making predictions to see your history here'
              : 'Try adjusting your search or filter criteria'
            }
          </p>
          {predictions.length === 0 && (
            <a
              href="/predict"
              className="btn btn-primary"
            >
              Make Your First Prediction
            </a>
          )}
        </div>
      )}
    </div>
  );
};

export default PredictionHistory;






