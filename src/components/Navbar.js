import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  Brain, 
  User, 
  LogOut, 
  Menu, 
  X, 
  Home, 
  BarChart3, 
  Zap,
  ChevronDown,
  Bell,
  Sun,
  Moon,
  Settings,
  Search,
  History,
  Sparkles
} from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [theme, setTheme] = useState('dark');

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Initialize theme from localStorage and apply to body
  useEffect(() => {
    const saved = localStorage.getItem('theme');
    const initial = saved === 'light' ? 'light' : 'dark';
    setTheme(initial);
    if (initial === 'light') {
      document.body.classList.add('theme-light');
    } else {
      document.body.classList.remove('theme-light');
    }
  }, []);

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    localStorage.setItem('theme', next);
    if (next === 'light') {
      document.body.classList.add('theme-light');
    } else {
      document.body.classList.remove('theme-light');
    }
  };

  const handleLogout = () => {
    logout();
    setIsProfileDropdownOpen(false);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <nav className={`navbar ${isScrolled ? 'scrolled' : ''}`}>
      <div className="navbar-container">
        {/* Logo */}
        <Link to="/" className="logo" onClick={closeMobileMenu} style={{ marginRight: '2rem' }}>
          <div className="logo-icon">
            <Brain size={24} />
          </div>
          <span>FusionAI</span>
          <div className="logo-badge">
            <Sparkles size={12} />
          </div>
        </Link>
        
        {/* Desktop Navigation */}
        <div className="navbar-menu" style={{ gap: '1rem' }}>
          <Link 
            to="/" 
            className={`nav-link ${isActive('/') ? 'active' : ''}`}
          >
            <Home size={18} />
            <span>Home</span>
          </Link>
          
          {user ? (
            <>
              <Link 
                to="/dashboard" 
                className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}
              >
                <BarChart3 size={18} />
                <span>Dashboard</span>
              </Link>
              <Link 
                to="/predict" 
                className={`nav-link ${isActive('/predict') ? 'active' : ''}`}
              >
                <Zap size={18} />
                <span>Predict</span>
              </Link>
              <Link 
                to="/history" 
                className={`nav-link ${isActive('/history') ? 'active' : ''}`}
              >
                <History size={18} />
                <span>History</span>
              </Link>
              
              {/* Search Bar */}
              <div className="search-bar">
                <Search size={18} className="search-icon" />
                <input 
                  type="text" 
                  placeholder="Search careers..." 
                  className="search-input"
                />
              </div>

              {/* Notifications */}
              <button className="notification-btn">
                <Bell size={18} />
                <span className="notification-badge">3</span>
              </button>

              {/* Theme Toggle */}
              <button
                className="notification-btn"
                aria-label="Toggle theme"
                title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
                onClick={toggleTheme}
              >
                {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
              </button>

              {/* Profile Dropdown */}
              <div className="dropdown">
                <button 
                  className="dropdown-button"
                  onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                  style={{ color: '#ffffff' }}
                >
                  <div className="avatar">
                    {user.username ? user.username.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <span style={{ color: '#ffffff' }}>{user.username || 'User'}</span>
                  <ChevronDown size={16} style={{ color: '#ffffff' }} />
                </button>
                
                {isProfileDropdownOpen && (
                  <div className="dropdown-menu">
                    <Link 
                      to="/profile" 
                      className="dropdown-item"
                      onClick={() => setIsProfileDropdownOpen(false)}
                    >
                      <User size={16} />
                      <span>Profile</span>
                    </Link>
                    <Link 
                      to="/settings" 
                      className="dropdown-item"
                      onClick={() => setIsProfileDropdownOpen(false)}
                    >
                      <Settings size={16} />
                      <span>Settings</span>
                    </Link>
                    <div className="dropdown-divider"></div>
                    <button 
                      className="dropdown-item logout-item"
                      onClick={handleLogout}
                    >
                      <LogOut size={16} />
                      <span>Logout</span>
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link 
                to="/login" 
                className={`nav-link ${isActive('/login') ? 'active' : ''}`}
              >
                <User size={18} />
                <span>Login</span>
              </Link>
              <Link 
                to="/register" 
                className="btn btn-primary"
              >
                <Sparkles size={18} />
                <span>Get Started</span>
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button 
          className="mobile-menu-btn"
          onClick={toggleMobileMenu}
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="mobile-menu">
          <div className="mobile-menu-content">
            <Link 
              to="/" 
              className={`mobile-nav-link ${isActive('/') ? 'active' : ''}`}
              onClick={closeMobileMenu}
            >
              <Home size={20} />
              <span>Home</span>
            </Link>
            
            {user ? (
              <>
                <Link 
                  to="/dashboard" 
                  className={`mobile-nav-link ${isActive('/dashboard') ? 'active' : ''}`}
                  onClick={closeMobileMenu}
                >
                  <BarChart3 size={20} />
                  <span>Dashboard</span>
                </Link>
                <Link 
                  to="/predict" 
                  className={`mobile-nav-link ${isActive('/predict') ? 'active' : ''}`}
                  onClick={closeMobileMenu}
                >
                  <Zap size={20} />
                  <span>Predict</span>
                </Link>
                <Link 
                  to="/history" 
                  className={`mobile-nav-link ${isActive('/history') ? 'active' : ''}`}
                  onClick={closeMobileMenu}
                >
                  <History size={20} />
                  <span>History</span>
                </Link>
                <Link 
                  to="/profile" 
                  className={`mobile-nav-link ${isActive('/profile') ? 'active' : ''}`}
                  onClick={closeMobileMenu}
                >
                  <User size={20} />
                  <span>Profile</span>
                </Link>
                <button 
                  className="mobile-nav-link logout-btn"
                  onClick={handleLogout}
                >
                  <LogOut size={20} />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link 
                  to="/login" 
                  className={`mobile-nav-link ${isActive('/login') ? 'active' : ''}`}
                  onClick={closeMobileMenu}
                >
                  <User size={20} />
                  <span>Login</span>
                </Link>
                <Link 
                  to="/register" 
                  className="mobile-nav-link register-btn"
                  onClick={closeMobileMenu}
                >
                  <Sparkles size={20} />
                  <span>Get Started</span>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;