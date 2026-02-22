import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Settings as SettingsIcon, Save, Download, Upload } from 'lucide-react';
import toast from 'react-hot-toast';

const Settings = () => {
  const [settings, setSettings] = useState({
    profile: {
      firstName: '',
      lastName: '',
      email: '',
      bio: '',
      location: '',
      website: ''
    }
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/user/settings', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        const profile = data?.profile || {};
        setSettings({
          profile: {
            firstName: profile.firstName || '',
            lastName: profile.lastName || '',
            email: profile.email || '',
            bio: profile.bio || '',
            location: profile.location || '',
            website: profile.website || ''
          }
        });
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const handleInputChange = (field, value) => {
    setSettings(prev => ({
      profile: {
        ...prev.profile,
        [field]: value
      }
    }));
  };

  const saveSettings = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/user/settings', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(settings)
      });

      if (response.ok) {
        toast.success('Profile saved successfully!');
      } else {
        throw new Error('Failed to save profile');
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      toast.error('Failed to save profile');
    } finally {
      setIsLoading(false);
    }
  };

  const exportData = () => {
    const dataStr = JSON.stringify(settings, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'fusionai-profile-settings.json';
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Profile exported!');
  };

  const importData = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importedSettings = JSON.parse(e.target.result);
        if (importedSettings?.profile) {
          setSettings({
            profile: {
              firstName: importedSettings.profile.firstName || '',
              lastName: importedSettings.profile.lastName || '',
              email: importedSettings.profile.email || '',
              bio: importedSettings.profile.bio || '',
              location: importedSettings.profile.location || '',
              website: importedSettings.profile.website || ''
            }
          });
          toast.success('Profile imported!');
        } else {
          throw new Error('Missing profile data');
        }
      } catch (error) {
        toast.error('Invalid profile file');
      }
    };
    reader.readAsText(file);
  };

  const { firstName, lastName, email, bio, location, website } = settings.profile;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-blue-600 rounded-xl">
              <SettingsIcon className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Profile Settings</h1>
              <p className="text-gray-300">Update your basic account information</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/10 backdrop-blur-lg rounded-3xl p-10 border border-white/20 max-w-2xl mx-auto shadow-2xl"
        >
          <div className="space-y-6 w-full">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col">
                <label className="block text-sm font-semibold text-gray-200 mb-3">
                  First Name
                </label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => handleInputChange('firstName', e.target.value)}
                  className="w-full px-5 py-4 bg-white border-2 border-gray-200 rounded-2xl placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-md hover:shadow-lg transition-all duration-200"
                  placeholder="Enter your first name"
                  style={{ color: '#1f2937', fontSize: '16px', fontWeight: '500' }}
                />
              </div>

              <div className="flex flex-col">
                <label className="block text-sm font-semibold text-gray-200 mb-3">
                  Last Name
                </label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => handleInputChange('lastName', e.target.value)}
                  className="w-full px-5 py-4 bg-white border-2 border-gray-200 rounded-2xl placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-md hover:shadow-lg transition-all duration-200"
                  placeholder="Enter your last name"
                  style={{ color: '#1f2937', fontSize: '16px', fontWeight: '500' }}
                />
              </div>
            </div>

            <div className="flex flex-col">
              <label className="block text-sm font-semibold text-gray-200 mb-3">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                className="w-full px-5 py-4 bg-white border-2 border-gray-200 rounded-2xl placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-md hover:shadow-lg transition-all duration-200"
                placeholder="Enter your email"
                style={{ color: '#1f2937', fontSize: '16px', fontWeight: '500' }}
              />
            </div>

            <div className="flex flex-col">
              <label className="block text-sm font-semibold text-gray-200 mb-3">
                Bio
              </label>
              <textarea
                value={bio}
                onChange={(e) => handleInputChange('bio', e.target.value)}
                rows={4}
                className="w-full px-5 py-4 bg-white border-2 border-gray-200 rounded-2xl placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-md hover:shadow-lg transition-all duration-200 resize-none"
                placeholder="Tell us about yourself"
                style={{ color: '#1f2937', fontSize: '16px', fontWeight: '500' }}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col">
                <label className="block text-sm font-semibold text-gray-200 mb-3">
                  Location
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => handleInputChange('location', e.target.value)}
                  className="w-full px-5 py-4 bg-white border-2 border-gray-200 rounded-2xl placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-md hover:shadow-lg transition-all duration-200"
                  placeholder="Your location"
                  style={{ color: '#1f2937', fontSize: '16px', fontWeight: '500' }}
                />
              </div>

              <div className="flex flex-col">
                <label className="block text-sm font-semibold text-gray-200 mb-3">
                  Website
                </label>
                <input
                  type="url"
                  value={website}
                  onChange={(e) => handleInputChange('website', e.target.value)}
                  className="w-full px-5 py-4 bg-white border-2 border-gray-200 rounded-2xl placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-md hover:shadow-lg transition-all duration-200"
                  placeholder="https://yourwebsite.com"
                  style={{ color: '#1f2937', fontSize: '16px', fontWeight: '500' }}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-6 pt-6 border-t border-white/20 mt-8">
            <button
              onClick={saveSettings}
              disabled={isLoading}
              className="flex items-center justify-center gap-2 px-6 py-3 disabled:opacity-50 disabled:cursor-not-allowed font-medium rounded-xl transition-all duration-200"
              style={{ backgroundColor: 'rgb(87, 94, 109)', color: '#ffffff' }}
            >
              <Save className="h-5 w-5" style={{ color: '#ffffff' }} />
              <span style={{ color: '#ffffff', fontWeight: 'bold' }}>
                {isLoading ? 'Saving...' : 'Save Profile'}
              </span>
            </button>

            <div className="flex flex-wrap items-center gap-8">
              <button
                onClick={exportData}
                className="flex items-center justify-center gap-2 px-6 py-3 font-medium rounded-xl transition-all duration-200"
                style={{ backgroundColor: 'rgb(87, 94, 109)', color: '#ffffff' }}
              >
                <Download className="h-5 w-5" style={{ color: '#ffffff' }} />
                <span style={{ color: '#ffffff', fontWeight: 'bold' }}>Export</span>
              </button>

              <label
                className="flex items-center justify-center gap-2 px-6 py-3 font-medium rounded-xl transition-all duration-200 cursor-pointer"
                style={{ backgroundColor: 'rgb(87, 94, 109)', color: '#ffffff' }}
              >
                <Upload className="h-5 w-5" style={{ color: '#ffffff' }} />
                <span style={{ color: '#ffffff', fontWeight: 'bold' }}>Import</span>
                <input
                  type="file"
                  accept=".json"
                  onChange={importData}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Settings;
