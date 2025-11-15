'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import dynamic from 'next/dynamic';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Area, AreaChart } from 'recharts';

import { 
  Map, 
  List, 
  BarChart3, 
  Filter, 
  Search, 
  Eye, 
  Edit, 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  Users, 
  TrendingUp, 
  MapPin, 
  LogOut, 
  Calendar,
  Activity,
  Shield,
  Target,
  Zap,
  RefreshCw,
  Image as ImageIcon,
  FileText,
  Camera
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import ProtectedRoute from '@/components/ProtectedRoute';
import ImageModal from '@/components/ImageModal';
import { issuesAPI } from '@/lib/api';
import { toast } from 'react-hot-toast';

// Dynamically import the map component to avoid SSR issues
const IssueMap = dynamic(() => import('../../components/IssueMap'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-96 bg-gray-100 rounded-lg">
      <div className="text-center">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
        <p className="text-gray-600">Loading map...</p>
      </div>
    </div>
  ),
});

// Types
interface Issue {
  id: string;
  title: string;
  description: string;
  category: string;
  status: 'pending' | 'in_progress' | 'resolved';
  priority: 'low' | 'medium' | 'high';
  created_at: string;
  updated_at?: string;
  image_path?: string;
  image_url?: string;
  vote_count?: number;
  user_id: string;
  assigned_to?: string;
  resolution_notes?: string;
  latitude?: number | string;
  longitude?: number | string;
  address?: string;
  location?: {
    latitude: number;
    longitude: number;
    address?: string;
  };
}

interface UpdateData {
  status: 'pending' | 'in_progress' | 'resolved';
  assigned_to: string;
  priority: 'low' | 'medium' | 'high';
  resolution_notes: string;
  resolution_image: File | null;
}

interface Analytics {
  totalIssues: number;
  pendingIssues: number;
  resolvedIssues: number;
  inProgressIssues: number;
  categoryStats: { name: string; value: number; color: string; emoji: string }[];
  monthlyTrends: { name: string; total: number; resolved: number }[];
}

