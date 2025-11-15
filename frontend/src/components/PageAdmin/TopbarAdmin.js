import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  FaSearch, 
  FaBell, 
  FaEnvelope, 
  FaUser, 
  FaSignOutAlt,
  FaTimes
} from 'react-icons/fa';
import './TopbarAdmin.css';

const TopbarAdmin = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoadingNotifications, setIsLoadingNotifications] = useState(false);
  
  const navigate = useNavigate();
  const profileMenuRef = useRef(null);
  const notificationRef = useRef(null);
  const searchRef = useRef(null);

  const API_BASE_URL = 'http://localhost:8080/api';
  
  const getAuthHeader = () => {
    // Essayer plusieurs clés de stockage
    const token = localStorage.getItem('adminToken') || 
                  localStorage.getItem('authToken') || 
                  localStorage.getItem('token');
    
    console.log('🔑 TopbarAdmin - Getting auth token from storage');
    console.log('   - adminToken:', localStorage.getItem('adminToken') ? 'Found' : 'Not found');
    console.log('   - authToken:', localStorage.getItem('authToken') ? 'Found' : 'Not found');
    console.log('   - token:', localStorage.getItem('token') ? 'Found' : 'Not found');
    
    if (!token) {
      console.error('❌ TopbarAdmin - No auth token found in any storage key');
      return {};
    }
    
    console.log('✅ TopbarAdmin - Using token:', token.substring(0, 20) + '...');
    return { 
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
  };

  const fetchNotifications = async () => {
    setIsLoadingNotifications(true);
    try {
      console.log('🔔 TopbarAdmin - Fetching notifications...');
      
      const headers = getAuthHeader();
      if (!headers.Authorization) {
        console.warn('⚠️ TopbarAdmin - No authorization header, skipping fetch');
        setNotifications([]);
        setUnreadCount(0);
        return;
      }

      const response = await fetch(`${API_BASE_URL}/notifications/recent/5`, {
        method: 'GET',
        headers: headers
      });
      
      console.log('📥 TopbarAdmin - Response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('✅ TopbarAdmin - Notifications data:', data);
        
        const notifList = data.data || [];
        setNotifications(notifList);
        
        const unread = notifList.filter(n => !n.read && !n.isRead).length;
        setUnreadCount(unread);
        console.log('📊 TopbarAdmin - Unread count:', unread);
      } else {
        console.error('❌ TopbarAdmin - Failed to fetch:', response.status);
        const errorText = await response.text();
        console.error('   Error details:', errorText);
      }
    } catch (error) {
      console.error('❌ TopbarAdmin - Error fetching notifications:', error);
    } finally {
      setIsLoadingNotifications(false);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const headers = getAuthHeader();
      if (!headers.Authorization) {
        setUnreadCount(0);
        return;
      }

      const response = await fetch(`${API_BASE_URL}/notifications/unread/count`, {
        method: 'GET',
        headers: headers
      });
      
      if (response.ok) {
        const data = await response.json();
        const count = typeof data.data === 'number' ? data.data : 0;
        setUnreadCount(count);
        console.log('📊 TopbarAdmin - Unread count updated:', count);
      }
    } catch (error) {
      console.error('❌ TopbarAdmin - Error fetching unread count:', error);
    }
  };

  useEffect(() => {
    console.log('🚀 TopbarAdmin mounted');
    
    // Vérifier si on a un token avant de charger
    const token = localStorage.getItem('adminToken') || 
                  localStorage.getItem('authToken') || 
                  localStorage.getItem('token');
    
    if (token) {
      console.log('✅ Token found, loading notifications');
      fetchNotifications();
      fetchUnreadCount();
      
      const interval = setInterval(() => {
        console.log('🔄 TopbarAdmin - Auto-refresh');
        fetchUnreadCount();
      }, 30000);

      return () => {
        console.log('🛑 TopbarAdmin unmounting');
        clearInterval(interval);
      };
    } else {
      console.warn('⚠️ TopbarAdmin - No token found, skipping initial load');
    }
  }, []);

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
    console.log('🔔 TopbarAdmin - Notification bell clicked');
    setIsNotificationOpen(!isNotificationOpen);
    setIsProfileMenuOpen(false);
    
    if (!isNotificationOpen) {
      fetchNotifications();
    }
  };

  const handleLogout = () => {
    console.log('👋 TopbarAdmin - Admin logging out');
    localStorage.removeItem('adminToken');
    localStorage.removeItem('authToken');
    localStorage.removeItem('adminUser');
    localStorage.removeItem('token');
    navigate('/login');
  };

  const handleSearchItemClick = (item) => {
    setSearchQuery('');
    setSearchResults([]);
    setIsSearchActive(false);
    console.log('Navigating to:', item);
  };

  const getRelativeTime = (dateString) => {
    if (!dateString) return 'Il y a un moment';
    
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diff = now - date;
      const minutes = Math.floor(diff / 60000);
      const hours = Math.floor(diff / 3600000);
      
      if (minutes < 1) return 'À l\'instant';
      if (minutes < 60) return `Il y a ${minutes} min`;
      if (hours < 24) return `Il y a ${hours}h`;
      return `Il y a ${Math.floor(hours / 24)}j`;
    } catch (error) {
      return 'Date invalide';
    }
  };

  const getNotificationType = (notification) => {
    if (!notification) return 'info';
    
    if (notification.type === 'success') return 'success';
    if (notification.type === 'warning') return 'warning';
    if (notification.type === 'error') return 'error';
    
    if (notification.category === 'payment') return 'success';
    if (notification.category === 'declaration') return 'warning';
    
    return 'info';
  };

  return (
    <div className="topbar-admin">
      <div className="topbar-container">
        <Link to="/admin/dashboard" className="logo-section">
          <div className="logo-icon">⚖️</div>
          <div className="logo-text">
            <h2>e-Déclaration</h2>
            <span>Administration</span>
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
          <div className="notification-container" ref={notificationRef}>
            <button 
              className="notification-btn"
              onClick={toggleNotifications}
            >
              <FaBell />
              {unreadCount > 0 && (
                <span className="notification-badge">{unreadCount}</span>
              )}
              {isLoadingNotifications && (
                <span className="loading-spinner-small"></span>
              )}
            </button>

            {isNotificationOpen && (
              <div className="notification-dropdown">
                <div className="notification-header">
                  <h4>Notifications</h4>
                  <span className="notification-count">
                    {unreadCount} non lue{unreadCount > 1 ? 's' : ''}
                  </span>
                </div>
                <div className="notification-list">
                  {notifications.length === 0 ? (
                    <div className="notification-empty">
                      <FaBell size={32} style={{color: '#e2e8f0', marginBottom: '8px'}} />
                      <p>Aucune notification</p>
                    </div>
                  ) : (
                    notifications.map((notification) => (
                      <div 
                        key={notification.id} 
                        className={`notification-item ${
                          notification.read || notification.isRead ? '' : 'unread'
                        } ${getNotificationType(notification)}`}
                      >
                        <div className="notification-content">
                          <p className="notification-title">{notification.titre}</p>
                          <p className="notification-message">
                            {notification.message && notification.message.length > 60 
                              ? `${notification.message.substring(0, 60)}...` 
                              : notification.message}
                          </p>
                          <span className="notification-time">
                            {getRelativeTime(notification.createdAt)}
                          </span>
                        </div>
                        {!(notification.read || notification.isRead) && (
                          <div className="unread-dot"></div>
                        )}
                      </div>
                    ))
                  )}
                </div>
                <div className="notification-footer">
                  <Link 
                    to="/admin/notifications" 
                    onClick={() => setIsNotificationOpen(false)}
                  >
                    Voir toutes les notifications
                  </Link>
                </div>
              </div>
            )}
          </div>

          <button className="message-btn" title="Messages">
            <FaEnvelope />
          </button>
        </div>

        <div className="profile-section" ref={profileMenuRef}>
          <button 
            className="profile-btn" 
            onClick={toggleProfileMenu}
            title="Mon profil"
          >
            <FaUser />
          </button>

          {isProfileMenuOpen && (
            <div className="profile-dropdown">
              <Link 
                to="/admin/profile" 
                className="dropdown-item"
                onClick={() => setIsProfileMenuOpen(false)}
              >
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