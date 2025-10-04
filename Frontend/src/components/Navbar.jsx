import React, { useContext, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, BookOpen, User, LogOut, Menu, X } from 'lucide-react';
import { AuthContext } from '../data/AuthContext';
import logo from '../assets/logo.png';

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, setUser } = useContext(AuthContext);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/auth/logout`, {
      method: 'POST',
      credentials: 'include',
    }).finally(() => {
      setUser(null);
      navigate('/login');
    });
  };

  const isAdminPanel = location.pathname.startsWith('/admin');
  const navItems = isAdminPanel
    ? [
        { path: '/admin', label: 'Admin', icon: Home },
      ]
    : [
        { path: '/dashboard', label: 'Dashboard', icon: Home },
        { path: '/courses', label: 'Courses', icon: BookOpen },
        { path: '/profile', label: 'Profile', icon: User },
      ];

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-gradient-to-br from-red-600 via-red-700 to-red-800 text-white relative overflow-hidden shadow-lg">
      {/* Decorative background elements */}
      <div className="absolute inset-0 bg-black opacity-5"></div>
      <div className="absolute top-0 left-0 w-full h-full">
        <div className="absolute top-[-50%] left-[-10%] w-80 h-80 bg-white opacity-5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-[-30%] right-[-5%] w-60 h-60 bg-white opacity-3 rounded-full blur-2xl"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="flex justify-between h-16">

          {/* Logo */}
          <div className="flex items-center">
            <Link to={user ? "/dashboard" : "/login"} className="flex items-center gap-3 group">
              <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white/20 group-hover:border-white/40 transition-all duration-300 shadow-lg">
                <img 
                  src={logo} 
                  alt="LeSuccess Logo" 
                  className="w-11 h-11 rounded-full object-cover"
                />
              </div>
              <span className="text-xl font-bold text-white drop-shadow-sm group-hover:drop-shadow-md transition-all duration-300">
                LeSuccess Student Portal
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {user ? (
              <>
                {navItems.map(({ path, label, icon: Icon }) => (
                  <Link
                    key={path}
                    to={path}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                      isActive(path)
                        ? 'text-white bg-white/20 backdrop-blur-sm shadow-md border border-white/30'
                        : 'text-white/80 hover:text-white hover:bg-white/10 backdrop-blur-sm'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="hidden sm:block">{label}</span>
                  </Link>
                ))}

                {/* Right-side box */}
                <div className="flex items-center gap-3 ml-4 pl-4 border-l border-white/20">
                  {!isAdminPanel && (
                    <>
                      <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-white/30 shadow-md">
                        <img
                          src={user.profilePicture}
                          alt="Profile"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <span className="hidden md:block text-sm text-white/90 font-medium">
                        {user.name}
                      </span>
                    </>
                  )}
                  <button
                    onClick={handleLogout}
                    className="p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-all duration-300"
                    title="Logout"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg shadow-md backdrop-blur-sm border border-white/20 transition-all duration-300 font-medium"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 bg-white text-red-700 hover:text-red-800 rounded-lg shadow-md border border-white/20 transition-all duration-300 font-medium"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu toggle */}
          <button
            className="md:hidden inline-flex items-center justify-center p-2 rounded-md text-white/80 hover:text-white hover:bg-white/10 transition"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Panel */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-gradient-to-br from-red-700/95 to-red-800/95 backdrop-blur-sm">
          <div className="px-4 py-3 space-y-2">
            {user ? (
              <>
                {navItems.map(({ path, label }) => (
                  <Link
                    key={path}
                    to={path}
                    onClick={() => setMobileOpen(false)}
                    className={`block px-3 py-2 rounded-md ${isActive(path) ? 'bg-white/20 text-white' : 'text-white/90 hover:bg-white/10'}`}
                  >
                    {label}
                  </Link>
                ))}
                <button
                  onClick={() => { setMobileOpen(false); handleLogout(); }}
                  className="w-full text-left px-3 py-2 rounded-md text-white/90 hover:bg-white/10"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-md text-white/90 hover:bg-white/10">Login</Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-md text-white/90 hover:bg-white/10">Register</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;