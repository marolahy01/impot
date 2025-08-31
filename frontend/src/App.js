import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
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

// Composants admin imbriqués
import DeclarationAdmin from './components/PageAdmin/DeclarationAdmin';
import UtilisateursAdmin from './components/PageAdmin/UtilisateursAdmin';

// Auth Context
export const AuthContext = React.createContext();

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(null); // null for loading state
  const [userRole, setUserRole] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const validateToken = async () => {
      const token = localStorage.getItem('token');
      const role = localStorage.getItem('role');
      if (!token || !role) {
        setIsAuthenticated(false);
        setUserRole(null);
        return;
      }
      const validationEndpoint = role === 'admin' ? '/api/auth/admin/validate' : '/api/auth/client/validate';
      try {
        const response = await axios.get(`${process.env.REACT_APP_API_URL || 'http://localhost:8080'}${validationEndpoint}`, {
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
          timeout: 15000,
        });
        if (response.data.success) {
          setIsAuthenticated(true);
          setUserRole(role);
          console.log('Token validated:', { role, token });
        } else {
          throw new Error(response.data.message || 'Token invalide');
        }
      } catch (error) {
        console.error('Erreur de validation du token:', error.message);
        setError(error.response?.data?.message || 'Erreur de validation du token');
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        localStorage.removeItem('user_data');
        setIsAuthenticated(false);
        setUserRole(null);
      }
    };
    validateToken();
  }, []);

  const login = async (credentials) => {
    try {
      const response = await axios.post(`${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/auth/user/login`, credentials, {
        headers: { 'Content-Type': 'application/json' }
      });
      if (response.data.success) {
        const { token, userType } = response.data.data;
        localStorage.setItem('token', token);
        localStorage.setItem('role', userType);
        localStorage.setItem('user_data', JSON.stringify(response.data.data));
        setIsAuthenticated(true);
        setUserRole(userType);
        setError('');
        return userType === 'admin' ? '/admin/dashboard' : '/client/dashboard';
      } else {
        throw new Error(response.data.message || 'Connexion échouée');
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Erreur lors de la connexion');
      throw error;
    }
  };

  const adminLogin = async (credentials) => {
    try {
      const response = await axios.post(`${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/auth/admin/login`, credentials, {
        headers: { 'Content-Type': 'application/json' }
      });
      if (response.data.success) {
        const { token, userType } = response.data.data;
        localStorage.setItem('token', token);
        localStorage.setItem('role', userType);
        localStorage.setItem('user_data', JSON.stringify(response.data.data));
        setIsAuthenticated(true);
        setUserRole(userType);
        setError('');
        return '/admin/dashboard';
      } else {
        throw new Error(response.data.message || 'Connexion admin échouée');
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Erreur lors de la connexion admin');
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('user_data');
    setIsAuthenticated(false);
    setUserRole(null);
    setError('');
  };

  const register = async (userData) => {
    try {
      const response = await axios.post(`${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/auth/user/register`, userData, {
        headers: { 'Content-Type': 'application/json' }
      });
      if (response.data.success) {
        setError('');
        return true;
      } else {
        throw new Error(response.data.message || 'Erreur d\'inscription');
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Erreur d\'inscription');
      return false;
    }
  };

  if (isAuthenticated === null) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        fontSize: '18px',
        backgroundColor: '#1a1a1a',
        color: '#ffffff',
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '50px',
            height: '50px',
            border: '5px solid #333',
            borderTop: '5px solid #007bff',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 20px',
          }}></div>
          Validation en cours...
          {error && <div style={{ color: 'red', marginTop: '10px' }}>{error}</div>}
        </div>
        <style>
          {`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}
        </style>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated, userRole, login, adminLogin, logout, register }}>
      <Routes>
        {/* Utilisateur */}
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin/*" element={isAuthenticated && userRole === 'admin' ? <Admin /> : <Navigate to="/admin/login" />} />
        <Route path="/register" element={<Register />} />
        <Route path="/reset" element={<Reset />} />
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* Client - Routes imbriquées */}
        <Route path="/client" element={isAuthenticated && userRole === 'client' ? <PageClient /> : <Navigate to="/login" />}>
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="new-declaration" element={<NewDeclaration />} />
          <Route path="payments" element={<Payments />} />
          <Route path="history" element={<History />} />
          <Route path="settings" element={<Settings />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="assistance" element={<Assistance />} />
          <Route path="logout" element={<Navigate to="/" replace onEnter={logout} />} />
          <Route path="*" element={<Navigate to="/client/dashboard" replace />} />
        </Route>

        {/* Admin - Routes imbriquées */}
        <Route path="/admin" element={isAuthenticated && userRole === 'admin' ? <Admin /> : <Navigate to="/admin/login" />}>
          <Route path="dashboard" element={<DeclarationAdmin />} />
          <Route path="declarations" element={<DeclarationAdmin />} />
          <Route path="utilisateurs" element={<UtilisateursAdmin />} />
          <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
        </Route>

        {/* Route par défaut */}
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