const AuthorityDashboard = () => {
  const { logout, user } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'map' | 'issues' | 'analytics'>('map');
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);
  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedImageUrl, setSelectedImageUrl] = useState('');
  const [selectedImageTitle, setSelectedImageTitle] = useState('');
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [updateData, setUpdateData] = useState<UpdateData>({
    status: 'pending',
    assigned_to: '',
    priority: 'medium',
    resolution_notes: '',
    resolution_image: null
  });
  const [analytics, setAnalytics] = useState<Analytics>({
    totalIssues: 0,
    pendingIssues: 0,
    resolvedIssues: 0,
    inProgressIssues: 0,
    categoryStats: [],
    monthlyTrends: []
  });

  const categories = [
    { id: 'infrastructure', name: 'Infrastructure', emoji: '🏗️', color: '#3b82f6' },
    { id: 'environment', name: 'Environment', emoji: '🌱', color: '#10b981' },
    { id: 'safety', name: 'Safety', emoji: '🚨', color: '#ef4444' },
    { id: 'utilities', name: 'Utilities', emoji: '⚡', color: '#f59e0b' },
    { id: 'transportation', name: 'Transportation', emoji: '🚗', color: '#8b5cf6' },
    { id: 'community', name: 'Community', emoji: '👥', color: '#06b6d4' },
  ];

  const statusColors = {
    pending: { bg: '#fef3c7', text: '#d97706', icon: Clock },
    in_progress: { bg: '#dbeafe', text: '#2563eb', icon: Activity },
    resolved: { bg: '#d1fae5', text: '#059669', icon: CheckCircle }
  };

  useEffect(() => {
    loadIssues();
  }, []);

  useEffect(() => {
    calculateAnalytics();
  }, [issues]);

  const loadIssues = async () => {
    try {
      setLoading(true);
      const response = await issuesAPI.getAll();
      const issueData = response.data || [];
      console.log('Loaded issues:', issueData);
      console.log('Sample issue images:', issueData.slice(0, 3).map((issue: any) => ({ id: issue.id, image_path: issue.image_path })));
      
      // Test image URLs for debugging
      const issuesWithImages = issueData.filter((issue: any) => issue.image_path);
      if (issuesWithImages.length > 0) {
        console.log('Testing first image URL...');
        console.log('Image path:', issuesWithImages[0].image_path);
      }
      
      setIssues(issueData);
    } catch (error) {
      console.error('Error loading issues:', error);
      toast.error('Failed to load issues');
      setIssues([]);
    } finally {
      setLoading(false);
    }
  };

  const calculateAnalytics = () => {
    const totalIssues = issues.length;
    const pendingIssues = issues.filter(issue => issue.status === 'pending').length;
    const inProgressIssues = issues.filter(issue => issue.status === 'in_progress').length;
    const resolvedIssues = issues.filter(issue => issue.status === 'resolved').length;

    const categoryStats = categories.map(category => ({
      name: category.name,
      value: issues.filter(issue => issue.category === category.id).length,
      color: category.color,
      emoji: category.emoji
    }));

    // Generate monthly trends (last 6 months)
    const monthlyTrends = Array.from({ length: 6 }, (_, i) => {
      const date = new Date();
      date.setMonth(date.getMonth() - (5 - i));
      const monthName = date.toLocaleDateString('en-US', { month: 'short' });
      
      const monthIssues = issues.filter(issue => {
        const issueDate = new Date(issue.created_at);
        return issueDate.getMonth() === date.getMonth() && 
               issueDate.getFullYear() === date.getFullYear();
      });

      return {
        name: monthName,
        total: monthIssues.length,
        resolved: monthIssues.filter(issue => issue.status === 'resolved').length
      };
    });

    setAnalytics({
      totalIssues,
      pendingIssues,
      inProgressIssues,
      resolvedIssues,
      categoryStats,
      monthlyTrends
    });
  };

  const handleUpdateIssue = async () => {
    if (!selectedIssue) return;

    try {
      await issuesAPI.updateStatus(
        selectedIssue.id, 
        updateData.status,
        updateData.assigned_to,
        updateData.resolution_notes
      );
      
      toast.success('Issue updated successfully!');
      
      // Reset form
      setShowUpdateModal(false);
      setSelectedIssue(null);
      setUpdateData({ 
        status: 'pending', 
        assigned_to: '', 
        priority: 'medium', 
        resolution_notes: '', 
        resolution_image: null 
      });
      
      // Reload issues
      loadIssues();
    } catch (error) {
      console.error('Error updating issue:', error);
      toast.error('Failed to update issue');
    }
  };

  const filteredIssues = issues.filter(issue => {
    const matchesSearch = issue.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         issue.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || issue.status === statusFilter;
    const matchesCategory = categoryFilter === 'all' || issue.category === categoryFilter;
    
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const getImageUrl = (imagePath: string | undefined) => {
    if (!imagePath) return null;
    
    // Handle both relative and absolute paths
    if (imagePath.startsWith('http')) {
      return imagePath;
    }
    
    // Clean the path and construct the full URL
    const cleanPath = imagePath.startsWith('/') ? imagePath.slice(1) : imagePath;
    
    let finalUrl;
    // Try different possible paths
    if (cleanPath.includes('uploads/')) {
      finalUrl = `http://localhost:5000/${cleanPath}`;
    } else {
      finalUrl = `http://localhost:5000/uploads/issues/${cleanPath}`;
    }
    
    return finalUrl;
  };

  // Image modal handlers
  const handleImageClick = (imageUrl: string | undefined, title: string) => {
    const url = getImageUrl(imageUrl);
    if (url) {
      setSelectedImageUrl(url);
      setSelectedImageTitle(title);
      setShowImageModal(true);
    }
  };

  const closeImageModal = () => {
    setShowImageModal(false);
    setSelectedImageUrl('');
    setSelectedImageTitle('');
  };

  const getCategoryInfo = (categoryId: string) => {
    return categories.find(cat => cat.id === categoryId) || categories[0];
  };

  const normalizeIssueLocation = (issue: Issue): Issue => {
    // The API already returns location in the correct format, just return as is
    return issue;
  };

  const normalizedFilteredIssues = filteredIssues.map(normalizeIssueLocation);

  // Debug information
  console.log('Total issues:', issues.length);
  console.log('Filtered issues:', filteredIssues.length);
  console.log('Sample issue data:', filteredIssues.slice(0, 2));
  console.log('Normalized issues for map:', normalizedFilteredIssues.slice(0, 2));

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="w-16 h-16 border-4 border-blue-500/30 border-t-blue-500 rounded-full"
        />
      </div>
    );
  }

  return (
    <ProtectedRoute allowedRoles={['authority']}>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        {/* Header */}
        <motion.div 
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-white/10 backdrop-blur-xl border-b border-white/20 sticky top-0 z-50"
        >
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl">
                  <Shield className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-white">NagarBandhu Authority</h1>
                  <p className="text-blue-200">Spot. Report. Resolve - Manage civic issues and community reports</p>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="hidden md:flex items-center space-x-6">
                <motion.div 
                  whileHover={{ scale: 1.05 }}
                  className="text-center px-4 py-2 bg-white/10 rounded-lg backdrop-blur-sm"
                >
                  <div className="text-2xl font-bold text-white">{analytics.totalIssues}</div>
                  <div className="text-xs text-blue-200">Total Issues</div>
                </motion.div>
                <motion.div 
                  whileHover={{ scale: 1.05 }}
                  className="text-center px-4 py-2 bg-white/10 rounded-lg backdrop-blur-sm"
                >
                  <div className="text-2xl font-bold text-orange-400">{analytics.pendingIssues}</div>
                  <div className="text-xs text-blue-200">Pending</div>
                </motion.div>
                <motion.div 
                  whileHover={{ scale: 1.05 }}
                  className="text-center px-4 py-2 bg-white/10 rounded-lg backdrop-blur-sm"
                >
                  <div className="text-2xl font-bold text-green-400">{analytics.resolvedIssues}</div>
                  <div className="text-xs text-blue-200">Resolved</div>
                </motion.div>
              </div>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={logout}
                className="flex items-center space-x-2 px-4 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </motion.button>
            </div>

            {/* Navigation Tabs */}
            <div className="flex items-center mt-6 space-x-1 bg-white/5 rounded-xl p-1">
              {[
                { id: 'overview', label: 'Overview', icon: BarChart3 },
                { id: 'map', label: 'Map View', icon: Map },
                { id: 'issues', label: 'Issues', icon: List },
                { id: 'analytics', label: 'Analytics', icon: TrendingUp },
              ].map((tab) => (
                <motion.button
                  key={tab.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center space-x-2 px-6 py-3 rounded-lg transition-all ${
                    activeTab === tab.id
                      ? 'bg-white/20 text-white shadow-lg'
                      : 'text-blue-200 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <tab.icon className="w-5 h-5" />
                  <span className="font-medium">{tab.label}</span>
                </motion.button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-6 py-8">
          <AnimatePresence mode="wait">
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8"
              >
                {/* Metric Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[
                    { 
                      title: 'Total Issues', 
                      value: analytics.totalIssues, 
                      icon: Target, 
                      color: 'from-blue-500 to-cyan-500',
                      bgColor: 'bg-blue-500/10 border-blue-500/20'
                    },
                    { 
                      title: 'Pending', 
                      value: analytics.pendingIssues, 
                      icon: Clock, 
                      color: 'from-orange-500 to-yellow-500',
                      bgColor: 'bg-orange-500/10 border-orange-500/20'
                    },
                    { 
                      title: 'In Progress', 
                      value: analytics.inProgressIssues, 
                      icon: Activity, 
                      color: 'from-purple-500 to-pink-500',
                      bgColor: 'bg-purple-500/10 border-purple-500/20'
                    },
                    { 
                      title: 'Resolved', 
                      value: analytics.resolvedIssues, 
                      icon: CheckCircle, 
                      color: 'from-green-500 to-emerald-500',
                      bgColor: 'bg-green-500/10 border-green-500/20'
                    }
                  ].map((metric, index) => (
                    <motion.div
                      key={metric.title}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      whileHover={{ scale: 1.02, y: -5 }}
                      className={`p-6 rounded-xl backdrop-blur-xl border ${metric.bgColor} bg-white/5`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-gray-300 text-sm font-medium">{metric.title}</p>
                          <p className="text-3xl font-bold text-white mt-1">{metric.value}</p>
                        </div>
                        <div className={`p-3 rounded-lg bg-gradient-to-r ${metric.color}`}>
                          <metric.icon className="w-6 h-6 text-white" />
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Charts Row */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Status Distribution */}
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 }}
                    className="p-6 bg-white/5 backdrop-blur-xl rounded-xl border border-white/10"
                  >
                    <h3 className="text-xl font-semibold text-white mb-6">Issue Status Distribution</h3>
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={[
                              { name: 'Pending', value: analytics.pendingIssues, color: '#f59e0b' },
                              { name: 'In Progress', value: analytics.inProgressIssues, color: '#8b5cf6' },
                              { name: 'Resolved', value: analytics.resolvedIssues, color: '#10b981' }
                            ]}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={100}
                            dataKey="value"
                          >
                            {[
                              { name: 'Pending', value: analytics.pendingIssues, color: '#f59e0b' },
                              { name: 'In Progress', value: analytics.inProgressIssues, color: '#8b5cf6' },
                              { name: 'Resolved', value: analytics.resolvedIssues, color: '#10b981' }
                            ].map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </motion.div>

                  {/* Monthly Trends */}
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 }}
                    className="p-6 bg-white/5 backdrop-blur-xl rounded-xl border border-white/10"
                  >
                    <h3 className="text-xl font-semibold text-white mb-6">Monthly Trends</h3>
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={analytics.monthlyTrends}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                          <XAxis dataKey="name" stroke="#9CA3AF" />
                          <YAxis stroke="#9CA3AF" />
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                              border: '1px solid rgba(59, 130, 246, 0.2)',
                              borderRadius: '8px'
                            }}
                          />
                          <Area 
                            type="monotone" 
                            dataKey="total" 
                            stackId="1" 
                            stroke="#3b82f6" 
                            fill="#3b82f6" 
                            fillOpacity={0.3}
                          />
                          <Area 
                            type="monotone" 
                            dataKey="resolved" 
                            stackId="2" 
                            stroke="#10b981" 
                            fill="#10b981" 
                            fillOpacity={0.6}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </motion.div>
                </div>

                {/* Recent Issues Preview */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                  className="p-6 bg-white/5 backdrop-blur-xl rounded-xl border border-white/10"
                >
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-semibold text-white">Recent Issues</h3>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setActiveTab('issues')}
                      className="px-4 py-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition-colors"
                    >
                      View All
                    </motion.button>
                  </div>

                  <div className="space-y-4">
                    {issues.slice(0, 5).map((issue) => {
                      const category = getCategoryInfo(issue.category);
                      const statusColor = statusColors[issue.status];
                      
                      return (
                        <motion.div
                          key={issue.id}
                          whileHover={{ scale: 1.01, x: 5 }}
                          className="p-4 bg-white/5 rounded-lg border border-white/10 hover:border-blue-500/30 transition-colors"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                              <div className="text-2xl">{category.emoji}</div>
                              <div className="flex-1">
                                <h4 className="text-white font-medium">{issue.title}</h4>
                                <p className="text-gray-400 text-sm">{category.name} • {new Date(issue.created_at).toLocaleDateString()}</p>
                              </div>
                            </div>
                            
                            <div className="flex items-center space-x-3">
                              {/* Issue Image Preview */}
                              {(issue.image_path || issue.image_url) && (
                                <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-700 flex items-center justify-center">
                                  <img
                                    src={getImageUrl(issue.image_path || issue.image_url) || ''}
                                    alt="Issue preview"
                                    className="w-full h-full object-cover cursor-pointer hover:opacity-80 transition-opacity"
                                    onClick={() => handleImageClick(issue.image_path || issue.image_url, issue.title)}
                                    onError={(e) => {
                                      const target = e.target as HTMLImageElement;
                                      target.style.display = 'none';
                                      const parent = target.parentElement;
                                      if (parent) {
                                        parent.innerHTML = '<div class="text-gray-400 text-xs text-center p-1"><svg class="w-4 h-4 mx-auto mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>Image</div>';
                                      }
                                    }}
                                  />
                                </div>
                              )}
                              
                              <span 
                                className="px-3 py-1 rounded-full text-xs font-medium"
                                style={{ 
                                  backgroundColor: statusColor.bg, 
                                  color: statusColor.text 
                                }}
                              >
                                {issue.status.replace('_', ' ')}
                              </span>
                              <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => {
                                  setSelectedIssue(issue);
                                  setUpdateData({
                                    status: issue.status,
                                    assigned_to: issue.assigned_to || '',
                                    priority: issue.priority || 'medium',
                                    resolution_notes: issue.resolution_notes || '',
                                    resolution_image: null
                                  });
                                  setShowUpdateModal(true);
                                }}
                                className="p-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition-colors"
                              >
                                <Edit className="w-4 h-4" />
                              </motion.button>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </motion.div>
              </motion.div>
            )}

            {/* Map Tab */}
            {activeTab === 'map' && (
              <motion.div
                key="map"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                <div className="bg-white/5 backdrop-blur-xl rounded-xl border border-white/10 p-6">
                  <h3 className="text-xl font-semibold text-white mb-4">Issue Map</h3>
                  <div className="h-96 rounded-lg overflow-hidden">
                    <IssueMap 
                      issues={normalizedFilteredIssues} 
                      getCategoryInfo={getCategoryInfo}
                      onIssueClick={(issue) => {
                        setSelectedIssue(issue as Issue);
                        setUpdateData({
                          status: issue.status,
                          assigned_to: issue.assigned_to || '',
                          priority: issue.priority || 'medium',
                          resolution_notes: issue.resolution_notes || '',
                          resolution_image: null
                        });
                        setShowUpdateModal(true);
                      }}
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* Issues Tab */}
            {activeTab === 'issues' && (
              <motion.div
                key="issues"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                {/* Filters */}
                <div className="bg-white/5 backdrop-blur-xl rounded-xl border border-white/10 p-6">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search issues..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="all">All Status</option>
                      <option value="pending">Pending</option>
                      <option value="in_progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                    </select>
                    
                    <select
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                      className="px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="all">All Categories</option>
                      {categories.map((category) => (
                        <option key={category.id} value={category.id}>{category.name}</option>
                      ))}
                    </select>

                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={loadIssues}
                      className="flex items-center justify-center space-x-2 px-4 py-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition-colors"
                    >
                      <RefreshCw className="w-4 h-4" />
                      <span>Refresh</span>
                    </motion.button>
                  </div>
                </div>

                {/* Issues List */}
                <div className="space-y-4">
                  {filteredIssues.map((issue) => {
                    const category = getCategoryInfo(issue.category);
                    const statusColor = statusColors[issue.status];
                    
                    return (
                      <motion.div
                        key={issue.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        whileHover={{ scale: 1.01 }}
                        className="p-6 bg-white/5 backdrop-blur-xl rounded-xl border border-white/10 hover:border-blue-500/30 transition-colors"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-start space-x-4 flex-1">
                            <div className="text-3xl">{category.emoji}</div>
                            <div className="flex-1">
                              <div className="flex items-center space-x-3 mb-2">
                                <h4 className="text-lg font-semibold text-white">{issue.title}</h4>
                                <span 
                                  className="px-3 py-1 rounded-full text-xs font-medium"
                                  style={{ 
                                    backgroundColor: statusColor.bg, 
                                    color: statusColor.text 
                                  }}
                                >
                                  {issue.status.replace('_', ' ')}
                                </span>
                                <span className="px-2 py-1 bg-gray-500/20 text-gray-300 rounded text-xs">
                                  {issue.priority} priority
                                </span>
                              </div>
                              <p className="text-gray-300 mb-3">{issue.description}</p>
                              <div className="flex items-center space-x-4 text-sm text-gray-400">
                                <span>{category.name}</span>
                                <span>•</span>
                                <span>{new Date(issue.created_at).toLocaleDateString()}</span>
                                {issue.assigned_to && (
                                  <>
                                    <span>•</span>
                                    <span>Assigned to: {issue.assigned_to}</span>
                                  </>
                                )}
                                {issue.vote_count !== undefined && (
                                  <>
                                    <span>•</span>
                                    <span>{issue.vote_count} votes</span>
                                  </>
                                )}
                              </div>
                              {issue.resolution_notes && (
                                <div className="mt-3 p-3 bg-green-500/10 rounded-lg border border-green-500/20">
                                  <p className="text-green-200 text-sm">{issue.resolution_notes}</p>
                                </div>
                              )}
                            </div>
                            {(issue.image_path || issue.image_url) && (
                              <motion.div 
                                className="w-20 h-20 rounded-lg overflow-hidden bg-gray-700 flex items-center justify-center cursor-pointer hover:ring-2 hover:ring-blue-500 transition-all"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => handleImageClick(issue.image_path || issue.image_url, issue.title)}
                                title="Click to view full image"
                              >
                                <img
                                  src={getImageUrl(issue.image_path || issue.image_url) || ''}
                                  alt="Issue preview"
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    const target = e.target as HTMLImageElement;
                                    target.style.display = 'none';
                                    const parent = target.parentElement;
                                    if (parent) {
                                      parent.innerHTML = '<div class="text-gray-400 text-xs text-center p-2"><svg class="w-6 h-6 mx-auto mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>Image</div>';
                                    }
                                  }}
                                  onLoad={(e) => {
                                    console.log('Image loaded successfully:', issue.image_path || issue.image_url);
                                  }}
                                />
                                {/* Image overlay icon */}
                                <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-20 flex items-center justify-center transition-all">
                                  <Camera className="w-5 h-5 text-white opacity-0 hover:opacity-100 transition-opacity" />
                                </div>
                              </motion.div>
                            )}
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => {
                                setSelectedIssue(issue);
                                setUpdateData({
                                  status: issue.status,
                                  assigned_to: issue.assigned_to || '',
                                  priority: issue.priority || 'medium',
                                  resolution_notes: issue.resolution_notes || '',
                                  resolution_image: null
                                });
                                setShowUpdateModal(true);
                              }}
                              className="p-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition-colors"
                            >
                              <Edit className="w-4 h-4" />
                            </motion.button>
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => {
                                const imagePath = issue.image_path || issue.image_url;
                                if (imagePath) {
                                  handleImageClick(imagePath, issue.title);
                                }
                              }}
                              className={`p-2 rounded-lg transition-colors ${
                                (issue.image_path || issue.image_url) 
                                  ? 'bg-green-500/20 text-green-400 hover:bg-green-500/30' 
                                  : 'bg-gray-500/20 text-gray-400 cursor-not-allowed'
                              }`}
                              disabled={!(issue.image_path || issue.image_url)}
                              title={(issue.image_path || issue.image_url) ? 'View image' : 'No image available'}
                            >
                              <Eye className="w-4 h-4" />
                            </motion.button>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* Analytics Tab */}
            {activeTab === 'analytics' && (
              <motion.div
                key="analytics"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8"
              >
                {/* Category Breakdown */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="p-6 bg-white/5 backdrop-blur-xl rounded-xl border border-white/10"
                  >
                    <h3 className="text-xl font-semibold text-white mb-6">Issues by Category</h3>
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={analytics.categoryStats}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                          <XAxis dataKey="name" stroke="#9CA3AF" />
                          <YAxis stroke="#9CA3AF" />
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                              border: '1px solid rgba(59, 130, 246, 0.2)',
                              borderRadius: '8px'
                            }}
                          />
                          <Bar dataKey="value" fill="#3b82f6" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </motion.div>

                  {/* Resolution Rate */}
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="p-6 bg-white/5 backdrop-blur-xl rounded-xl border border-white/10"
                  >
                    <h3 className="text-xl font-semibold text-white mb-6">Resolution Trends</h3>
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={analytics.monthlyTrends}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                          <XAxis dataKey="name" stroke="#9CA3AF" />
                          <YAxis stroke="#9CA3AF" />
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                              border: '1px solid rgba(59, 130, 246, 0.2)',
                              borderRadius: '8px'
                            }}
                          />
                          <Line 
                            type="monotone" 
                            dataKey="total" 
                            stroke="#3b82f6" 
                            strokeWidth={3}
                            dot={{ fill: '#3b82f6', strokeWidth: 2, r: 6 }}
                          />
                          <Line 
                            type="monotone" 
                            dataKey="resolved" 
                            stroke="#10b981" 
                            strokeWidth={3}
                            dot={{ fill: '#10b981', strokeWidth: 2, r: 6 }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </motion.div>
                </div>

                {/* Performance Metrics */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="grid grid-cols-1 md:grid-cols-3 gap-6"
                >
                  <div className="p-6 bg-white/5 backdrop-blur-xl rounded-xl border border-white/10">
                    <div className="flex items-center space-x-3 mb-4">
                      <div className="p-2 bg-green-500/20 rounded-lg">
                        <CheckCircle className="w-6 h-6 text-green-400" />
                      </div>
                      <h4 className="text-lg font-semibold text-white">Resolution Rate</h4>
                    </div>
                    <div className="text-3xl font-bold text-green-400 mb-2">
                      {analytics.totalIssues > 0 ? Math.round((analytics.resolvedIssues / analytics.totalIssues) * 100) : 0}%
                    </div>
                    <p className="text-gray-400 text-sm">of issues resolved</p>
                  </div>

                  <div className="p-6 bg-white/5 backdrop-blur-xl rounded-xl border border-white/10">
                    <div className="flex items-center space-x-3 mb-4">
                      <div className="p-2 bg-orange-500/20 rounded-lg">
                        <Clock className="w-6 h-6 text-orange-400" />
                      </div>
                      <h4 className="text-lg font-semibold text-white">Pending Issues</h4>
                    </div>
                    <div className="text-3xl font-bold text-orange-400 mb-2">{analytics.pendingIssues}</div>
                    <p className="text-gray-400 text-sm">awaiting action</p>
                  </div>

                  <div className="p-6 bg-white/5 backdrop-blur-xl rounded-xl border border-white/10">
                    <div className="flex items-center space-x-3 mb-4">
                      <div className="p-2 bg-blue-500/20 rounded-lg">
                        <Activity className="w-6 h-6 text-blue-400" />
                      </div>
                      <h4 className="text-lg font-semibold text-white">In Progress</h4>
                    </div>
                    <div className="text-3xl font-bold text-blue-400 mb-2">{analytics.inProgressIssues}</div>
                    <p className="text-gray-400 text-sm">being worked on</p>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Update Issue Modal */}
        <AnimatePresence>
          {showUpdateModal && selectedIssue && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => setShowUpdateModal(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-slate-800/90 backdrop-blur-xl rounded-xl border border-white/10 p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
              >
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-semibold text-white">Update Issue</h3>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setShowUpdateModal(false)}
                    className="text-gray-400 hover:text-white"
                  >
                    ✕
                  </motion.button>
                </div>

                {/* Issue Details */}
                <div className="mb-6 p-4 bg-white/5 rounded-lg">
                  <h4 className="text-white font-medium mb-2">{selectedIssue.title}</h4>
                  <p className="text-gray-300 text-sm mb-3">{selectedIssue.description}</p>
                  {(selectedIssue.image_path || selectedIssue.image_url) && (
                    <div className="relative">
                      <img 
                        src={getImageUrl(selectedIssue.image_path || selectedIssue.image_url) || ''} 
                        alt="Issue image"
                        className="w-full h-48 object-cover rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
                        onClick={() => handleImageClick(selectedIssue.image_path || selectedIssue.image_url, selectedIssue.title)}
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          const parent = target.parentElement;
                          if (parent) {
                            parent.innerHTML = '<div class="w-full h-48 bg-gray-600 rounded-lg flex items-center justify-center"><div class="text-gray-400 text-center"><svg class="w-12 h-12 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg><p>Image unavailable</p></div></div>';
                          }
                        }}
                      />
                    </div>
                  )}
                </div>

                {/* Update Form */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Status</label>
                    <select
                      value={updateData.status}
                      onChange={(e) => setUpdateData(prev => ({ ...prev, status: e.target.value as any }))}
                      className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="pending">Pending</option>
                      <option value="in_progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Priority</label>
                    <select
                      value={updateData.priority}
                      onChange={(e) => setUpdateData(prev => ({ ...prev, priority: e.target.value as any }))}
                      className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Assigned To</label>
                    <input
                      type="text"
                      value={updateData.assigned_to}
                      onChange={(e) => setUpdateData(prev => ({ ...prev, assigned_to: e.target.value }))}
                      className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter assignee name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Resolution Notes</label>
                    <textarea
                      value={updateData.resolution_notes}
                      onChange={(e) => setUpdateData(prev => ({ ...prev, resolution_notes: e.target.value }))}
                      rows={4}
                      className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                      placeholder="Add resolution notes..."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Resolution Image</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setUpdateData(prev => ({ 
                        ...prev, 
                        resolution_image: e.target.files?.[0] || null 
                      }))}
                      className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-end space-x-4 mt-6">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowUpdateModal(false)}
                    className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                  >
                    Cancel
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleUpdateIssue}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Update Issue
                  </motion.button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Image Modal */}
        <ImageModal
          isOpen={showImageModal}
          onClose={closeImageModal}
          imageUrl={selectedImageUrl}
          imageAlt="Issue Image"
          issueTitle={selectedImageTitle}
        />
      </div>
    </ProtectedRoute>
  );
};

export default AuthorityDashboard;
