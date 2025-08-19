import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  FaSearch, 
  FaBell, 
  FaEnvelope, 
  FaUser, 
  FaSignOutAlt,
  FaChevronDown,
  FaMoon,
  FaSun,
  FaTimes
} from 'react-icons/fa';
import './TopbarAdmin.css';

const TopbarAdmin = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [isSearchActive, setIsSearchActive] = useState(false);
  
  const navigate = useNavigate();
  const profileMenuRef = useRef(null);
  const notificationRef = useRef(null);
  const searchRef = useRef(null);

  const [notifications] = useState([
    {
      id: 1,
      message: '50 nouvelles déclarations en attente',
      time: 'Il y a 5 min',
      type: 'warning',
      unread: true
    },
    {
      id: 2,
      message: 'Paiement de 5M Ar validé',
      time: 'Il y a 15 min',
      type: 'success',
      unread: true
    },
    {
      id: 3,
      message: 'Contribuable Rakoto demande assistance',
      time: 'Il y a 1h',
      type: 'info',
      unread: false
    },
    {
      id: 4,
      message: '10 rappels SMS envoyés',
      time: 'Il y a 2h',
      type: 'info',
      unread: false
    }
  ]);

  const [adminProfile] = useState({
    name: 'Jean Rakoto',
    role: 'Super Admin',
    avatar: null,
    initials: 'JR'
  });

  const unreadCount = notifications.filter(n => n.unread).length;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setIsProfileMenuOpen(false);
      }
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setIsNotificationOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setIsSearchActive(false);
        setSearchResults([]);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSearch = (query) => {
    setSearchQuery(query);
    setIsSearchActive(true);
    
    if (query.length > 2) {
      const mockResults = [
        { type: 'Contribuable', name: 'Rakoto Jean', id: 'C001' },
        { type: 'Déclaration', name: 'DEC-2024-001', id: 'D001' },
        { type: 'Paiement', name: 'PAY-2024-0156', id: 'P001' }
      ].filter(item => 
        item.name.toLowerCase().includes(query.toLowerCase())
      );
      setSearchResults(mockResults);
    } else {
      setSearchResults([]);
    }
  };

  const clearSearch = () => {
    setSearchQuery('');
    setSearchResults([]);
    setIsSearchActive(false);
  };

  const toggleProfileMenu = () => {
    setIsProfileMenuOpen(!isProfileMenuOpen);
    setIsNotificationOpen(false);
  };

  const toggleNotifications = () => {
    setIsNotificationOpen(!isNotificationOpen);
    setIsProfileMenuOpen(false);
  };

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    document.body.classList.toggle('dark-mode');
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    navigate('/login');
  };

  const handleSearchItemClick = (item) => {
    setSearchQuery('');
    setSearchResults([]);
    setIsSearchActive(false);
    console.log('Navigating to:', item);
  };

  return (
    <div className="topbar-admin">
      <div className="topbar-left">
        <Link to="/admin/dashboard" className="logo-section">
          <div className="logo-icon">⚖️</div>
          <div className="logo-text">
            <h2>e-Déclaration</h2>
            <span>Administration Fiscale</span>
          </div>
        </Link>
      </div>

      <div className="topbar-center">
        <div className="search-container" ref={searchRef}>
          <div className="search-wrapper">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder="Rechercher un contribuable, déclaration, paiement..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="search-input"
            />
            {searchQuery && (
              <button className="clear-search" onClick={clearSearch}>
                <FaTimes />
              </button>
            )}
          </div>
          
          {searchResults.length > 0 && isSearchActive && (
            <div className="search-results">
              {searchResults.map((result, index) => (
                <div 
                  key={index} 
                  className="search-result-item"
                  onClick={() => handleSearchItemClick(result)}
                >
                  <div className="result-type">{result.type}</div>
                  <div className="result-name">{result.name}</div>
                  <div className="result-id">{result.id}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="topbar-right">
        <div className="action-buttons">
          <button className="theme-toggle" onClick={toggleTheme}>
            {isDarkMode ? <FaSun /> : <FaMoon />}
          </button>

          <div className="notification-container" ref={notificationRef}>
            <button 
              className="notification-btn"
              onClick={toggleNotifications}
            >
              <FaBell />
              {unreadCount > 0 && (
                <span className="notification-badge">{unreadCount}</span>
              )}
            </button>

            {isNotificationOpen && (
              <div className="notification-dropdown">
                <div className="notification-header">
                  <h4>Notifications</h4>
                  <span className="notification-count">{unreadCount} non lues</span>
                </div>
                <div className="notification-list">
                  {notifications.map((notification) => (
                    <div 
                      key={notification.id} 
                      className={`notification-item ${notification.unread ? 'unread' : ''} ${notification.type}`}
                    >
                      <div className="notification-content">
                        <p>{notification.message}</p>
                        <span className="notification-time">{notification.time}</span>
                      </div>
                      {notification.unread && <div className="unread-dot"></div>}
                    </div>
                  ))}
                </div>
                <div className="notification-footer">
                  <Link to="/admin/notifications">Voir toutes les notifications</Link>
                </div>
              </div>
            )}
          </div>

          <button className="message-btn">
            <FaEnvelope />
          </button>

      
        </div>

        <div className="profile-section" ref={profileMenuRef}>
          <div className="profile-info" onClick={toggleProfileMenu}>
            <div className="profile-avatar">
              {adminProfile.avatar ? (
                <img src={adminProfile.avatar} alt={adminProfile.name} />
              ) : (
                <span className="avatar-initials">{adminProfile.initials}</span>
              )}
            </div>
            <div className="profile-details">
              <span className="profile-name">{adminProfile.name}</span>
              <span className="profile-role">{adminProfile.role}</span>
            </div>
            <FaChevronDown className={`chevron-icon ${isProfileMenuOpen ? 'rotated' : ''}`} />
          </div>

          {isProfileMenuOpen && (
            <div className="profile-dropdown">
              <Link to="/admin/profile" className="dropdown-item">
                <FaUser className="dropdown-icon" />
                <span>Mon profil</span>
              </Link>
      
              <hr className="dropdown-divider" />
              <button className="dropdown-item logout" onClick={handleLogout}>
                <FaSignOutAlt className="dropdown-icon" />
                <span>Déconnexion</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TopbarAdmin;