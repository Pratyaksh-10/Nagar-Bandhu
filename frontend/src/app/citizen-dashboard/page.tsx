'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Camera, 
  MapPin, 
  Star, 
  Trophy, 
  Zap,   
  Heart,
  Users,
  Filter,
  ArrowUp,
  ArrowDown,
  Clock,
  CheckCircle,
  AlertCircle,
  Plus,
  Image,
  Send,
  Award,
  Target,
  Globe,
  Bell,
  Settings,
  LogOut,
  X
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import ProtectedRoute from '@/components/ProtectedRoute';
import { issuesAPI, authAPI } from '@/lib/api';
import { toast } from 'react-hot-toast';

interface Issue {
  id: string;
  title: string;
  description: string;
  category: string;
  status: 'pending' | 'in_progress' | 'resolved';
  priority: 'low' | 'medium' | 'high';
  location: {
    latitude: number;
    longitude: number;
    address?: string;
  };
  image_url?: string;
  created_at: string;
  updated_at: string;
  upvotes?: number;
  downvotes?: number;
  user_vote?: 'up' | 'down' | null;
}

interface UserStats {
  civicPoints: number;
  reportsSubmitted: number;
  issuesResolved: number;
  badges: string[];
  rank: string;
  nextRankProgress: number;
}

const ISSUE_CATEGORIES = [
  { id: 'pothole', name: 'Potholes', emoji: '🕳️', color: 'from-orange-400 to-red-500', dbValue: 'Pothole' },
  { id: 'streetlight', name: 'Street Lights', emoji: '💡', color: 'from-yellow-400 to-orange-500', dbValue: 'Broken Streetlight' },
  { id: 'garbage', name: 'Waste Management', emoji: '🗑️', color: 'from-green-400 to-emerald-500', dbValue: 'Garbage Collection' },
  { id: 'water', name: 'Water Issues', emoji: '💧', color: 'from-blue-400 to-cyan-500', dbValue: 'Water Issue' },
  { id: 'road', name: 'Road Damage', emoji: '🛣️', color: 'from-gray-400 to-slate-500', dbValue: 'Road Damage' },
  { id: 'traffic', name: 'Traffic Signals', emoji: '🚦', color: 'from-red-400 to-pink-500', dbValue: 'Traffic Signal' },
  { id: 'park', name: 'Parks & Recreation', emoji: '🌳', color: 'from-green-400 to-teal-500', dbValue: 'Park Maintenance' },
  { id: 'other', name: 'Other', emoji: '📝', color: 'from-purple-400 to-indigo-500', dbValue: 'Other' }
];

const BADGES = [
  { id: 'reporter', name: 'Reporter', description: 'First report submitted', icon: '📝', color: 'from-blue-400 to-cyan-500' },
  { id: 'photographer', name: 'Photographer', description: '10 reports with photos', icon: '📸', color: 'from-purple-400 to-pink-500' },
  { id: 'community_hero', name: 'Community Hero', description: '50 civic points earned', icon: '🦸', color: 'from-red-400 to-orange-500' },
  { id: 'top_contributor', name: 'Top Contributor', description: 'Monthly leaderboard top 10', icon: '👑', color: 'from-yellow-400 to-orange-500' }
];

