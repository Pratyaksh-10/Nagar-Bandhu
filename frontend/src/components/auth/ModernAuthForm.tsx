'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, X, Mail, Lock, User, Phone, Moon, Sun, UserCheck } from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import toast from 'react-hot-toast';

interface AuthFormProps {
  mode: 'login' | 'register';
  onSuccess: () => void;
  onClose: () => void;
  onSwitchMode: (mode: 'login' | 'register') => void;
}

interface LoginFormData {
  email: string;
  password: string;
}

interface RegisterFormData {
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: 'citizen' | 'authority';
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
        
        // Combine first and last name into full_name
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

  const inputClasses = `w-full px-4 py-3 pl-12 rounded-xl border-2 transition-all duration-200 focus:outline-none focus:ring-0 ${
    darkMode 
      ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-400 focus:border-blue-500 focus:bg-gray-750' 
      : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-500 focus:border-blue-500 focus:bg-white hover:border-gray-300'
  }`;

  const iconClasses = `absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 ${
    darkMode ? 'text-gray-400' : 'text-gray-400'
  }`;

  return (
    <div className={`relative transition-all duration-300 ${darkMode ? 'bg-gray-900 text-white' : 'bg-white text-gray-900'} rounded-2xl shadow-2xl overflow-hidden max-w-md mx-auto`}>
      {/* Dark Mode Toggle */}
      <button
        onClick={() => setDarkMode(!darkMode)}
        className={`absolute top-4 right-12 p-2 rounded-full transition-colors ${
          darkMode ? 'bg-gray-800 hover:bg-gray-700 text-yellow-400' : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
        }`}
      >
        {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
      </button>

      <button
        onClick={onClose}
        className={`absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
          darkMode ? 'bg-gray-800 hover:bg-gray-700 text-gray-400' : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
        }`}
      >
        <X className="w-4 h-4" />
      </button>

      {/* Background Gradient */}
      <div className={`absolute inset-0 opacity-5 ${darkMode ? 'bg-gradient-to-br from-blue-500 to-purple-600' : 'bg-gradient-to-br from-blue-600 to-indigo-600'}`} />
      
      <div className="relative z-10 p-8">
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', duration: 0.5 }}
            className={`w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center ${
              darkMode ? 'bg-gradient-to-br from-blue-500 to-purple-600' : 'bg-gradient-to-br from-blue-600 to-indigo-600'
            }`}
          >
            <User className="w-8 h-8 text-white" />
          </motion.div>
          <h2 className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'} mb-2`}>
            {mode === 'login' ? 'Welcome Back' : 'Create Account'}
          </h2>
          <p className={`${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
            {mode === 'login' 
              ? 'Sign in to your account to continue'
              : 'Join thousands making a difference in their communities'
            }
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {mode === 'register' && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="relative">
                  <User className={iconClasses} />
                  <input
                    {...registerField('firstName', { 
                      required: 'First name is required',
                      minLength: { value: 2, message: 'First name must be at least 2 characters' }
                    })}
                    type="text"
                    placeholder="First Name"
                    className={inputClasses}
                  />
                </div>
                {errors.firstName && (
                  <motion.p 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-red-500 text-sm mt-1"
                  >
                    {errors.firstName.message as string}
                  </motion.p>
                )}
              </div>
              
              <div>
                <div className="relative">
                  <User className={iconClasses} />
                  <input
                    {...registerField('lastName', { 
                      required: 'Last name is required',
                      minLength: { value: 2, message: 'Last name must be at least 2 characters' }
                    })}
                    type="text"
                    placeholder="Last Name"
                    className={inputClasses}
                  />
                </div>
                {errors.lastName && (
                  <motion.p 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-red-500 text-sm mt-1"
                  >
                    {errors.lastName.message as string}
                  </motion.p>
                )}
              </div>
            </div>
          )}

          <div>
            <div className="relative">
              <Mail className={iconClasses} />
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
                className={inputClasses}
              />
            </div>
            {errors.email && (
              <motion.p 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-red-500 text-sm mt-1"
              >
                {errors.email.message as string}
              </motion.p>
            )}
          </div>

          {mode === 'register' && (
            <div>
              <div className="relative">
                <Phone className={iconClasses} />
                <input
                  {...registerField('phone')}
                  type="tel"
                  placeholder="Phone Number (Optional)"
                  className={inputClasses}
                />
              </div>
            </div>
          )}

          <div>
            <div className="relative">
              <Lock className={iconClasses} />
              <input
                {...registerField('password', { 
                  required: 'Password is required',
                  minLength: { value: 6, message: 'Password must be at least 6 characters' }
                })}
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                className={inputClasses}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className={`absolute right-4 top-1/2 transform -translate-y-1/2 ${darkMode ? 'text-gray-400 hover:text-gray-300' : 'text-gray-400 hover:text-gray-600'}`}
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            {errors.password && (
              <motion.p 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-red-500 text-sm mt-1"
              >
                {errors.password.message as string}
              </motion.p>
            )}
          </div>

          {mode === 'register' && (
            <>
              <div>
                <div className="relative">
                  <Lock className={iconClasses} />
                  <input
                    {...registerField('confirmPassword', { 
                      required: 'Please confirm your password',
                      validate: value => value === password || 'Passwords do not match'
                    })}
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="Confirm Password"
                    className={inputClasses}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className={`absolute right-4 top-1/2 transform -translate-y-1/2 ${darkMode ? 'text-gray-400 hover:text-gray-300' : 'text-gray-400 hover:text-gray-600'}`}
                  >
                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <motion.p 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-red-500 text-sm mt-1"
                  >
                    {errors.confirmPassword.message as string}
                  </motion.p>
                )}
              </div>

              <div>
                <div className="relative">
                  <UserCheck className={iconClasses} />
                  <select
                    {...registerField('role', { required: 'Please select your role' })}
                    className={inputClasses}
                    defaultValue=""
                  >
                    <option value="" disabled>Select Your Role</option>
                    <option value="citizen">Citizen - Report Issues</option>
                    <option value="authority">Authority - Manage Issues</option>
                  </select>
                </div>
                {errors.role && (
                  <motion.p 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-red-500 text-sm mt-1"
                  >
                    {errors.role.message as string}
                  </motion.p>
                )}
              </div>
            </>
          )}

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={loading}
            className={`w-full py-3 px-6 rounded-xl font-semibold text-white transition-all duration-200 ${
              darkMode
                ? 'bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:opacity-50'
                : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50'
            } disabled:cursor-not-allowed shadow-lg hover:shadow-xl`}
          >
            {loading ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                {mode === 'login' ? 'Signing In...' : 'Creating Account...'}
              </div>
            ) : (
              mode === 'login' ? 'Sign In' : 'Create Account'
            )}
          </motion.button>
        </form>

        <div className="mt-6 text-center">
          <p className={`${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
            {mode === 'login' ? "Don't have an account? " : "Already have an account? "}
            <button
              onClick={switchMode}
              className={`font-medium transition-colors ${
                darkMode ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'
              }`}
            >
              {mode === 'login' ? 'Sign up' : 'Sign in'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
