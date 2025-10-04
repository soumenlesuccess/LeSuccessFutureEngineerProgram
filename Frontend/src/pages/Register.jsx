import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, User, GraduationCap } from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';

const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    department: '',
    yearOfPassing: '',
    password: '',
    confirmPassword: ''
  });
  const [isFirstYear, setIsFirstYear] = useState(false);
  const [otpSent, setOtpSent] = useState(() => sessionStorage.getItem('reg_otpSent') === '1');
  const [otpDigits, setOtpDigits] = useState(() => {
    const saved = sessionStorage.getItem('reg_otpDigits');
    return saved ? JSON.parse(saved) : Array(6).fill('');
  });
  const [otp, setOtp] = useState('');
  const [isOtpVerified, setIsOtpVerified] = useState(() => sessionStorage.getItem('reg_otpVerified') === '1');
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Validate initial form before sending OTP
  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Full name is required';
    if (!formData.email) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Please enter a valid email';
    if (!formData.department.trim()) newErrors.department = 'Department is required';
    if (!formData.yearOfPassing.trim()) newErrors.yearOfPassing = 'Year of passing is required';
    else if (!/^\d{4}$/.test(formData.yearOfPassing.trim())) newErrors.yearOfPassing = 'Enter a valid 4-digit year';
    if (!isFirstYear) newErrors.isFirstYear = 'Only first year students are eligible';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Validate OTP
  const validateOtp = () => {
    const otpValue = otpDigits.join('');
    if (otpValue.length !== 6) {
      setErrors(prev => ({ ...prev, otp: 'OTP must be 6 digits' }));
      return false;
    }
    setOtp(otpValue);
    return true;
  };

  // Validate password
  const validatePassword = () => {
    const newErrors = {};
    if (!formData.password || formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    setErrors(prev => ({ ...prev, ...newErrors }));
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    sessionStorage.setItem('reg_form', JSON.stringify({ ...formData, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleOtpChange = (value, index) => {
    if (/^[0-9]?$/.test(value)) {
      const newOtp = [...otpDigits];
      newOtp[index] = value;
      setOtpDigits(newOtp);
      sessionStorage.setItem('reg_otpDigits', JSON.stringify(newOtp));
      if (value && index < 5) {
        document.getElementById(`otp-${index + 1}`).focus();
      } else if (!value && index > 0) {
        document.getElementById(`otp-${index - 1}`).focus();
      }
    }
  };

  // Restore form on mount if present
  React.useEffect(() => {
    const saved = sessionStorage.getItem('reg_form');
    if (saved) {
      try { setFormData(JSON.parse(saved)); } catch {}
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      if (!otpSent && !isOtpVerified) {
        if (!validateForm()) return;
        setIsLoading(true);

        const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/auth/send-otp`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: formData.name,
            email: formData.email,
            isFirstYear,
            department: formData.department,
            yearOfPassing: formData.yearOfPassing
          }),
          credentials: 'include'
        });
        const data = await response.json();

        if (response.ok) {
          setOtpSent(true);
          sessionStorage.setItem('reg_otpSent', '1');
          setMessage({ type: 'success', text: data.message || 'OTP sent to your email.' });
        } else {
          setMessage({ type: 'error', text: data.error || 'Failed to send OTP.' });
        }
        setIsLoading(false);
        return;
      }

      if (otpSent && !isOtpVerified) {
        if (!validateOtp()) return;
        setIsLoading(true);
        const otpValue = otpDigits.join('');
        const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/auth/verify-otp`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: formData.email, otp: otpValue }),
          credentials: 'include'
        });
        const data = await response.json();

        if (response.ok) {
          setIsOtpVerified(true);
          sessionStorage.setItem('reg_otpVerified', '1');
          setMessage({ type: 'success', text: data.message || 'OTP verified! Please set your password.' });
        } else {
          setMessage({ type: 'error', text: data.error || 'Invalid OTP. Please try again.' });
        }
        setIsLoading(false);
        return;
      }

      if (isOtpVerified) {
        if (!validatePassword()) return;
        setIsLoading(true);

        const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: formData.email,
            password: formData.password,
            department: formData.department,
            yearOfPassing: formData.yearOfPassing
          }),
          credentials: 'include'
        });
        const data = await response.json();

        if (response.ok) {
          setMessage({ type: 'success', text: data.message || 'Registration successful!' });
          sessionStorage.removeItem('reg_otpSent');
          sessionStorage.removeItem('reg_otpDigits');
          sessionStorage.removeItem('reg_otpVerified');
          sessionStorage.removeItem('reg_form');
          setTimeout(() => {
            navigate('/dashboard');
          }, 1000);
        } else {
          setMessage({ type: 'error', text: data.error || 'Registration failed.' });
        }
        setIsLoading(false);
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Server error, please try again.' });
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <GraduationCap className="w-16 h-16 text-primary-600 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-gray-900">Create Account</h1>
          <p className="text-gray-600 mt-2">Join our student community</p>
        </div>
        <Card>
          <form onSubmit={handleSubmit} className="space-y-6">
            {message && (
              <div className={`p-4 rounded-lg text-sm ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                {message.text}
              </div>
            )}
            {/* Name input */}
            {!otpSent && (
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    className={`w-full pl-10 pr-4 py-2 border rounded-lg ${errors.name ? 'border-red-500' : 'border-gray-300'}`}
                  />
                </div>
                {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
              </div>
            )}
            {/* Email input */}
            {!otpSent && (
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    className={`w-full pl-10 pr-4 py-2 border rounded-lg ${errors.email ? 'border-red-500' : 'border-gray-300'}`}
                  />
                </div>
                {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
              </div>
            )}
            {/* Department input */}
            {!otpSent && (
              <div>
                <label htmlFor="department" className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                <input
                  type="text"
                  id="department"
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  placeholder="Enter your department"
                  className={`w-full pl-4 pr-4 py-2 border rounded-lg ${errors.department ? 'border-red-500' : 'border-gray-300'}`}
                />
                {errors.department && <p className="mt-1 text-sm text-red-600">{errors.department}</p>}
              </div>
            )}
            {/* Year of Passing input */}
            {!otpSent && (
              <div>
                <label htmlFor="yearOfPassing" className="block text-sm font-medium text-gray-700 mb-1">Year of Passing</label>
                <input
                  type="number"
                  id="yearOfPassing"
                  name="yearOfPassing"
                  value={formData.yearOfPassing}
                  onChange={handleChange}
                  placeholder="Enter year (e.g., 2026)"
                  className={`w-full pl-4 pr-4 py-2 border rounded-lg ${errors.yearOfPassing ? 'border-red-500' : 'border-gray-300'}`}
                  min="1900"
                  max="2100"
                />
                {errors.yearOfPassing && <p className="mt-1 text-sm text-red-600">{errors.yearOfPassing}</p>}
              </div>
            )}
            {/* Checkbox for first year */}
            {!otpSent && (
              <div className="flex items-center mb-4">
                <input
                  type="checkbox"
                  id="isFirstYear"
                  name="isFirstYear"
                  checked={isFirstYear}
                  onChange={e => setIsFirstYear(e.target.checked)}
                  className="mr-2"
                />
                <label htmlFor="isFirstYear" className="text-sm text-gray-700">
                  Are you a first year student?
                </label>
              </div>
            )}
            {!otpSent && errors.isFirstYear && (
              <p className="mt-1 text-sm text-red-600">{errors.isFirstYear}</p>
            )}
            {/* OTP input */}
            {otpSent && !isOtpVerified && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Enter OTP</label>
                <div className="flex space-x-2 justify-center">
                  {otpDigits.map((digit, index) => (
                    <input
                      key={index}
                      id={`otp-${index}`}
                      type="text"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(e.target.value, index)}
                      className="w-12 h-12 text-center border rounded-lg text-lg focus:ring-2 focus:ring-primary-500 border-gray-300"
                    />
                  ))}
                </div>
                {errors.otp && <p className="mt-1 text-sm text-red-600">{errors.otp}</p>}
              </div>
            )}
            {/* Password setup */}
            {isOtpVerified && (
              <>
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">Set Password</label>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Create a password"
                    className={`w-full pl-4 pr-4 py-2 border rounded-lg ${errors.password ? 'border-red-500' : 'border-gray-300'}`}
                  />
                  {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password}</p>}
                </div>
                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
                  <input
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Re-enter your password"
                    className={`w-full pl-4 pr-4 py-2 border rounded-lg ${errors.confirmPassword ? 'border-red-500' : 'border-gray-300'}`}
                  />
                  {errors.confirmPassword && <p className="mt-1 text-sm text-red-600">{errors.confirmPassword}</p>}
                </div>
              </>
            )}
            {/* Submit Button */}
            <Button type="submit" disabled={isLoading} className="w-full">
              {isLoading
                ? (!otpSent ? 'Sending OTP...' : !isOtpVerified ? 'Verifying OTP...' : 'Registering...')
                : (!otpSent ? 'Send OTP' : !isOtpVerified ? 'Verify OTP' : 'Complete Registration')}
            </Button>
            {/* Login link */}
            <p className="mt-6 text-center text-sm text-gray-600">
              Already have an account?{' '}
              <Link to="/login" className="text-primary-600 hover:text-primary-700 font-medium">
                Sign in here
              </Link>
            </p>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default Register;