export default function CitizenDashboard() {
  const { user, logout } = useAuth();
  const [activeView, setActiveView] = useState<'dashboard' | 'report' | 'community' | 'my-issues'>('dashboard');
  const [issues, setIssues] = useState<Issue[]>([]);
  const [myIssues, setMyIssues] = useState<Issue[]>([]);
  const [userStats, setUserStats] = useState<UserStats>({
    civicPoints: 0,
    reportsSubmitted: 0,
    issuesResolved: 0,
    badges: [],
    rank: 'New Citizen',
    nextRankProgress: 0
  });
  const [loading, setLoading] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [reportData, setReportData] = useState({
    category: '',
    description: '',
    location: null as GeolocationCoordinates | null,
    address: ''
  });
  const [filterCategory, setFilterCategory] = useState('all');
  const [showReportSuccess, setShowReportSuccess] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0); // Add refresh key to force re-renders

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Helper function to get full image URL
  const getImageUrl = (imageUrl?: string) => {
    if (!imageUrl || imageUrl.trim() === '') return null;
    if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) return imageUrl;
    // Ensure the path starts with /uploads
    const cleanPath = imageUrl.startsWith('/') ? imageUrl : `/${imageUrl}`;
    const fullUrl = `http://localhost:5000${cleanPath}`;
    console.log('🖼️ Constructed image URL:', fullUrl, 'from:', imageUrl);
    return fullUrl;
  };

  useEffect(() => {
    console.log('Component mounted, fetching initial data...');
    const initializeData = async () => {
      // Fetch user's issues first to calculate stats
      await fetchMyIssues();
      // Then fetch community issues
      await fetchIssues();
      // Finally try to get stats from API (but we already have calculated stats)
      await fetchUserStats();
    };
    
    initializeData();
  }, []);

  const fetchIssues = async () => {
    try {
      console.log('🔄 Fetching all issues...');
      setLoading(true);
      const response = await issuesAPI.getAll();
      console.log('✅ Issues API response:', response);
      const issuesData = response.data.issues || response.data || [];
      
      // Debug: Log image URLs for community issues and add mock vote states
      const issuesWithVotes = issuesData.map((issue: any, index: number) => {
        console.log(`Community Issue ${index + 1}:`, {
          title: issue.title,
          image_url: issue.image_url,
          constructed_url: getImageUrl(issue.image_url),
          fallback_url: issue.image_url ? `http://localhost:5000${issue.image_url}` : 'No image'
        });

        // Add mock vote states for testing (simulate different vote scenarios)
        const mockVoteStates = [null, 'up', 'down', null, 'up', null];
        const mockUpvotes = [3, 5, 2, 8, 12, 1];
        const mockDownvotes = [0, 1, 4, 0, 2, 0];

        return {
          ...issue,
          user_vote: mockVoteStates[index % mockVoteStates.length],
          upvotes: issue.upvotes || mockUpvotes[index % mockUpvotes.length],
          downvotes: issue.downvotes || mockDownvotes[index % mockDownvotes.length]
        };
      });
      
      setIssues(issuesWithVotes);
      console.log(`📊 Set ${issuesWithVotes.length} community issues with vote states`);
    } catch (error) {
      console.error('❌ Error fetching issues:', error);
      toast.error('Failed to load community issues');
      setIssues([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  };

  const fetchMyIssues = async () => {
    try {
      console.log('Fetching my issues...');
      const response = await issuesAPI.getMyIssues();
      console.log('My issues API response:', response);
      const userIssues = response.data.issues || response.data || [];
      setMyIssues(userIssues);
      console.log('Set my issues:', userIssues.length, 'items');
      
      // Debug: Log image URLs with getImageUrl
      userIssues.forEach((issue: any, index: number) => {
        console.log(`Issue ${index + 1}:`, {
          title: issue.title,
          image_url: issue.image_url,
          constructed_url: getImageUrl(issue.image_url),
          fallback_url: issue.image_url ? `http://localhost:5000${issue.image_url}` : 'No image'
        });
      });
      
      // Calculate stats from issues if API doesn't provide them
      const reportsSubmitted = userIssues.length;
      const issuesResolved = userIssues.filter((issue: Issue) => issue.status === 'resolved').length;
      const civicPoints = reportsSubmitted * 10 + issuesResolved * 5; // 10 points per report, 5 bonus for resolved
      
      // Update stats with calculated values (force update by creating new object)
      const newStats = {
        reportsSubmitted,
        issuesResolved,
        civicPoints: Math.max(0, civicPoints), // Ensure non-negative
        rank: civicPoints >= 100 ? 'Civic Champion' : civicPoints >= 50 ? 'Active Citizen' : 'New Citizen',
        nextRankProgress: civicPoints >= 100 ? 100 : civicPoints >= 50 ? ((civicPoints - 50) / 50) * 100 : (civicPoints / 50) * 100,
        badges: civicPoints >= 50 ? ['reporter', 'photographer', 'community_hero'] : civicPoints >= 10 ? ['reporter'] : []
      };
      
      setUserStats(prev => ({
        ...prev,
        ...newStats
      }));
      
      console.log('Stats calculated and updated:', newStats);
      console.log('Current userStats after update:', userStats);
      console.log('Current myIssues count:', userIssues.length);
    } catch (error) {
      console.error('Error fetching my issues:', error);
      toast.error('Failed to load your reports');
      setMyIssues([]); // Set empty array on error
    }
  };

  const fetchUserStats = async () => {
    try {
      console.log('Fetching user stats...');
      const response = await authAPI.getStats();
      console.log('User stats response:', response);
      if (response.data) {
        setUserStats(prev => ({
          ...prev,
          ...response.data
        }));
        console.log('User stats updated from API');
      }
    } catch (error) {
      console.error('Error fetching user stats:', error);
      const err = error as any;
      console.log('API error details:', err.response?.data);
      // Don't show error toast for stats as we calculate from myIssues
      console.log('Will use calculated stats from issues instead');
    }
  };

  const getCurrentLocation = (): Promise<GeolocationCoordinates> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => resolve(position.coords),
        (error) => reject(error),
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
      );
    });
  };

  const getAddressFromCoords = async (lat: number, lng: number): Promise<string> => {
    try {
      // Using a simple reverse geocoding approximation
      return `Location: ${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    } catch (error) {
      return 'Unknown location';
    }
  };

  const startCamera = async () => {
    try {
      console.log('Starting camera...');
      
      // Check if getUserMedia is supported
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera not supported on this device');
      }
      
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        } 
      });
      
      console.log('Got camera stream:', stream);
      console.log('Stream active:', stream.active);
      console.log('Video tracks:', stream.getVideoTracks().length);
      
      // Show camera UI after getting stream
      setShowCamera(true);
      
      // Wait a moment for UI to render
      setTimeout(() => {
        if (videoRef.current) {
          console.log('Setting video source...');
          videoRef.current.srcObject = stream;
          
          // Add load event listener
          videoRef.current.addEventListener('loadedmetadata', () => {
            console.log('Video metadata loaded, playing...');
            videoRef.current?.play().catch(console.error);
          });
          
          // Fallback - try to play after a short delay
          setTimeout(() => {
            if (videoRef.current && videoRef.current.paused) {
              console.log('Video still paused, trying to play again...');
              videoRef.current.play().catch(console.error);
            }
          }, 500);
        } else {
          console.error('Video ref not available after timeout');
        }
      }, 100);
      
    } catch (error) {
      console.error('Camera error:', error);
      setShowCamera(false);
      const err = error as any;
      if (err.name === 'NotAllowedError') {
        toast.error('Camera permission denied. Please allow camera access and try again.');
      } else if (err.name === 'NotFoundError') {
        toast.error('No camera found on this device.');
      } else {
        toast.error(`Unable to access camera: ${err.message || 'Unknown error'}`);
      }
    }
  };

  const capturePhoto = async () => {
    console.log('Attempting to capture photo...');
    
    if (!videoRef.current || !canvasRef.current) {
      console.error('Video or canvas ref not available');
      toast.error('Camera not ready');
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    
    console.log('Video ready state:', video.readyState);
    console.log('Video dimensions:', video.videoWidth, 'x', video.videoHeight);
    
    // Wait a moment for video to be fully ready
    if (video.readyState < 2) {
      toast.error('Camera still loading. Please wait a moment.');
      return;
    }
    
    // Use a timeout to ensure video dimensions are available
    let attempts = 0;
    while ((video.videoWidth === 0 || video.videoHeight === 0) && attempts < 10) {
      console.log('Waiting for video dimensions...', attempts);
      await new Promise(resolve => setTimeout(resolve, 200));
      attempts++;
    }
    
    if (video.videoWidth === 0 || video.videoHeight === 0) {
      toast.error('Camera not ready. Please try again.');
      return;
    }
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    console.log('Canvas dimensions:', canvas.width, 'x', canvas.height);
    
    if (context) {
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      const photoDataUrl = canvas.toDataURL('image/jpeg', 0.8);
      console.log('Photo captured, data URL length:', photoDataUrl.length);
      setCapturedPhoto(photoDataUrl);
      
      // Get location automatically
      try {
        const location = await getCurrentLocation();
        const address = await getAddressFromCoords(location.latitude, location.longitude);
        setReportData(prev => ({ ...prev, location, address }));
        toast.success('Photo captured with location!');
      } catch (error) {
        console.error('Location error:', error);
        toast.success('Photo captured! (Location unavailable)');
      }
    }
    
    // Stop camera
    const stream = video.srcObject as MediaStream;
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      console.log('Camera stream stopped');
    }
    setShowCamera(false);
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast.error('Please select an image file');
        return;
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size should be less than 5MB');
        return;
      }
      
      const reader = new FileReader();
      reader.onload = async (e) => {
        setCapturedPhoto(e.target?.result as string);
        toast.success('Image uploaded successfully!');
        
        // Get location automatically when photo is uploaded
        try {
          const location = await getCurrentLocation();
          const address = await getAddressFromCoords(location.latitude, location.longitude);
          setReportData(prev => ({ ...prev, location, address }));
          toast.success('Location captured!');
        } catch (error) {
          console.error('Location error:', error);
          toast.error('Image uploaded, but unable to get location. Please enable location access.');
        }
      };
      
      reader.onerror = () => {
        toast.error('Error reading file');
      };
      
      reader.readAsDataURL(file);
    }
    
    // Reset the input value to allow selecting the same file again
    event.target.value = '';
  };

  const submitReport = async () => {
    if (!reportData.category) {
      toast.error('Please select a category');
      return;
    }
    
    if (!capturedPhoto) {
      toast.error('Please take a photo or upload an image');
      return;
    }

    try {
      setLoading(true);
      
      // Convert base64 to file
      const response = await fetch(capturedPhoto);
      const blob = await response.blob();
      const file = new File([blob], 'issue-photo.jpg', { type: 'image/jpeg' });

      const selectedCategory = ISSUE_CATEGORIES.find(cat => cat.id === reportData.category);
      const formData = new FormData();
      formData.append('title', selectedCategory?.name || 'Issue Report');
      formData.append('description', reportData.description || 'Reported via mobile app');
      formData.append('category', selectedCategory?.dbValue || 'Other');
      formData.append('priority', 'medium');
      formData.append('image', file);
      
      if (reportData.location) {
        formData.append('latitude', reportData.location.latitude.toString());
        formData.append('longitude', reportData.location.longitude.toString());
        formData.append('address', reportData.address || '');
      } else {
        toast.error('Location is required. Please allow location access.');
        setLoading(false);
        return;
      }

      console.log('Submitting report with category:', selectedCategory?.dbValue);
      await issuesAPI.create(formData);
      console.log('Report submitted successfully');
      
      // Show success immediately
      toast.success('Report submitted successfully! +10 Civic Points');
      
      // Success animation
      setShowReportSuccess(true);
      
      // Wait a bit longer before refreshing data to ensure backend has processed
      setTimeout(async () => {
        setShowReportSuccess(false);
        setActiveView('dashboard');
        setCapturedPhoto(null);
        setReportData({ category: '', description: '', location: null, address: '' });
        
        // Refresh all data with enhanced error handling and force refresh
        console.log('🔄 Starting comprehensive data refresh after submission...');
        try {
          // Force refresh with error handling
          await Promise.all([
            fetchMyIssues(),
            fetchIssues(),
            fetchUserStats()
          ]);
          
          // Force component re-render
          setRefreshKey(prev => prev + 1);
          
          console.log('✅ Data refresh completed successfully');
          toast.success('Dashboard updated with your new report!');
        } catch (refreshError) {
          console.error('❌ Error during data refresh:', refreshError);
          toast.error('Report submitted but dashboard update failed. Please refresh manually.');
        }
      }, 2000); // Reduced to 2 seconds for faster feedback
    } catch (error) {
      console.error('Error submitting report:', error);
      toast.error('Failed to submit report. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const voteOnIssue = async (issueId: string, voteType: 'up' | 'down') => {
    try {
      // Get current issue state for logging
      const currentIssue = issues.find(i => i.id === issueId);
      console.log(`🗳️ Voting ${voteType} on issue ${issueId}. Current vote: ${currentIssue?.user_vote || 'none'}`);

      // Optimistically update the UI with proper vote logic
      setIssues(prev => prev.map(issue => {
        if (issue.id === issueId) {
          const currentVote = issue.user_vote;
          let newUpvotes = issue.upvotes || 0;
          let newDownvotes = issue.downvotes || 0;
          let newUserVote: 'up' | 'down' | null = voteType;

          // Handle vote logic
          if (currentVote === voteType) {
            // User is clicking the same vote - remove their vote
            if (voteType === 'up') {
              newUpvotes = Math.max(0, newUpvotes - 1);
            } else {
              newDownvotes = Math.max(0, newDownvotes - 1);
            }
            newUserVote = null;
          } else if (currentVote && currentVote !== voteType) {
            // User is switching their vote
            if (currentVote === 'up') {
              newUpvotes = Math.max(0, newUpvotes - 1);
              newDownvotes = newDownvotes + 1;
            } else {
              newDownvotes = Math.max(0, newDownvotes - 1);
              newUpvotes = newUpvotes + 1;
            }
            newUserVote = voteType;
          } else {
            // User is voting for the first time
            if (voteType === 'up') {
              newUpvotes = newUpvotes + 1;
            } else {
              newDownvotes = newDownvotes + 1;
            }
            newUserVote = voteType;
          }

          return {
            ...issue,
            upvotes: newUpvotes,
            downvotes: newDownvotes,
            user_vote: newUserVote
          };
        }
        return issue;
      }));

      // Here you would make the API call to backend
      // await issuesAPI.vote(issueId, voteType);
      
      // Provide appropriate feedback based on the action taken
      const issue = issues.find(i => i.id === issueId);
      const currentVote = issue?.user_vote;
      
      if (currentVote === voteType) {
        toast.success(`${voteType === 'up' ? '👍' : '👎'} Vote removed`);
      } else if (currentVote && currentVote !== voteType) {
        toast.success(`🔄 Switched to ${voteType === 'up' ? 'upvote' : 'downvote'}`);
      } else {
        toast.success(`${voteType === 'up' ? '👍' : '👎'} ${voteType === 'up' ? 'Upvoted' : 'Downvoted'}!`);
      }
    } catch (error) {
      console.error('Error voting on issue:', error);
      toast.error('Failed to vote on issue');
      
      // Revert the optimistic update on error
      await fetchIssues();
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'resolved': return 'from-green-400 to-emerald-500';
      case 'in_progress': return 'from-blue-400 to-cyan-500';
      case 'pending': return 'from-orange-400 to-red-500';
      default: return 'from-gray-400 to-slate-500';
    }
  };

  const getBadgeColor = (badgeId: string) => {
    const badge = BADGES.find(b => b.id === badgeId);
    return badge?.color || 'from-gray-400 to-slate-500';
  };

  const filteredIssues = filterCategory === 'all' 
    ? issues 
    : issues.filter(issue => {
        const categoryConfig = ISSUE_CATEGORIES.find(cat => cat.id === filterCategory);
        return categoryConfig && issue.category === categoryConfig.dbValue;
      });

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
        {/* Navigation Header */}
        <header className="sticky top-0 z-40 backdrop-blur-xl bg-white/70 border-b border-purple-200/50">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <motion.div 
                className="flex items-center space-x-3"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg">
                  <Star className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="font-bold text-gray-900">Hi, {user?.full_name?.split(' ')[0] || 'Citizen'}!</h1>
                  <p className="text-sm text-gray-600">Level {Math.floor(userStats.civicPoints / 50)} • {userStats.rank}</p>
                </div>
              </motion.div>

              <div className="flex items-center space-x-3">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    console.log('=== DEBUG INFO ===');
                    console.log('Current userStats:', userStats);
                    console.log('Current myIssues count:', myIssues.length);
                    console.log('Current issues count:', issues.length);
                    console.log('My Issues data:', myIssues);
                    toast.success(`Stats: ${userStats.civicPoints} points, ${userStats.reportsSubmitted} reports`);
                  }}
                  className="p-2 rounded-xl bg-white/70 border border-purple-200/50 shadow-sm"
                  title="Debug Info"
                >
                  <Target className="w-5 h-5 text-gray-600" />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={async () => {
                    console.log('Manual refresh triggered');
                    toast.loading('Refreshing data...');
                    try {
                      await fetchMyIssues();
                      await fetchIssues();
                      await fetchUserStats();
                      setRefreshKey(prev => prev + 1); // Force component refresh
                      toast.dismiss();
                      toast.success('Data refreshed successfully!');
                      console.log('Manual refresh completed');
                    } catch (error) {
                      toast.dismiss();
                      toast.error('Failed to refresh data');
                      console.error('Manual refresh error:', error);
                    }
                  }}
                  className="p-2 rounded-xl bg-white/70 border border-purple-200/50 shadow-sm"
                  title="Refresh Data"
                >
                  <Settings className="w-5 h-5 text-gray-600" />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="p-2 rounded-xl bg-white/70 border border-purple-200/50 shadow-sm"
                >
                  <Bell className="w-5 h-5 text-gray-600" />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={logout}
                  className="p-2 rounded-xl bg-white/70 border border-purple-200/50 shadow-sm"
                >
                  <LogOut className="w-5 h-5 text-gray-600" />
                </motion.button>
              </div>
            </div>
          </div>
        </header>

        {/* Tab Navigation */}
        <div className="px-6 py-4">
          <div className="flex space-x-2 bg-white/50 backdrop-blur-xl p-2 rounded-2xl border border-purple-200/50">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: Trophy },
              { id: 'report', label: 'Report', icon: Camera },
              { id: 'my-issues', label: 'My Issues', icon: Send },
              { id: 'community', label: 'Community', icon: Users }
            ].map((tab) => (
              <motion.button
                key={tab.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setActiveView(tab.id as any)}
                className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-xl font-medium transition-all duration-300 ${
                  activeView === tab.id 
                    ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg' 
                    : 'text-gray-600 hover:bg-white/70'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                <span>{tab.label}</span>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Success Animation */}
        <AnimatePresence>
          {showReportSuccess && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
            >
              <motion.div
                initial={{ y: 50 }}
                animate={{ y: 0 }}
                className="bg-white rounded-3xl p-8 m-6 text-center shadow-2xl"
              >
                <div className="w-20 h-20 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-10 h-10 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Report Submitted!</h3>
                <p className="text-gray-600 mb-4">Thank you for making your community better</p>
                <div className="flex items-center justify-center space-x-2 text-green-600">
                  <Zap className="w-5 h-5" />
                  <span className="font-semibold">+10 Civic Points</span>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Camera Modal */}
        <AnimatePresence>
          {showCamera && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black"
            >
              <div className="relative h-full">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex space-x-4">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      const stream = videoRef.current?.srcObject as MediaStream;
                      stream?.getTracks().forEach(track => track.stop());
                      setShowCamera(false);
                    }}
                    className="px-6 py-3 bg-gray-800/70 text-white rounded-xl backdrop-blur-lg"
                  >
                    Cancel
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={capturePhoto}
                    className="p-4 bg-white rounded-full shadow-lg"
                  >
                    <Camera className="w-8 h-8 text-gray-900" />
                  </motion.button>
                </div>
                <canvas ref={canvasRef} className="hidden" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Content */}
        <div className="px-6 pb-8">
          {activeView === 'dashboard' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              {/* Civic Points Card */}
              <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 p-6 text-white">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16" />
                <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full -ml-12 -mb-12" />
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-lg">
                        <Zap className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg">Civic Points</h3>
                        <p className="text-white/80 text-sm">Keep making a difference!</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-bold">{userStats.civicPoints}</div>
                      <div className="text-white/80 text-sm">+10 today</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="flex-1 bg-white/20 rounded-full h-2">
                      <div 
                        className="bg-white h-2 rounded-full transition-all duration-1000"
                        style={{ width: `${userStats.nextRankProgress}%` }}
                      />
                    </div>
                    <span className="text-white/90 text-sm font-medium">{userStats.nextRankProgress}%</span>
                  </div>
                </div>
              </div>

              {/* Bento Grid Stats */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/70 backdrop-blur-xl rounded-2xl p-4 border border-purple-200/50">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-cyan-500 rounded-2xl flex items-center justify-center">
                      <Send className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-gray-900">{userStats.reportsSubmitted}</div>
                      <div className="text-gray-600 text-sm">Reports</div>
                    </div>
                  </div>
                </div>

                <div className="bg-white/70 backdrop-blur-xl rounded-2xl p-4 border border-purple-200/50">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-emerald-500 rounded-2xl flex items-center justify-center">
                      <CheckCircle className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-gray-900">{userStats.issuesResolved}</div>
                      <div className="text-gray-600 text-sm">Resolved</div>
                    </div>
                  </div>
                </div>

                <div className="bg-white/70 backdrop-blur-xl rounded-2xl p-4 border border-purple-200/50">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl flex items-center justify-center">
                      <Trophy className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <div className="text-lg font-bold text-gray-900">#{Math.floor(Math.random() * 50) + 1}</div>
                      <div className="text-gray-600 text-sm">Ranking</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Badges */}
              <div className="bg-white/70 backdrop-blur-xl rounded-2xl p-6 border border-purple-200/50">
                <h3 className="font-bold text-lg text-gray-900 mb-4 flex items-center space-x-2">
                  <Award className="w-5 h-5 text-purple-500" />
                  <span>Your Badges</span>
                </h3>
                <div className="grid grid-cols-3 gap-4">
                  {userStats.badges.map((badgeId, index) => {
                    const badge = BADGES.find(b => b.id === badgeId);
                    if (!badge) return null;
                    
                    return (
                      <motion.div
                        key={badgeId}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.1 }}
                        className="text-center group cursor-pointer"
                      >
                        <div className={`w-16 h-16 bg-gradient-to-br ${getBadgeColor(badgeId)} rounded-2xl flex items-center justify-center mx-auto mb-2 shadow-lg group-hover:scale-110 transition-transform`}>
                          <span className="text-2xl">{badge.icon}</span>
                        </div>
                        <div className="font-semibold text-xs text-gray-900">{badge.name}</div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {activeView === 'report' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              {!capturedPhoto ? (
                <>
                  {/* Photo Capture Section */}
                  <div className="bg-white/70 backdrop-blur-xl rounded-3xl p-6 border border-purple-200/50">
                    <h3 className="font-bold text-xl text-gray-900 mb-4 flex items-center space-x-2">
                      <Camera className="w-6 h-6 text-purple-500" />
                      <span>Capture the Issue</span>
                    </h3>
                    <div className="space-y-4">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => {
                          console.log('Take Photo button clicked');
                          startCamera();
                        }}
                        className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-4 px-6 rounded-2xl font-semibold flex items-center justify-center space-x-3 shadow-lg"
                      >
                        <Camera className="w-6 h-6" />
                        <span>Take Photo</span>
                      </motion.button>
                      
                      <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                          <div className="w-full border-t border-gray-300" />
                        </div>
                        <div className="relative flex justify-center text-sm">
                          <span className="px-3 bg-white text-gray-500">or</span>
                        </div>
                      </div>

                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full bg-white/70 border-2 border-dashed border-purple-300 text-purple-600 py-4 px-6 rounded-2xl font-semibold flex items-center justify-center space-x-3 hover:bg-purple-50/70 transition-colors"
                      >
                        <Image className="w-6 h-6" />
                        <span>Upload from Gallery</span>
                      </motion.button>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {/* Photo Preview & Report Form */}
                  <div className="bg-white/70 backdrop-blur-xl rounded-3xl p-6 border border-purple-200/50">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-bold text-xl text-gray-900">Complete Your Report</h3>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => setCapturedPhoto(null)}
                        className="p-2 text-gray-500 hover:bg-gray-100 rounded-xl transition-colors"
                      >
                        <X className="w-5 h-5" />
                      </motion.button>
                    </div>

                    {/* Photo Preview */}
                    <div className="mb-6">
                      <div className="relative rounded-2xl overflow-hidden">
                        <img 
                          src={capturedPhoto} 
                          alt="Captured issue" 
                          className="w-full h-48 object-cover"
                        />
                        <div className="absolute bottom-4 left-4 bg-black/70 text-white px-3 py-1 rounded-lg text-sm backdrop-blur-lg">
                          <div className="flex items-center space-x-1">
                            <MapPin className="w-4 h-4" />
                            <span>{reportData.address || 'Getting location...'}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Category Selection */}
                    <div className="mb-6">
                      <label className="block text-sm font-semibold text-gray-700 mb-3">Category *</label>
                      <div className="grid grid-cols-2 gap-3">
                        {ISSUE_CATEGORIES.map((category) => (
                          <motion.button
                            key={category.id}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => setReportData(prev => ({ ...prev, category: category.id }))}
                            className={`p-4 rounded-2xl border-2 transition-all duration-300 ${
                              reportData.category === category.id
                                ? `border-purple-500 bg-gradient-to-r ${category.color} text-white shadow-lg`
                                : 'border-gray-200 bg-white/90 text-gray-800 hover:border-purple-300 hover:bg-white'
                            }`}
                          >
                            <div className="flex items-center space-x-3">
                              <span className="text-2xl">{category.emoji}</span>
                              <span className="font-medium text-sm">{category.name}</span>
                            </div>
                          </motion.button>
                        ))}
                      </div>
                    </div>

                    {/* Description */}
                    <div className="mb-6">
                      <label className="block text-sm font-semibold text-gray-800 mb-3">Additional Details (Optional)</label>
                      <textarea
                        value={reportData.description}
                        onChange={(e) => setReportData(prev => ({ ...prev, description: e.target.value }))}
                        placeholder="Add any additional information..."
                        className="w-full p-4 border border-gray-300 rounded-2xl bg-white/90 backdrop-blur-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-colors text-gray-900 placeholder-gray-600"
                        rows={3}
                      />
                    </div>

                    {/* Submit Button */}
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={submitReport}
                      disabled={loading || !reportData.category}
                      className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white py-4 px-6 rounded-2xl font-semibold flex items-center justify-center space-x-3 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? (
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <>
                          <Send className="w-5 h-5" />
                          <span>Submit Report</span>
                        </>
                      )}
                    </motion.button>
                  </div>
                </>
              )}
            </motion.div>
          )}

          {activeView === 'my-issues' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="bg-white/70 backdrop-blur-xl rounded-2xl p-6 border border-purple-200/50">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">My Reports</h2>
                {myIssues.length === 0 ? (
                  <div className="text-center py-12">
                    <Send className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600 text-lg">No reports submitted yet</p>
                    <p className="text-gray-500 text-sm mt-2">Click &quot;Report&quot; to submit your first civic issue report</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {myIssues.map((issue, index) => (
                      <motion.div
                        key={issue.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100"
                      >
                        <div className="flex gap-4">
                          {/* Image Preview */}
                          {issue.image_url ? (
                            <div className="flex-shrink-0">
                              <img 
                                src={getImageUrl(issue.image_url) || '/api/placeholder/60/60'}
                                alt="Issue"
                                className="w-20 h-20 object-cover object-center rounded-xl border border-gray-200 transition-transform duration-200 hover:scale-105"
                                onError={(e) => {
                                  console.log('My issues image load error for URL:', issue.image_url);
                                  console.log('Constructed URL:', getImageUrl(issue.image_url));
                                  const target = e.currentTarget as HTMLImageElement;
                                  target.style.display = 'none';
                                  // Show placeholder
                                  const placeholder = target.nextElementSibling as HTMLElement;
                                  if (placeholder) placeholder.style.display = 'flex';
                                }}
                                onLoad={() => console.log('My issues image loaded successfully:', issue.image_url)}
                              />
                              <div className="w-20 h-20 bg-gray-100 rounded-xl border border-gray-200 flex items-center justify-center hidden">
                                <Image className="w-8 h-8 text-gray-400" />
                              </div>
                            </div>
                          ) : (
                            <div className="flex-shrink-0">
                              <div className="w-20 h-20 bg-gray-100 rounded-xl border border-gray-200 flex flex-col items-center justify-center">
                                <Image className="w-6 h-6 text-gray-400" />
                                <span className="text-xs text-gray-500 mt-1">No image</span>
                              </div>
                            </div>
                          )}
                          
                          {/* Content */}
                          <div className="flex-1">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center space-x-2 mb-2">
                                  <span className="text-2xl">
                                    {ISSUE_CATEGORIES.find(cat => cat.dbValue === issue.category)?.emoji || '📝'}
                                  </span>
                                  <h3 className="font-semibold text-gray-900">{issue.title}</h3>
                                </div>
                                <p className="text-gray-600 text-sm mb-3">{issue.description}</p>
                                <div className="flex items-center space-x-4 text-xs text-gray-500">
                                  <div className="flex items-center space-x-1">
                                    <MapPin className="w-3 h-3" />
                                    <span>{issue.location?.address || 'Location unavailable'}</span>
                                  </div>
                                  <div className="flex items-center space-x-1">
                                    <Clock className="w-3 h-3" />
                                    <span>{new Date(issue.created_at).toLocaleDateString()}</span>
                                  </div>
                                </div>
                              </div>
                              <div className="ml-4 flex-shrink-0">
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                  issue.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                  issue.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                                  issue.status === 'resolved' ? 'bg-green-100 text-green-800' :
                                  'bg-gray-100 text-gray-800'
                                }`}>
                                  {issue.status === 'pending' ? 'Pending' :
                                   issue.status === 'in_progress' ? 'In Progress' :
                                   issue.status === 'resolved' ? 'Resolved' : 
                                   issue.status}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeView === 'community' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              {/* Filters */}
              <div className="bg-white/70 backdrop-blur-xl rounded-2xl p-4 border border-purple-200/50">
                <div className="flex items-center space-x-2 overflow-x-auto pb-2">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setFilterCategory('all')}
                    className={`px-4 py-2 rounded-xl font-medium whitespace-nowrap transition-all ${
                      filterCategory === 'all'
                        ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    All Issues
                  </motion.button>
                  {ISSUE_CATEGORIES.map((category) => (
                    <motion.button
                      key={category.id}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setFilterCategory(category.id)}
                      className={`px-4 py-2 rounded-xl font-medium whitespace-nowrap transition-all flex items-center space-x-2 ${
                        filterCategory === category.id
                          ? `bg-gradient-to-r ${category.color} text-white shadow-lg`
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      <span>{category.emoji}</span>
                      <span>{category.name}</span>
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Community Issues Feed */}
              <div className="space-y-4">
                {filteredIssues.map((issue, index) => (
                  <motion.div
                    key={issue.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-white/70 backdrop-blur-xl rounded-2xl border border-purple-200/50 overflow-hidden hover:shadow-lg transition-shadow"
                  >
                    {issue.image_url ? (
                      <div className="w-full h-48 bg-gray-200 relative overflow-hidden">
                        <img 
                          src={getImageUrl(issue.image_url) || '/api/placeholder/200/150'}
                          alt={issue.title}
                          className="w-full h-full object-cover object-center transition-transform duration-300 hover:scale-105"
                          onError={(e) => {
                            console.log('Community image load error for URL:', issue.image_url);
                            console.log('Constructed URL:', getImageUrl(issue.image_url));
                            const target = e.currentTarget as HTMLImageElement;
                            target.style.display = 'none';
                            // Show placeholder
                            const placeholder = target.nextElementSibling as HTMLElement;
                            if (placeholder) placeholder.style.display = 'flex';
                          }}
                          onLoad={() => console.log('Community image loaded successfully:', issue.image_url)}
                        />
                        <div className="w-full h-full bg-gray-100 flex items-center justify-center hidden absolute inset-0">
                          <div className="text-center">
                            <Image className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                            <p className="text-gray-500 text-sm">Image unavailable</p>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="w-full h-48 bg-gray-100 flex items-center justify-center">
                        <div className="text-center">
                          <Image className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                          <p className="text-gray-500 text-sm">No image</p>
                        </div>
                      </div>
                    )}
                    
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <div className={`px-3 py-1 rounded-full text-xs font-medium bg-gradient-to-r ${getStatusColor(issue.status)} text-white`}>
                              {issue.status.replace('_', ' ').toUpperCase()}
                            </div>
                            <div className="flex items-center text-gray-500 text-xs">
                              <Clock className="w-3 h-3 mr-1" />
                              {new Date(issue.created_at).toLocaleDateString()}
                            </div>
                          </div>
                          <h3 className="font-bold text-gray-900 mb-2">{issue.title}</h3>
                          <p className="text-gray-600 text-sm mb-3">{issue.description}</p>
                          <div className="flex items-center text-gray-500 text-sm">
                            <MapPin className="w-4 h-4 mr-1" />
                            <span>{issue.location?.address || 'Location not specified'}</span>
                          </div>
                        </div>
                      </div>

                      {/* Voting */}
                      <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                        <div className="flex items-center space-x-4">
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => voteOnIssue(issue.id, 'up')}
                            title={issue.user_vote === 'up' ? 'Click to remove your upvote' : issue.user_vote === 'down' ? 'Switch to upvote' : 'Upvote this issue'}
                            className={`flex items-center space-x-2 px-3 py-2 rounded-xl transition-colors ${
                              issue.user_vote === 'up'
                                ? 'bg-green-100 text-green-700 border border-green-300 shadow-sm'
                                : 'text-green-600 hover:bg-green-50'
                            }`}
                          >
                            <ArrowUp className={`w-4 h-4 ${issue.user_vote === 'up' ? 'fill-current' : ''}`} />
                            <span className="text-sm font-medium">{issue.upvotes || 0}</span>
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => voteOnIssue(issue.id, 'down')}
                            title={issue.user_vote === 'down' ? 'Click to remove your downvote' : issue.user_vote === 'up' ? 'Switch to downvote' : 'Downvote this issue'}
                            className={`flex items-center space-x-2 px-3 py-2 rounded-xl transition-colors ${
                              issue.user_vote === 'down'
                                ? 'bg-red-100 text-red-700 border border-red-300 shadow-sm'
                                : 'text-red-600 hover:bg-red-50'
                            }`}
                          >
                            <ArrowDown className={`w-4 h-4 ${issue.user_vote === 'down' ? 'fill-current' : ''}`} />
                            <span className="text-sm font-medium">{issue.downvotes || 0}</span>
                          </motion.button>
                        </div>
                        <div className="text-xs text-gray-500">
                          #{issue.id.slice(-6).toUpperCase()}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
                
                {filteredIssues.length === 0 && (
                  <div className="text-center py-12 text-gray-500">
                    <Globe className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No issues found for this category</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
