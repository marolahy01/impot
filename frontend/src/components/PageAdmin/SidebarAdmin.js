import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  FaTachometerAlt, 
  FaFileInvoice, 
  FaCreditCard, 
  FaHistory, 
  FaUsers, 
  FaBell, 
  FaCog, 
  FaHeadset, 
  FaChartLine, 
  FaSignOutAlt,
  FaBars,
  FaTimes
} from 'react-icons/fa';
import './SidebarAdmin.css';

const SidebarAdmin = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const menuItems = [
    { path: '/admin/dashboard', icon: FaTachometerAlt, label: 'Tableau de bord' },
    { path: '/admin/declarations', icon: FaFileInvoice, label: 'Déclarations fiscales' },
    { path: '/admin/paiements', icon: FaCreditCard, label: 'Paiements' },
    { path: '/admin/historique', icon: FaHistory, label: 'Historique' },
    { path: '/admin/utilisateursAdmin', icon: FaUsers, label: 'Utilisateurs' },
    { path: '/admin/notifications', icon: FaBell, label: 'Notifications' },
    { path: '/admin/parametres', icon: FaCog, label: 'Paramètres' },
    { path: '/admin/support', icon: FaHeadset, label: 'Support & Assistance' },
    { path: '/admin/rapports', icon: FaChartLine, label: 'Rapports & Export' }
  ];

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    navigate('/login');
  };

  return (
    <>
      <div className="sidebar-toggle" onClick={toggleSidebar}>
        {isOpen ? <FaTimes /> : <FaBars />}
      </div>
      
      <div className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="logo">
            <h2>Administration</h2>
          </div>
        </div>

        <div className="sidebar-menu">
          <ul className="menu-list">
            {menuItems.map((item, index) => {
              const IconComponent = item.icon;
              const isActive = location.pathname === item.path;
              
              return (
                <li key={index} className={`menu-item ${isActive ? 'active' : ''}`}>
                  <Link to={item.path} className="menu-link" onClick={() => setIsOpen(false)}>
                    <IconComponent className="menu-icon" />
                    <span className="menu-text">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="sidebar-footer">
          <div className="logout-section">
            <button className="logout-btn" onClick={handleLogout}>
              <FaSignOutAlt className="logout-icon" />
              <span className="logout-text">Déconnexion</span>
            </button>
          </div>
        </div>

        <div className="sidebar-overlay" onClick={toggleSidebar}></div>
      </div>
    </>
  );
};

export default SidebarAdmin;