'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, Mail, Lock, User, Phone, Chrome, Facebook, ArrowRight, Shield, Users, Zap, Smartphone, Monitor } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'react-hot-toast';

interface FormData {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
}

export default function ModernAuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { login, register: registerUser } = useAuth();
  const { register, handleSubmit, formState: { errors }, reset } = useForm<FormData>();

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    try {
      if (isLogin) {
        await login(data.email, data.password);
        toast.success('Login successful!');
      } else {
        if (!data.firstName || !data.lastName) {
          toast.error('First name and last name are required');
          return;
        }
        await registerUser({
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          password: data.password,
          phone: data.phone,
        });
        toast.success('Registration successful!');
      }
    } catch (error: any) {
      toast.error(error.message || 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMode = useCallback(() => {
    setIsLogin(!isLogin);
    reset();
    setShowPassword(false);
  }, [isLogin, reset]);

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900">
      {/* Animated Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 via-purple-600/20 to-teal-600/20" />
      <div className="absolute inset-0 bg-[url('/api/placeholder/1920/1080')] bg-cover bg-center opacity-10" />
      
      {/* Floating Elements */}
      <div className="absolute top-20 left-20 w-72 h-72 bg-gradient-to-r from-blue-500/30 to-purple-500/30 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-20 right-20 w-96 h-96 bg-gradient-to-r from-teal-500/30 to-cyan-500/30 rounded-full blur-3xl animate-pulse delay-1000" />
      
      {/* Header */}
      <div className="absolute top-6 left-6 flex items-center space-x-2">
        <div className="w-8 h-8 bg-gradient-to-r from-teal-400 to-blue-500 rounded-lg flex items-center justify-center">
          <Shield className="w-5 h-5 text-white" />
        </div>
        <span className="text-white font-semibold text-lg">NagarBandhu</span>
      </div>

      {/* Stats */}
      <div className="absolute top-6 right-6 flex space-x-6 text-white/70">
        <div className="flex items-center space-x-1">
          <Users className="w-4 h-4" />
          <span className="text-sm">10K+ Users</span>
        </div>
        <div className="flex items-center space-x-1">
          <Shield className="w-4 h-4" />
          <span className="text-sm">Secure Access</span>
        </div>
      </div>

      {/* Main Container */}
      <div className="min-h-screen flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md"
        >
          {/* Glassmorphism Card */}
          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl shadow-2xl p-8 relative overflow-hidden">
            {/* Card Glow Effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-teal-500/10 rounded-3xl blur-xl" />
            
            {/* Content */}
            <div className="relative z-10">
              {/* Tab Switcher */}
              <div className="flex bg-white/10 rounded-2xl p-1 mb-8">
                <button
                  onClick={() => setIsLogin(true)}
                  className={`flex-1 py-3 px-4 rounded-xl transition-all duration-300 text-sm font-medium ${
                    isLogin
                      ? 'bg-gradient-to-r from-teal-400 to-blue-500 text-white shadow-lg'
                      : 'text-white/70 hover:text-white'
                  }`}
                >
                  Sign In
                </button>
                <button
                  onClick={() => setIsLogin(false)}
                  className={`flex-1 py-3 px-4 rounded-xl transition-all duration-300 text-sm font-medium ${
                    !isLogin
                      ? 'bg-gradient-to-r from-teal-400 to-blue-500 text-white shadow-lg'
                      : 'text-white/70 hover:text-white'
                  }`}
                >
                  Sign Up
                </button>
              </div>

              <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">
                  {isLogin ? 'Welcome Back' : `Join NagarBandhu`}
                </h1>
                <p className="text-white/60">
                  {isLogin
                    ? 'Sign in to access your dashboard'
                    : 'Register to start reporting civic issues'
                  }
                </p>
                <div className="mt-2 inline-flex items-center space-x-2 px-3 py-1 bg-white/10 rounded-full text-xs text-white/60">
                  <Shield className="w-3 h-3" />
                  <span>
                    {isLogin ? 'Secure Login' : 'Citizens: Register freely • Authorities: Use predefined accounts'}
                  </span>
                </div>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <AnimatePresence mode="wait">
                  {!isLogin && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="space-y-4"
                    >
                      <div className="grid grid-cols-2 gap-3">
                        {/* First Name */}
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/50 w-5 h-5" />
                          <input
                            {...register('firstName', { required: !isLogin })}
                            type="text"
                            placeholder="First Name"
                            className="w-full bg-white/10 border border-white/20 rounded-xl px-10 py-4 text-white placeholder-white/50 focus:outline-none focus:border-teal-400 focus:bg-white/20 transition-all duration-300"
                          />
                        </div>
                        
                        {/* Last Name */}
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/50 w-5 h-5" />
                          <input
                            {...register('lastName', { required: !isLogin })}
                            type="text"
                            placeholder="Last Name"
                            className="w-full bg-white/10 border border-white/20 rounded-xl px-10 py-4 text-white placeholder-white/50 focus:outline-none focus:border-teal-400 focus:bg-white/20 transition-all duration-300"
                          />
                        </div>
                      </div>

                      {/* Phone */}
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/50 w-5 h-5" />
                        <input
                          {...register('phone')}
                          type="tel"
                          placeholder="Phone (optional)"
                          className="w-full bg-white/10 border border-white/20 rounded-xl px-10 py-4 text-white placeholder-white/50 focus:outline-none focus:border-teal-400 focus:bg-white/20 transition-all duration-300"
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Email */}
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/50 w-5 h-5" />
                  <input
                    {...register('email', { required: true, pattern: /^\S+@\S+$/i })}
                    type="email"
                    placeholder="Email Address"
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-10 py-4 text-white placeholder-white/50 focus:outline-none focus:border-teal-400 focus:bg-white/20 transition-all duration-300"
                  />
                  {errors.email && (
                    <p className="text-red-400 text-sm mt-1">Valid email is required</p>
                  )}
                </div>

                {/* Password */}
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/50 w-5 h-5" />
                  <input
                    {...register('password', { required: true, minLength: 6 })}
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Password"
                    className="w-full bg-white/10 border border-white/20 rounded-xl px-10 py-4 pr-12 text-white placeholder-white/50 focus:outline-none focus:border-teal-400 focus:bg-white/20 transition-all duration-300"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white/50 hover:text-white transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                  {errors.password && (
                    <p className="text-red-400 text-sm mt-1">Password must be at least 6 characters</p>
                  )}
                </div>

                {/* Submit Button */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-gradient-to-r from-teal-400 to-blue-500 hover:from-teal-500 hover:to-blue-600 text-white font-semibold py-4 px-6 rounded-xl shadow-lg transition-all duration-300 flex items-center justify-center space-x-2 disabled:opacity-70"
                >
                  {isLoading ? (
                    <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>{isLogin ? 'Sign In' : 'Create Account'}</span>
                      <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </motion.button>

                {/* Divider */}
                <div className="flex items-center my-6">
                  <div className="flex-1 border-t border-white/20"></div>
                  <span className="px-4 text-white/50 text-sm">or</span>
                  <div className="flex-1 border-t border-white/20"></div>
                </div>

                {/* Social Login */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    className="bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white hover:bg-white/20 transition-all duration-300 flex items-center justify-center space-x-2"
                  >
                    <Chrome className="w-5 h-5" />
                    <span className="text-sm">Google</span>
                  </button>
                  <button
                    type="button"
                    className="bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white hover:bg-white/20 transition-all duration-300 flex items-center justify-center space-x-2"
                  >
                    <Facebook className="w-5 h-5" />
                    <span className="text-sm">Facebook</span>
                  </button>
                </div>
              </form>

              {/* Toggle Link */}
              <div className="text-center mt-6">
                <p className="text-white/60 text-sm">
                  {isLogin ? "Don't have an account? " : "Already have an account? "}
                  <button
                    onClick={toggleMode}
                    className="text-teal-400 hover:text-teal-300 font-medium transition-colors"
                  >
                    {isLogin ? 'Sign up' : 'Sign in'}
                  </button>
                </p>
              </div>

              {/* Authority Info */}
              {isLogin && (
                <div className="mt-6 p-4 bg-white/5 border border-white/10 rounded-xl">
                  <h3 className="text-white/80 text-sm font-medium mb-2">Authority Access</h3>
                  <p className="text-white/60 text-xs">
                    Municipal authorities can log in using predefined accounts. Contact your system administrator for credentials.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="text-center mt-6 text-white/40 text-sm">
            <p>Secure • Transparent • Community-Driven</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
