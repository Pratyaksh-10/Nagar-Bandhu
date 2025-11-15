'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, X, Mail, Lock, User, Phone, Moon, Sun, UserCheck, Sparkles } from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import toast from 'react-hot-toast';

interface AuthFormProps {
  mode: 'login' | 'register';
  onSuccess: () => void;
  onClose: () => void;
  onSwitchMode: (mode: 'login' | 'register') => void;
}

export function AuthForm({ mode, onSuccess, onClose, onSwitchMode }: AuthFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const { login, register } = useAuth();

  const {
    register: registerField,
    handleSubmit,
    formState: { errors },
    watch,
    reset
  } = useForm();

  const password = watch('password');

  const onSubmit = async (data: any) => {
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(data.email, data.password);
        toast.success('Welcome back!');
      } else {
        if (data.password !== data.confirmPassword) {
          toast.error('Passwords do not match');
          return;
        }
        
        const { confirmPassword, firstName, lastName, ...registerData } = data;
        const full_name = `${firstName} ${lastName}`.trim();
        await register({ ...registerData, full_name });
        toast.success('Account created successfully!');
      }
      onSuccess();
    } catch (error: any) {
      toast.error(error.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    reset();
    onSwitchMode(mode === 'login' ? 'register' : 'login');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Animated background with glassmorphism */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0"
        style={{
          background: darkMode 
            ? 'radial-gradient(circle at 20% 50%, rgba(59, 130, 246, 0.3) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(147, 51, 234, 0.3) 0%, transparent 50%), radial-gradient(circle at 40% 80%, rgba(16, 185, 129, 0.3) 0%, transparent 50%)'
            : 'radial-gradient(circle at 20% 50%, rgba(59, 130, 246, 0.4) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(147, 51, 234, 0.4) 0%, transparent 50%), radial-gradient(circle at 40% 80%, rgba(16, 185, 129, 0.4) 0%, transparent 50%)'
        }}
        onClick={onClose}
      >
        <div className={`absolute inset-0 ${darkMode ? 'bg-gray-900/60' : 'bg-white/30'} backdrop-blur-sm`} />
      </motion.div>

      {/* Glassmorphism Card */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        transition={{ type: 'spring', duration: 0.5 }}
        className={`relative w-full max-w-md ${
          darkMode 
            ? 'bg-gray-900/40 border-gray-700/50' 
            : 'bg-white/25 border-white/20'
        } backdrop-blur-xl rounded-3xl border shadow-2xl`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Floating orbs for extra glassmorphism effect */}
        <div className="absolute -top-4 -right-4 w-24 h-24 bg-gradient-to-br from-blue-400/30 to-purple-500/30 rounded-full blur-xl" />
        <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-gradient-to-br from-green-400/20 to-blue-500/20 rounded-full blur-xl" />
        
        {/* Control buttons */}
        <div className="absolute top-4 right-4 flex items-center space-x-2">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setDarkMode(!darkMode)}
            className={`p-2 rounded-full backdrop-blur-sm border transition-all ${
              darkMode 
                ? 'bg-gray-800/50 border-gray-600/50 text-yellow-400 hover:bg-gray-700/50' 
                : 'bg-white/20 border-white/30 text-gray-700 hover:bg-white/30'
            }`}
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </motion.button>
          
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={onClose}
            className={`p-2 rounded-full backdrop-blur-sm border transition-all ${
              darkMode 
                ? 'bg-gray-800/50 border-gray-600/50 text-gray-400 hover:bg-gray-700/50' 
                : 'bg-white/20 border-white/30 text-gray-600 hover:bg-white/30'
            }`}
          >
            <X className="w-4 h-4" />
          </motion.button>
        </div>

        <div className="relative z-10 p-8 pt-12">
          {/* Header with glassmorphism icon */}
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', duration: 0.8, delay: 0.2 }}
              className="relative w-20 h-20 mx-auto mb-6"
            >
              <div className={`absolute inset-0 rounded-2xl backdrop-blur-md border ${
                darkMode 
                  ? 'bg-gray-800/30 border-gray-600/30' 
                  : 'bg-white/30 border-white/40'
              }`} />
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-purple-600/20 rounded-2xl" />
              <div className="relative flex items-center justify-center w-full h-full">
                <Sparkles className={`w-8 h-8 ${darkMode ? 'text-blue-400' : 'text-blue-600'}`} />
              </div>
            </motion.div>
            
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className={`text-3xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-gray-800'}`}
            >
              {mode === 'login' ? 'Welcome Back' : 'Join CiviReport'}
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className={`${darkMode ? 'text-gray-300' : 'text-gray-600'}`}
            >
              {mode === 'login' 
                ? 'Sign in to continue your civic journey'
                : 'Create your account and make a difference'
              }
            </motion.p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* First and Last Name Row */}
            {mode === 'register' && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 }}
                className="grid grid-cols-2 gap-4"
              >
                <div className="relative">
                  <div className={`absolute inset-0 rounded-2xl backdrop-blur-sm border ${
                    darkMode 
                      ? 'bg-gray-800/20 border-gray-600/30' 
                      : 'bg-white/20 border-white/30'
                  }`} />
                  <User className={`absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 ${
                    darkMode ? 'text-gray-400' : 'text-gray-500'
                  }`} />
                  <input
                    {...registerField('firstName', { 
                      required: 'First name is required',
                      minLength: { value: 2, message: 'At least 2 characters' }
                    })}
                    type="text"
                    placeholder="First Name"
                    className={`relative w-full px-4 py-4 pl-12 backdrop-blur-sm rounded-2xl border transition-all duration-200 focus:outline-none focus:ring-0 ${
                      darkMode 
                        ? 'bg-gray-800/30 border-gray-600/30 text-white placeholder-gray-400 focus:border-blue-400/50 focus:bg-gray-800/40' 
                        : 'bg-white/30 border-white/40 text-gray-800 placeholder-gray-500 focus:border-blue-500/50 focus:bg-white/40'
                    }`}
                  />
                </div>
                
                <div className="relative">
                  <div className={`absolute inset-0 rounded-2xl backdrop-blur-sm border ${
                    darkMode 
                      ? 'bg-gray-800/20 border-gray-600/30' 
                      : 'bg-white/20 border-white/30'
                  }`} />
                  <User className={`absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 ${
                    darkMode ? 'text-gray-400' : 'text-gray-500'
                  }`} />
                  <input
                    {...registerField('lastName', { 
                      required: 'Last name is required',
                      minLength: { value: 2, message: 'At least 2 characters' }
                    })}
                    type="text"
                    placeholder="Last Name"
                    className={`relative w-full px-4 py-4 pl-12 backdrop-blur-sm rounded-2xl border transition-all duration-200 focus:outline-none focus:ring-0 ${
                      darkMode 
                        ? 'bg-gray-800/30 border-gray-600/30 text-white placeholder-gray-400 focus:border-blue-400/50 focus:bg-gray-800/40' 
                        : 'bg-white/30 border-white/40 text-gray-800 placeholder-gray-500 focus:border-blue-500/50 focus:bg-white/40'
                    }`}
                  />
                </div>
              </motion.div>
            )}

            {/* Email Field */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: mode === 'register' ? 0.6 : 0.5 }}
              className="relative"
            >
              <div className={`absolute inset-0 rounded-2xl backdrop-blur-sm border ${
                darkMode 
                  ? 'bg-gray-800/20 border-gray-600/30' 
                  : 'bg-white/20 border-white/30'
              }`} />
              <Mail className={`absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 ${
                darkMode ? 'text-gray-400' : 'text-gray-500'
              }`} />
              <input
                {...registerField('email', { 
                  required: 'Email is required',
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'Invalid email address'
                  }
                })}
                type="email"
                placeholder="Email Address"
                className={`relative w-full px-4 py-4 pl-12 backdrop-blur-sm rounded-2xl border transition-all duration-200 focus:outline-none focus:ring-0 ${
                  darkMode 
                    ? 'bg-gray-800/30 border-gray-600/30 text-white placeholder-gray-400 focus:border-blue-400/50 focus:bg-gray-800/40' 
                    : 'bg-white/30 border-white/40 text-gray-800 placeholder-gray-500 focus:border-blue-500/50 focus:bg-white/40'
                }`}
              />
              {errors.email && (
                <motion.p 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-red-400 text-sm mt-2 ml-1"
                >
                  {errors.email.message as string}
                </motion.p>
              )}
            </motion.div>

            {/* Phone Field (Register only) */}
            {mode === 'register' && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7 }}
                className="relative"
              >
                <div className={`absolute inset-0 rounded-2xl backdrop-blur-sm border ${
                  darkMode 
                    ? 'bg-gray-800/20 border-gray-600/30' 
                    : 'bg-white/20 border-white/30'
                }`} />
                <Phone className={`absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 ${
                  darkMode ? 'text-gray-400' : 'text-gray-500'
                }`} />
                <input
                  {...registerField('phone')}
                  type="tel"
                  placeholder="Phone Number (Optional)"
                  className={`relative w-full px-4 py-4 pl-12 backdrop-blur-sm rounded-2xl border transition-all duration-200 focus:outline-none focus:ring-0 ${
                    darkMode 
                      ? 'bg-gray-800/30 border-gray-600/30 text-white placeholder-gray-400 focus:border-blue-400/50 focus:bg-gray-800/40' 
                      : 'bg-white/30 border-white/40 text-gray-800 placeholder-gray-500 focus:border-blue-500/50 focus:bg-white/40'
                  }`}
                />
              </motion.div>
            )}

            {/* Password Field */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: mode === 'register' ? 0.8 : 0.6 }}
              className="relative"
            >
              <div className={`absolute inset-0 rounded-2xl backdrop-blur-sm border ${
                darkMode 
                  ? 'bg-gray-800/20 border-gray-600/30' 
                  : 'bg-white/20 border-white/30'
              }`} />
              <Lock className={`absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 ${
                darkMode ? 'text-gray-400' : 'text-gray-500'
              }`} />
              <input
                {...registerField('password', { 
                  required: 'Password is required',
                  minLength: { value: 6, message: 'Password must be at least 6 characters' }
                })}
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                className={`relative w-full px-4 py-4 pl-12 pr-12 backdrop-blur-sm rounded-2xl border transition-all duration-200 focus:outline-none focus:ring-0 ${
                  darkMode 
                    ? 'bg-gray-800/30 border-gray-600/30 text-white placeholder-gray-400 focus:border-blue-400/50 focus:bg-gray-800/40' 
                    : 'bg-white/30 border-white/40 text-gray-800 placeholder-gray-500 focus:border-blue-500/50 focus:bg-white/40'
                }`}
              />
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className={`absolute right-4 top-1/2 transform -translate-y-1/2 ${
                  darkMode ? 'text-gray-400 hover:text-gray-300' : 'text-gray-500 hover:text-gray-600'
                }`}
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </motion.button>
              {errors.password && (
                <motion.p 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-red-400 text-sm mt-2 ml-1"
                >
                  {errors.password.message as string}
                </motion.p>
              )}
            </motion.div>

            {/* Confirm Password & Role (Register only) */}
            {mode === 'register' && (
              <>
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.9 }}
                  className="relative"
                >
                  <div className={`absolute inset-0 rounded-2xl backdrop-blur-sm border ${
                    darkMode 
                      ? 'bg-gray-800/20 border-gray-600/30' 
                      : 'bg-white/20 border-white/30'
                  }`} />
                  <Lock className={`absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 ${
                    darkMode ? 'text-gray-400' : 'text-gray-500'
                  }`} />
                  <input
                    {...registerField('confirmPassword', { 
                      required: 'Please confirm your password',
                      validate: value => value === password || 'Passwords do not match'
                    })}
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="Confirm Password"
                    className={`relative w-full px-4 py-4 pl-12 pr-12 backdrop-blur-sm rounded-2xl border transition-all duration-200 focus:outline-none focus:ring-0 ${
                      darkMode 
                        ? 'bg-gray-800/30 border-gray-600/30 text-white placeholder-gray-400 focus:border-blue-400/50 focus:bg-gray-800/40' 
                        : 'bg-white/30 border-white/40 text-gray-800 placeholder-gray-500 focus:border-blue-500/50 focus:bg-white/40'
                    }`}
                  />
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className={`absolute right-4 top-1/2 transform -translate-y-1/2 ${
                      darkMode ? 'text-gray-400 hover:text-gray-300' : 'text-gray-500 hover:text-gray-600'
                    }`}
                  >
                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </motion.button>
                  {errors.confirmPassword && (
                    <motion.p 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-red-400 text-sm mt-2 ml-1"
                    >
                      {errors.confirmPassword.message as string}
                    </motion.p>
                  )}
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 1.0 }}
                  className="relative"
                >
                  <div className={`absolute inset-0 rounded-2xl backdrop-blur-sm border ${
                    darkMode 
                      ? 'bg-gray-800/20 border-gray-600/30' 
                      : 'bg-white/20 border-white/30'
                  }`} />
                  <UserCheck className={`absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 ${
                    darkMode ? 'text-gray-400' : 'text-gray-500'
                  }`} />
                  <select
                    {...registerField('role', { required: 'Please select your role' })}
                    className={`relative w-full px-4 py-4 pl-12 backdrop-blur-sm rounded-2xl border transition-all duration-200 focus:outline-none focus:ring-0 appearance-none ${
                      darkMode 
                        ? 'bg-gray-800/30 border-gray-600/30 text-white focus:border-blue-400/50 focus:bg-gray-800/40' 
                        : 'bg-white/30 border-white/40 text-gray-800 focus:border-blue-500/50 focus:bg-white/40'
                    }`}
                    defaultValue=""
                  >
                    <option value="" disabled>Select Your Role</option>
                    <option value="citizen">Citizen - Report Issues</option>
                    <option value="authority">Authority - Manage Issues</option>
                  </select>
                  {errors.role && (
                    <motion.p 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-red-400 text-sm mt-2 ml-1"
                    >
                      {errors.role.message as string}
                    </motion.p>
                  )}
                </motion.div>
              </>
            )}

            {/* Submit Button */}
            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: mode === 'register' ? 1.1 : 0.7 }}
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={loading}
              className={`relative w-full py-4 px-6 rounded-2xl font-semibold text-white transition-all duration-300 overflow-hidden ${
                loading ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'
              }`}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500 via-purple-500 to-indigo-500 opacity-90" />
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 opacity-0 hover:opacity-100 transition-opacity duration-300" />
              <div className="relative flex items-center justify-center">
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                    {mode === 'login' ? 'Signing In...' : 'Creating Account...'}
                  </>
                ) : (
                  mode === 'login' ? 'Sign In' : 'Create Account'
                )}
              </div>
            </motion.button>
          </form>

          {/* Switch Mode */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: mode === 'register' ? 1.2 : 0.8 }}
            className="mt-8 text-center"
          >
            <p className={`${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
              {mode === 'login' ? "Don't have an account? " : "Already have an account? "}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={switchMode}
                className={`font-semibold transition-colors ${
                  darkMode ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'
                }`}
              >
                {mode === 'login' ? 'Sign up' : 'Sign in'}
              </motion.button>
            </p>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
