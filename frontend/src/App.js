import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import axios from 'axios';

// Pages utilisateur
import Login from './components/Login';
import AdminLogin from './components/AdminLogin';
import Register from './components/Register';
import Reset from './components/Reset';

// Pages client (avec dashboard etc.)
import PageClient from './components/PageClient/PageClient';
import Admin from './components/PageAdmin/Admin';

// Composants client imbriqués
import Dashboard from './components/PageClient/Dashboard';
import NewDeclaration from './components/PageClient/NewDeclaration';
import Payments from './components/PageClient/Payments';
import History from './components/PageClient/History';
import Settings from './components/PageClient/Settings';
import Notifications from './components/PageClient/Notifications';
import Assistance from './components/PageClient/Assistance';
import Profile from './components/PageClient/Profile';

// Auth Context
const AuthContext = React.createContext();

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token') || localStorage.getItem('adminToken');
    if (token) {
      setIsAuthenticated(true);
      setUserRole(localStorage.getItem('role') || 'USER');
    }
  }, []);

  const login = async (credentials) => {
    try {
      const response = await axios.post(`${process.env.REACT_APP_API_URL}/api/auth/user/login`, credentials, {
        headers: { 'Content-Type': 'application/json' },
      });
      if (response.data.success) {
        localStorage.setItem('token', response.data.data.token);
        localStorage.setItem('role', 'USER');
        setIsAuthenticated(true);
        setUserRole('USER');
        navigate('/client/dashboard');
      } else {
        throw new Error(response.data.message);
      }
    } catch (error) {
      throw error;
    }
  };

  const adminLogin = async (credentials) => {
    try {
      const response = await axios.post(`${process.env.REACT_APP_API_URL}/api/auth/admin/login`, credentials, {
        headers: { 'Content-Type': 'application/json' },
      });
      if (response.data.success) {
        localStorage.setItem('adminToken', response.data.data.token);
        localStorage.setItem('role', 'ADMIN');
        setIsAuthenticated(true);
        setUserRole('ADMIN');
        navigate('/admin');
      } else {
        throw new Error(response.data.message);
      }
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('adminToken');
    localStorage.removeItem('role');
    setIsAuthenticated(false);
    setUserRole(null);
    navigate('/');
  };

  const register = async (userData) => {
    try {
      const response = await axios.post(`${process.env.REACT_APP_API_URL}/api/auth/user/register`, userData, {
        headers: { 'Content-Type': 'application/json' },
      });
      if (response.data.success) {
        navigate('/login');
      } else {
        throw new Error(response.data.message);
      }
    } catch (error) {
      throw error;
    }
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, userRole, login, adminLogin, logout, register }}>
      <Routes>
        {/* Utilisateur */}
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin/*" element={isAuthenticated && userRole === 'ADMIN' ? <Admin /> : <Navigate to="/admin/login" />} />
        <Route path="/register" element={<Register />} />
        <Route path="/reset" element={<Reset />} />
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* Client - Routes imbriquées */}
        <Route
          path="/client"
          element={isAuthenticated && userRole === 'USER' ? <PageClient /> : <Navigate to="/login" />}
        >
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="new-declaration" element={<NewDeclaration />} />
          <Route path="payments" element={<Payments />} />
          <Route path="history" element={<History />} />
          <Route path="settings" element={<Settings />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="assistance" element={<Assistance />} />
          <Route path="profile" element={<Profile />} />
          <Route path="logout" element={<Navigate to="/" replace />} onEnter={logout} />
          <Route path="*" element={<Navigate to="/client/dashboard" replace />} />
        </Route>

        {/* Route par défaut pour les chemins non trouvés */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthContext.Provider>
  );
}

function AppWrapper() {
  return (
    <Router>
      <App />
    </Router>
  );
}

export default AppWrapper;