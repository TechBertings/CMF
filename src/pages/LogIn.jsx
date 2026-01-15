import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { Eye, EyeOff, LogIn, Lock, User, Shield } from 'lucide-react';

export default function Login({ setIsAuthenticated, setCurrentUser }) {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({username: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Check if user is already logged in on component mount
  useEffect(() => {
    const savedUser = localStorage.getItem('cmf_user');
    if (savedUser) {
      try {
        const user = JSON.parse(savedUser);
        setCurrentUser(user);
        setIsAuthenticated(true);
      } catch (err) {
        console.error('Error parsing saved user:', err);
        localStorage.removeItem('cmf_user');
      }
    }
  }, [setIsAuthenticated, setCurrentUser]);

 const handleSubmit = async () => {
  setError('');

  if (!formData.username.trim() || !formData.password.trim()) {
    setError('Please enter both username and password');
    return;
  }
  
  setIsLoading(true);
  try {
    console.log('Attempting login for:', formData.username);
    
    // ✅ LOWERCASE yung username for comparison
    const usernameToCheck = formData.username.trim().toLowerCase();
    
    // Step 1: Get user data
    const { data: userData, error: userError } = await supabase
      .from('UserAccount')
      .select('id, username, password, role_id')
      .ilike('username', usernameToCheck)  // ✅ CHANGE: eq to ilike (case-insensitive)
      .eq('password', formData.password)
      .single();

    console.log('User query result:', { userData, userError });

    if (userError || !userData) {
      setError('Invalid username or password');
      setIsLoading(false);
      return;
    }
    
    // Step 2: Get role separately
    let userRole = 'User';
    if (userData.role_id) {
      const { data: roleData, error: roleError } = await supabase
        .from('UserRole')
        .select('role')
        .eq('role_id', userData.role_id)
        .single();
      
      console.log('Role query result:', { roleData, roleError });
      
      if (roleData) {
        userRole = roleData.role;
      }
    }

    // Step 3: Successful login
    console.log('Login successful!');
    const user = {
      id: userData.id,
      username: userData.username,  // ✅ Use exact username from database
      role_id: userData.role_id,
      role: userRole
    };
    
    setCurrentUser(user);
    setIsAuthenticated(true);
    
    // Save to localStorage
    localStorage.setItem('cmf_user', JSON.stringify(user));

  } catch (err) {
    console.error('Login error:', err);
    setError('An error occurred during login');
  } finally {
    setIsLoading(false);
  }
};

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    setError('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo/Header */}
     {/* Logo/Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center mb-4">
            <img 
              src="/logo192.png" 
              alt="CMF Logo" 
              className="w-20 h-20 object-contain drop-shadow-lg"
            />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">CMF System</h1>
          <p className="text-gray-600">Sign in to continue</p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="space-y-6">
            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            {/* Username Field */}
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-2">
                Username
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  id="username"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  placeholder="Enter your username"
                  onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="block w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  placeholder="Enter your password"
                  onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                  required
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  disabled={isLoading}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                  ) : (
                    <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                  )}
                </button>
              </div>
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember"
                  name="remember"
                  type="checkbox"
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  disabled={isLoading}
                />
                <label htmlFor="remember" className="ml-2 block text-sm text-gray-700">
                  Remember me
                </label>
              </div>
            </div>

            {/* Submit Button */}
            <button
              onClick={handleSubmit}
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-4 rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Signing in...
                </>
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  Sign In
                </>
              )}
            </button>
          </div>

          {/* Footer */}
    
        </div>

        {/* Version & Powered By Section */}
        <div className="mt-8 text-center space-y-3">
          {/* Powered By Badge */}
          <div className="inline-flex items-center gap-2 bg-white rounded-full px-6 py-3 shadow-lg border border-gray-100">
            <Shield className="w-5 h-5 text-blue-600" />
            <span className="text-sm font-semibold text-gray-700">
              Powered By: <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">QS I.T SERVICES</span>
            </span>
          </div>
          
          {/* Version */}
          <div className="flex items-center justify-center gap-2">
            <span className="px-3 py-1 bg-gradient-to-r from-blue-100 to-purple-100 text-blue-700 text-xs font-bold rounded-full">
              Version 1.0.0
            </span>
          </div>
          
          {/* Copyright */}
          <p className="text-xs text-gray-400 mt-2">
            Protected by security protocols. All rights reserved © 2025
          </p>
        </div>
      </div>
    </div>
  );
}