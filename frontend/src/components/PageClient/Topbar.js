import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaHome, FaFileAlt, FaMoneyBillWave, FaHistory, FaBell, FaQuestionCircle, FaSignOutAlt, FaSearch, FaUserCircle, FaBars, FaSun, FaMoon } from 'react-icons/fa';
import { motion } from 'framer-motion';
import './Topbar.css';

function Topbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [notifications, setNotifications] = useState(3);
  const [currentDateTime, setCurrentDateTime] = useState(new Date().toLocaleString());

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentDateTime(new Date().toLocaleString());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    document.body.classList.toggle('dark-mode', !isDarkMode);
  };

  const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);

  const clearNotification = () => setNotifications(0);

  return (
    <nav className={`topbar ${isScrolled ? 'scrolled' : ''}`}>
      <div className="topbar-container">
        <motion.div
          whileHover={{ scale: 1.1, textShadow: '0 0 10px var(--primary-green)' }}
          className="logo"
        >
          <Link to="/" className="menu-link">
            TaxPro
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

          <Link to="notifications" className="menu-link" onClick={clearNotification}>
            <FaBell /> Notifications
            {notifications > 0 && <span className="badge">{notifications}</span>}
          </Link>
          <Link to="assistance" className="menu-link">
            <FaQuestionCircle /> Assistance
          </Link>
        </div>
        <div className="right-section">
          <div className="search-container">
            <input type="text" placeholder="Recherche..." className="search-input" />
            <FaSearch className="search-icon" />
          </div>
          <span className="date-time">{currentDateTime}</span>
          <button onClick={toggleTheme} className="theme-button">
            {isDarkMode ? <FaSun /> : <FaMoon />}
          </button>
          <motion.div whileHover={{ scale: 1.05 }}>
            <Link to="profile" className="profile">
              <FaUserCircle size={30} />
              Prénom
            </Link>
          </motion.div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            className="logout-button logout-desktop"
            onClick={() => {}}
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
          <Link to="notifications" className="mobile-menu-link" onClick={toggleMobileMenu}>
            <FaBell /> Notifications
            {notifications > 0 && <span className="badge">{notifications}</span>}
          </Link>
          <Link to="assistance" className="mobile-menu-link" onClick={toggleMobileMenu}>
            <FaQuestionCircle /> Assistance
          </Link>
          <Link to="logout" className="mobile-menu-link" onClick={toggleMobileMenu}>
            <FaSignOutAlt /> Déconnexion
          </Link>
        </div>
      )}
    </nav>
  );
}

export default Topbar;