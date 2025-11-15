import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  FaHome, 
  FaFileAlt, 
  FaMoneyBillWave, 
  FaHistory, 
  FaBell, 
  FaQuestionCircle, 
  FaSignOutAlt, 
  FaSearch, 
  FaBars 
} from 'react-icons/fa';
import { motion } from 'framer-motion';
import './Topbar.css';

function Topbar({ setLanguage, language }) {
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [notificationCount, setNotificationCount] = useState(0);
  const [currentDateTime, setCurrentDateTime] = useState(new Date().toLocaleString('fr-FR'));
  const [isLoadingNotifications, setIsLoadingNotifications] = useState(false);

  const API_BASE_URL = 'http://localhost:8080/api';
  
  const getAuthHeader = () => {
    // Essayer plusieurs clés de stockage
    const token = localStorage.getItem('authToken') || 
                  localStorage.getItem('token') ||
                  localStorage.getItem('userToken');
    
    console.log('🔑 Topbar - Getting auth token from storage');
    console.log('   - authToken:', localStorage.getItem('authToken') ? 'Found' : 'Not found');
    console.log('   - token:', localStorage.getItem('token') ? 'Found' : 'Not found');
    console.log('   - userToken:', localStorage.getItem('userToken') ? 'Found' : 'Not found');
    
    if (!token) {
      console.error('❌ Topbar - No auth token found in any storage key');
      return {};
    }
    
    console.log('✅ Topbar - Using token:', token.substring(0, 20) + '...');
    return { 
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
  };

  const fetchUnreadCount = async () => {
    setIsLoadingNotifications(true);
    try {
      console.log('🔔 Topbar - Fetching unread notification count...');
      
      const headers = getAuthHeader();
      if (!headers.Authorization) {
        console.warn('⚠️ Topbar - No authorization header, skipping notification fetch');
        setNotificationCount(0);
        return;
      }

      const response = await fetch(`${API_BASE_URL}/notifications/unread/count`, {
        method: 'GET',
        headers: headers
      });
      
      console.log('📥 Topbar - Unread count response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('✅ Topbar - Unread count data:', data);
        
        const count = typeof data.data === 'number' ? data.data : 0;
        setNotificationCount(count);
        console.log('📊 Topbar - Notification count set to:', count);
      } else {
        console.error('❌ Topbar - Failed to fetch unread count:', response.status);
        const errorText = await response.text();
        console.error('   Error details:', errorText);
        setNotificationCount(0);
      }
    } catch (error) {
      console.error('❌ Topbar - Error fetching unread count:', error);
      setNotificationCount(0);
    } finally {
      setIsLoadingNotifications(false);
    }
  };

  useEffect(() => {
    console.log('🚀 Topbar mounted');
    
    // Vérifier si on a un token avant de charger
    const token = localStorage.getItem('authToken') || 
                  localStorage.getItem('token') ||
                  localStorage.getItem('userToken');
    
    if (token) {
      console.log('✅ Token found, loading notifications');
      fetchUnreadCount();
      
      const interval = setInterval(() => {
        console.log('🔄 Topbar - Auto-refreshing notification count');
        fetchUnreadCount();
      }, 30000);

      return () => {
        console.log('🛑 Topbar unmounting, clearing interval');
        clearInterval(interval);
      };
    } else {
      console.warn('⚠️ Topbar - No token found, skipping initial load');
    }
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentDateTime(new Date().toLocaleString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      }));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);

  const handleNotificationClick = () => {
    console.log('🔔 Topbar - Notification bell clicked, refreshing count');
    fetchUnreadCount();
  };

  const handleLogout = () => {
    console.log('👋 Topbar - User logging out');
    localStorage.removeItem('token');
    localStorage.removeItem('authToken');
    localStorage.removeItem('userToken');
    localStorage.removeItem('userType');
    localStorage.removeItem('userData');
    navigate('/login');
  };

  return (
    <nav className={`topbar ${isScrolled ? 'scrolled' : ''}`}>
      <div className="topbar-container">
        <motion.div
          whileHover={{ scale: 1.05 }}
          className="logo"
        >
          <Link to="dashboard" className="logo-link">
            <div className="logo-circle">
              ⚖️
            </div>
          </Link>
        </motion.div>

        <div className="desktop-menu">
          <Link to="dashboard" className="menu-link">
            <FaHome /> Tableau de bord
          </Link>
          <Link to="new-declaration" className="menu-link">
            <FaFileAlt /> Nouvelle déclaration
          </Link>
          <Link to="payments" className="menu-link">
            <FaMoneyBillWave /> Paiements
          </Link>
          <Link to="history" className="menu-link">
            <FaHistory /> Historique
          </Link>
          <Link 
            to="notifications" 
            className="menu-link" 
            onClick={handleNotificationClick}
          >
            <div className="notification-wrapper">
              <FaBell className="bell-icon" />
              {notificationCount > 0 && (
                <span className="badge pulse">{notificationCount}</span>
              )}
              {isLoadingNotifications && (
                <span className="loading-spinner"></span>
              )}
            </div>
            Notifications
          </Link>
          <Link to="assistance" className="menu-link">
            <FaQuestionCircle /> Assistance
          </Link>
        </div>

        <div className="right-section">
          <div className="search-container">
            <input 
              type="text" 
              placeholder="Recherche..." 
              className="search-input" 
            />
            <FaSearch className="search-icon" />
          </div>
          
          <span className="date-time">{currentDateTime}</span>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="logout-button logout-desktop"
            onClick={handleLogout}
          >
            <FaSignOutAlt /> Déconnexion
          </motion.button>
          
          <button onClick={toggleMobileMenu} className="hamburger">
            <FaBars size={25} />
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div className="mobile-menu open">
          <Link to="dashboard" className="mobile-menu-link" onClick={toggleMobileMenu}>
            <FaHome /> Tableau de bord
          </Link>
          <Link to="new-declaration" className="mobile-menu-link" onClick={toggleMobileMenu}>
            <FaFileAlt /> Nouvelle déclaration
          </Link>
          <Link to="payments" className="mobile-menu-link" onClick={toggleMobileMenu}>
            <FaMoneyBillWave /> Paiements
          </Link>
          <Link to="history" className="mobile-menu-link" onClick={toggleMobileMenu}>
            <FaHistory /> Historique
          </Link>
          <Link 
            to="notifications" 
            className="mobile-menu-link" 
            onClick={() => {
              handleNotificationClick();
              toggleMobileMenu();
            }}
          >
            <div className="notification-wrapper">
              <FaBell />
              {notificationCount > 0 && (
                <span className="badge">{notificationCount}</span>
              )}
            </div>
            Notifications
          </Link>
          <Link to="assistance" className="mobile-menu-link" onClick={toggleMobileMenu}>
            <FaQuestionCircle /> Assistance
          </Link>
          <button className="mobile-menu-link logout-mobile" onClick={handleLogout}>
            <FaSignOutAlt /> Déconnexion
          </button>
        </div>
      )}
    </nav>
  );
}

export default Topbar;