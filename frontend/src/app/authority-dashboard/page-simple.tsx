'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import ProtectedRoute from '@/components/ProtectedRoute';

const AuthorityDashboard = () => {
  const { user, logout } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    console.log('Authority Dashboard mounted');
    console.log('User:', user);
    
    // Simulate loading
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading Authority Dashboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-red-400 text-xl">Error: {error}</div>
      </div>
    );
  }

  return (
    <ProtectedRoute allowedRoles={['authority', 'admin']}>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6">
            <h1 className="text-3xl font-bold text-white mb-4">Authority Dashboard</h1>
            <p className="text-white/80 mb-6">Welcome, {user?.full_name || 'Authority User'}!</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="bg-blue-500/20 backdrop-blur-xl rounded-xl p-6">
                <h3 className="text-white font-semibold mb-2">Test Card 1</h3>
                <p className="text-white/70">This is a test to see if the dashboard renders properly.</p>
              </div>
              
              <div className="bg-green-500/20 backdrop-blur-xl rounded-xl p-6">
                <h3 className="text-white font-semibold mb-2">Test Card 2</h3>
                <p className="text-white/70">If you can see this, the dashboard is working.</p>
              </div>
              
              <div className="bg-purple-500/20 backdrop-blur-xl rounded-xl p-6">
                <h3 className="text-white font-semibold mb-2">Test Card 3</h3>
                <p className="text-white/70">User role: {user?.role}</p>
              </div>
            </div>

            <div className="mt-8">
              <button
                onClick={() => {
                  console.log('Logout clicked');
                  logout();
                }}
                className="bg-red-500 hover:bg-red-600 text-white px-6 py-2 rounded-lg transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
};

export default AuthorityDashboard;
