'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Camera, MapPin, Plus, History, Bell, User, LogOut, Filter, ArrowRight, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import ProtectedRoute from '@/components/ProtectedRoute';
import { toast } from 'react-hot-toast';

interface Issue {
  id: string;
  title: string;
  description: string;
  category: string;
  status: 'pending' | 'in_progress' | 'resolved';
  location: {
    latitude: number;
    longitude: number;
    address?: string;
  };
  image_url?: string;
  created_at: string;
  updated_at: string;
}

const ISSUE_CATEGORIES = [
  'Pothole',
  'Broken Streetlight',
  'Garbage Collection',
  'Water Issue',
  'Road Damage',
  'Traffic Signal',
  'Park Maintenance',
  'Other'
];

export default function CitizenDashboard() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'report' | 'issues' | 'profile'>('report');
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);

  // Report form state
  const [reportData, setReportData] = useState({
    title: '',
    description: '',
    category: '',
    image: null as File | null,
    location: null as { latitude: number; longitude: number; address?: string } | null,
  });

  useEffect(() => {
    fetchMyIssues();
  }, []);

  const fetchMyIssues = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('http://localhost:5000/api/issues/my-issues', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setIssues(data);
      }
    } catch (error) {
      console.error('Error fetching issues:', error);
    }
  };

  const getCurrentLocation = () => {
    setLoading(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setReportData(prev => ({
            ...prev,
            location: { latitude, longitude }
          }));
          
          // Reverse geocoding to get address
          fetch(`https://api.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`)
            .then(res => res.json())
            .then(data => {
              const address = data.display_name || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
              setReportData(prev => ({
                ...prev,
                location: { latitude, longitude, address }
              }));
            })
            .catch(() => {
              // If reverse geocoding fails, just use coordinates
              const address = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
              setReportData(prev => ({
                ...prev,
                location: { latitude, longitude, address }
              }));
            })
            .finally(() => setLoading(false));
        },
        (error) => {
          console.error('Geolocation error:', error);
          toast.error('Unable to get location. Please enable location services.');
          setLoading(false);
        }
      );
    } else {
      toast.error('Geolocation not supported by this browser');
      setLoading(false);
    }
  };

  const handleImageCapture = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setReportData(prev => ({ ...prev, image: file }));
      toast.success('Image selected');
    }
  };

  const submitReport = async () => {
    if (!reportData.title || !reportData.category || !reportData.location) {
      toast.error('Please fill all required fields and get location');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('auth_token');
      const formData = new FormData();
      
      formData.append('title', reportData.title);
      formData.append('description', reportData.description);
      formData.append('category', reportData.category);
      formData.append('latitude', reportData.location.latitude.toString());
      formData.append('longitude', reportData.location.longitude.toString());
      
      if (reportData.image) {
        formData.append('image', reportData.image);
      }

      const response = await fetch('http://localhost:5000/api/issues', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      if (response.ok) {
        toast.success('Issue reported successfully!');
        setReportData({
          title: '',
          description: '',
          category: '',
          image: null,
          location: null,
        });
        setShowReportModal(false);
        fetchMyIssues();
      } else {
        throw new Error('Failed to submit report');
      }
    } catch (error) {
      console.error('Error submitting report:', error);
      toast.error('Failed to submit report');
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'in_progress':
        return <AlertCircle className="w-4 h-4 text-blue-500" />;
      case 'resolved':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'in_progress':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'resolved':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <ProtectedRoute allowedRoles={['citizen']}>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        {/* Header */}
        <header className="bg-white/80 backdrop-blur-sm border-b border-white/20 sticky top-0 z-50">
          <div className="px-4 py-4">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-xl font-bold text-gray-900">Welcome back,</h1>
                <p className="text-sm text-gray-600">{user?.full_name}</p>
              </div>
              <button
                onClick={logout}
                className="p-2 text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </header>

        {/* Quick Report Button */}
        <div className="p-4">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowReportModal(true)}
            className="w-full bg-gradient-to-r from-teal-500 to-blue-600 text-white p-6 rounded-2xl shadow-lg flex items-center justify-between"
          >
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-white/20 rounded-full">
                <Plus className="w-6 h-6" />
              </div>
              <div className="text-left">
                <h3 className="text-lg font-semibold">Report New Issue</h3>
                <p className="text-white/80 text-sm">Help improve your community</p>
              </div>
            </div>
            <ArrowRight className="w-6 h-6" />
          </motion.button>
        </div>

        {/* Stats Cards */}
        <div className="px-4 mb-6">
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white/80 p-4 rounded-xl text-center">
              <div className="text-2xl font-bold text-blue-600">{issues.length}</div>
              <div className="text-xs text-gray-600">Total Reports</div>
            </div>
            <div className="bg-white/80 p-4 rounded-xl text-center">
              <div className="text-2xl font-bold text-yellow-600">
                {issues.filter(i => i.status === 'pending').length}
              </div>
              <div className="text-xs text-gray-600">Pending</div>
            </div>
            <div className="bg-white/80 p-4 rounded-xl text-center">
              <div className="text-2xl font-bold text-green-600">
                {issues.filter(i => i.status === 'resolved').length}
              </div>
              <div className="text-xs text-gray-600">Resolved</div>
            </div>
          </div>
        </div>

        {/* My Issues */}
        <div className="px-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-900">My Reports</h2>
            <Filter className="w-5 h-5 text-gray-400" />
          </div>

          <div className="space-y-4">
            {issues.length === 0 ? (
              <div className="bg-white/80 p-8 rounded-xl text-center">
                <History className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600">No reports yet</p>
                <p className="text-sm text-gray-500">Tap the button above to report your first issue</p>
              </div>
            ) : (
              issues.map((issue) => (
                <motion.div
                  key={issue.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white/80 p-4 rounded-xl border border-white/20"
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-medium text-gray-900">{issue.title}</h3>
                    <div className={`px-2 py-1 rounded-full text-xs border ${getStatusColor(issue.status)} flex items-center gap-1`}>
                      {getStatusIcon(issue.status)}
                      {issue.status.replace('_', ' ')}
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{issue.description}</p>
                  <div className="flex items-center text-xs text-gray-500">
                    <MapPin className="w-3 h-3 mr-1" />
                    {issue.location?.address || `${issue.location?.latitude}, ${issue.location?.longitude}`}
                    <span className="mx-2">•</span>
                    <Clock className="w-3 h-3 mr-1" />
                    {new Date(issue.created_at).toLocaleDateString()}
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>

        {/* Report Modal */}
        {showReportModal && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold text-gray-900">Report Issue</h2>
                  <button
                    onClick={() => setShowReportModal(false)}
                    className="p-2 text-gray-500 hover:bg-gray-100 rounded-full"
                  >
                    ×
                  </button>
                </div>

                <div className="space-y-4">
                  {/* Title */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Title *
                    </label>
                    <input
                      type="text"
                      value={reportData.title}
                      onChange={(e) => setReportData(prev => ({ ...prev, title: e.target.value }))}
                      className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Brief description of the issue"
                    />
                  </div>

                  {/* Category */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Category *
                    </label>
                    <select
                      value={reportData.category}
                      onChange={(e) => setReportData(prev => ({ ...prev, category: e.target.value }))}
                      className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Select category</option>
                      {ISSUE_CATEGORIES.map((category) => (
                        <option key={category} value={category}>{category}</option>
                      ))}
                    </select>
                  </div>

                  {/* Description */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description
                    </label>
                    <textarea
                      value={reportData.description}
                      onChange={(e) => setReportData(prev => ({ ...prev, description: e.target.value }))}
                      rows={3}
                      className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Additional details about the issue"
                    />
                  </div>

                  {/* Location */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Location *
                    </label>
                    <button
                      onClick={getCurrentLocation}
                      disabled={loading}
                      className="w-full p-3 bg-blue-50 border border-blue-200 rounded-xl text-blue-700 flex items-center justify-center gap-2 hover:bg-blue-100 disabled:opacity-50"
                    >
                      <MapPin className="w-4 h-4" />
                      {loading ? 'Getting location...' : reportData.location ? 'Location captured' : 'Get current location'}
                    </button>
                    {reportData.location && (
                      <p className="text-xs text-gray-500 mt-1">
                        {reportData.location.address || `${reportData.location.latitude}, ${reportData.location.longitude}`}
                      </p>
                    )}
                  </div>

                  {/* Image */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Photo (Optional)
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageCapture}
                      className="w-full p-3 border border-gray-300 rounded-xl"
                    />
                    {reportData.image && (
                      <p className="text-xs text-green-600 mt-1">
                        Image selected: {reportData.image.name}
                      </p>
                    )}
                  </div>

                  {/* Submit Button */}
                  <button
                    onClick={submitReport}
                    disabled={loading || !reportData.title || !reportData.category || !reportData.location}
                    className="w-full bg-gradient-to-r from-teal-500 to-blue-600 text-white p-3 rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Submitting...' : 'Submit Report'}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
