import React, { useState, useEffect, useRef } from 'react';
import { Camera, Mail, User, GraduationCap, Award, Download, Edit2 } from 'lucide-react';
import Card from '../components/Card';
import Button from '../components/Button';
import ProgressBar from '../components/ProgressBar';
import { authState } from '../data/dummyUser';

const Profile = () => {
  const [user, setUser] = useState(authState.user);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    year: '',
    department: '',
    profilePicture: ''
  });
  const fileInputRef = useRef(null);

  const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  // Load user data from backend on mount (or when authState.user changes)
  useEffect(() => {
    async function fetchUserProfile() {
      if (!user?.id) return;

      try {
        const response = await fetch(`http://localhost:5000/api/user/profile/${user.id}`, {
          credentials: 'include',
        });
        if (response.ok) {
          const data = await response.json();
          // Normalize profile picture to absolute URL for the frontend origin
          const normalized = {
            ...data.user,
            profilePicture: data.user.profilePicture && data.user.profilePicture.startsWith('/uploads')
              ? `${apiBase}${data.user.profilePicture}`
              : data.user.profilePicture,
          };
          setUser(normalized);
          authState.user = normalized;
          setFormData({
            name: normalized.name || '',
            email: normalized.email || '',
            year: normalized.yearOfPassing || '',
            department: normalized.department || '',
            profilePicture: normalized.profilePicture || ''
          });
        }
      } catch (error) {
        console.error('Error loading user profile:', error);
      }
    }

    fetchUserProfile();
  }, [user?.id]);

  // Handle form submission to save updated profile to backend
  const handleSave = async (e) => {
    e.preventDefault();

    if (!user?.id) return;

    try {
      const response = await fetch(`http://localhost:5000/api/user/profile/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(formData),
      });
      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
        authState.user = data.user;
        setIsEditing(false);
      } else {
        console.error('Failed to save profile');
      }
    } catch (error) {
      console.error('Error saving profile:', error);
    }
  };

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle profile picture file input change
  const handleProfilePictureChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      return;
    }

    const uploadData = new FormData();
    uploadData.append('profilePicture', file);

    try {
      const response = await fetch(`${apiBase}/api/user/profile/${user.id}/upload-photo`, {
        method: 'POST',
        credentials: 'include',
        body: uploadData,
      });
      const data = await response.json();

      if (response.ok) {
        // Cache bust profile picture URL
        const rawUrl = data.profilePicture.startsWith('/uploads') ? `${apiBase}${data.profilePicture}` : data.profilePicture;
        const cacheBustedUrl = rawUrl + '?t=' + new Date().getTime();

        setFormData(prev => ({ ...prev, profilePicture: cacheBustedUrl }));
        setUser(prev => ({ ...prev, profilePicture: cacheBustedUrl }));
        authState.user = { ...authState.user, profilePicture: cacheBustedUrl };
        alert('Profile picture uploaded successfully');
      } else {
        alert(data.error || 'Upload failed');
      }
    } catch (error) {
      alert('Server error during upload');
      console.error(error);
    }
  };

  // Load certificates from backend
  const [certificates, setCertificates] = useState([]);
  useEffect(() => {
    const loadCertificates = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/certificates/my`, {
          credentials: 'include'
        });
        const json = await res.json();
        if (json?.success) setCertificates(json.data || []);
      } catch (e) {
        console.warn('Failed to load certificates');
      }
    };
    loadCertificates();
  }, []);

  const handleDownloadCertificate = (fileUrl) => {
    window.open(`http://localhost:5000${fileUrl}`, '_blank');
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Profile</h1>
          <p className="text-gray-600 mt-1">Manage your account information</p>
        </div>
        <User className="w-8 h-8 text-primary-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Information */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Info Card */}
          <Card>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Personal Information</h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsEditing(!isEditing)}
              >
                <Edit2 className="w-4 h-4 mr-2" />
                {isEditing ? 'Cancel' : 'Edit'}
              </Button>
            </div>

            {isEditing ? (
              <form onSubmit={handleSave} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Year
                    </label>
                    <select
                      name="year"
                      value={formData.year}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                    >
                      <option value="1st Year">1st Year</option>
                      <option value="2nd Year">2nd Year</option>
                      <option value="3rd Year">3rd Year</option>
                      <option value="4th Year">4th Year</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Department
                    </label>
                    <input
                      type="text"
                      name="department"
                      value={formData.department}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <Button type="submit">Save Changes</Button>
                  <Button type="button" variant="outline" onClick={() => setIsEditing(false)}>
                    Cancel
                  </Button>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <User className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-600">Full Name</p>
                    <p className="font-medium text-gray-900">{user.name}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-600">Email Address</p>
                    <p className="font-medium text-gray-900">{user.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <GraduationCap className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-600">Academic Information</p>
                    <p className="font-medium text-gray-900">{user.year} • {user.department}</p>
                  </div>
                </div>
              </div>
            )}
          </Card>

          {/* Certificates */}
          <Card>
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Certificates</h2>

            {certificates && certificates.length > 0 ? (
              <div className="space-y-4">
                {certificates.map(cert => (
                  <div key={cert.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Award className="w-8 h-8 text-yellow-500" />
                      <div>
                        <h3 className="font-medium text-gray-900">Certificate</h3>
                        <p className="text-sm text-gray-600">Certificate of Completion</p>
                      </div>
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDownloadCertificate(cert.fileUrl)}
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Award className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No certificates yet</h3>
                <p className="text-gray-600">Complete courses to earn certificates</p>
              </div>
            )}
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Profile Picture */}
          <>
            <input
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              ref={fileInputRef}
              onChange={handleProfilePictureChange}
            />
            <Card className="text-center">
              <div className="relative inline-block mb-4">
                <img
                  src={user.profilePicture?.startsWith('/uploads') ? `${apiBase}${user.profilePicture}` : (user.profilePicture || '')}
                  alt={user.name}
                  className="w-32 h-32 rounded-full border-4 border-primary-100 object-cover mx-auto"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-0 right-0 bg-primary-600 text-white p-2 rounded-full shadow-lg hover:bg-primary-700 transition-colors"
                >
                  <Camera className="w-4 h-4" />
                </button>
              </div>

              <h3 className="text-lg font-semibold text-gray-900">{user.name}</h3>
              <p className="text-gray-600">{user.department}</p>
              <p className="text-sm text-gray-500 mt-1">{user.year}</p>
            </Card>
          </>
          
          {/* Academic Progress */}
          <Card>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Academic Progress</h3>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-700">Overall Progress</span>
                  <span className="text-sm text-primary-600 font-semibold">{user.overallProgress || 0}%</span>
                </div>
                <ProgressBar progress={user.overallProgress || 0} height="md" showLabel={false} />
              </div>

              <div className="grid grid-cols-2 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-primary-600">{user.completedCourses?.length || 0}</p>
                  <p className="text-sm text-gray-600">Completed</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{user.phase || 1}</p>
                  <p className="text-sm text-gray-600">Current Phase</p>
                </div>
              </div>
            </div>
          </Card>

          {/* Quick Stats */}
          <Card>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Stats</h3>

            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Unlocked Semesters</span>
                <span className="font-medium">{user.unlockedSemesters?.length || 0}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-600">Certificates Earned</span>
                <span className="font-medium">{user.completedCourses?.length || 0}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-600">Account Status</span>
                <span className="font-medium text-green-600">Active</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Profile;
