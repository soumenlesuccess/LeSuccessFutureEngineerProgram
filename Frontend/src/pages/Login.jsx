import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, GraduationCap } from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import { useContext } from 'react';
import { AuthContext } from '../data/AuthContext';
/**
 * Login Page Component
 */
const Login = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // Form validation
  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  // Handle form submission
//  const handleSubmit = async (e) => {
//   e.preventDefault();
//   setMessage('');

//   if (!validateForm()) return;
//   setIsLoading(true);

//   try {
//     const response = await fetch('http://localhost:5000/api/auth/login', {
//       method: 'POST',
//       headers: { 'Content-Type': 'application/json' },
//       body: JSON.stringify({
//         email: formData.email,
//         password: formData.password
//       }),
//       credentials: 'include' // 🔑 important for cookies
//     });

//     const data = await response.json();

//     if (response.ok) {
//       // ✅ After login, verify token before navigating
//       const verifyRes = await fetch('http://localhost:5000/api/auth/verify', {
//         method: 'GET',
//         credentials: 'include'
//       });

//       if (verifyRes.ok) {
//         setMessage({ type: 'success', text: data.message || 'Login successful!' });

//         setTimeout(() => {
//           navigate('/dashboard'); // ✅ only redirect after verification passes
//         }, 1000);
//       } else {
//         setMessage({ type: 'error', text: 'Session could not be verified.' });
//       }
//     } else {
//       setMessage({ type: 'error', text: data.error || 'Login failed.' });
//     }

//   } catch (error) {
//     setMessage({ type: 'error', text: 'Server error, please try again.' });
//   }

//   setIsLoading(false);
// };
const { setUser, verifyUser } = useContext(AuthContext);
const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    if (!validateForm()) return;
    setIsLoading(true);

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
        credentials: 'include'
      });

      const data = await response.json();

      if (response.ok) {
        // Verify session & update user context
        const ok = await verifyUser();
        if (ok) {
          setMessage({ type: 'success', text: data.message || 'Login successful!' });
          setTimeout(() => navigate('/dashboard'), 800);
        } else {
          setMessage({ type: 'error', text: 'Session could not be verified.' });
        }
      } else {
        setMessage({ type: 'error', text: data.error || 'Login failed.' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Server error, please try again.' });
    }

    setIsLoading(false);
  };

  
  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <GraduationCap className="w-16 h-16 text-primary-600 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-gray-900">Welcome Back</h1>
          <p className="text-gray-600 mt-2">Sign in to your student portal</p>
        </div>
        
        <Card>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Success/Error Message */}
            {message && (
              <div className={`p-4 rounded-lg text-sm ${
                message.type === 'success' 
                  ? 'bg-green-50 text-green-700 border border-green-200' 
                  : 'bg-red-50 text-red-700 border border-red-200'
              }`}>
                {message.text}
              </div>
            )}
            
            {/* Email Input */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-colors ${
                    errors.email ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-sm text-red-600">{errors.email}</p>
              )}
            </div>
            
            {/* Password Input */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  className={`w-full pl-10 pr-12 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-colors ${
                    errors.password ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-sm text-red-600">{errors.password}</p>
              )}
            </div>
            
            {/* Submit Button */}
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full"
            >
              {isLoading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>
          
          {/* Demo Credentials */}

          
          {/* Register Link */}
          <p className="mt-6 text-center text-sm text-gray-600">
            Don't have an account?{' '}
            <Link to="/register" className="text-primary-600 hover:text-primary-700 font-medium">
              Create one here
            </Link>
          </p>
          <p className="mt-3 text-center text-sm">
            <Link to="/reset-password" className="text-primary-600 hover:text-primary-700 font-medium">
              Forgot password?
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
};

export default Login;