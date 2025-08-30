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
import Profile from './components/PageClient/Profile';

// Auth Context
export const AuthContext = React.createContext();

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(null); // null for loading state
  const [userRole, setUserRole] = useState(null);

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
        const response = await axios.get(`${process.env.REACT_APP_API_URL || 'http://localhost:8000'}${validationEndpoint}`, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          timeout: 15000,
        });
        if (response.data.success) {
          setIsAuthenticated(true);
          setUserRole(role);
          console.log('Token validated:', { role, token });
        } else {
          throw new Error(response.data.message || 'Token validation failed');
        }
      } catch (error) {
        console.error('Token validation error:', error.message);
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
        headers: { 'Content-Type': 'application/json' },
      });
      if (response.data.success) {
        localStorage.setItem('token', response.data.data.token);
        localStorage.setItem('role', response.data.data.userType);
        localStorage.setItem('user_data', JSON.stringify({
          identifier: credentials.identifier,
          user_type: response.data.data.userType,
          is_verified: response.data.data.isVerified,
        }));
        setIsAuthenticated(true);
        setUserRole(response.data.data.userType);
        const redirectPath = response.data.data.isVerified ? 
          (response.data.data.userType === 'admin' ? '/admin/dashboard' : '/client/dashboard') : 
          '/verify';
        console.log('Login success:', { isAuthenticated: true, userRole: response.data.data.userType, redirectPath });
        return redirectPath;
      } else {
        throw new Error(response.data.message || 'Connexion échouée');
      }
    } catch (error) {
      console.error('Login error:', error.response?.data, error.message);
      throw new Error(error.response?.data?.message || error.message || 'Erreur de connexion au serveur');
    }
  };

  const adminLogin = async (credentials) => {
    try {
      const response = await axios.post(`${process.env.REACT_APP_API_URL || 'http://localhost:8000'}/api/auth/admin/login`, credentials, {
        headers: { 'Content-Type': 'application/json' },
      });
      if (response.data.success) {
        localStorage.setItem('token', response.data.data.token);
        localStorage.setItem('role', response.data.data.userType);
        localStorage.setItem('user_data', JSON.stringify({
          identifier: credentials.identifier,
          user_type: response.data.data.userType,
          is_verified: response.data.data.isVerified,
        }));
        setIsAuthenticated(true);
        setUserRole(response.data.data.userType);
        const redirectPath = response.data.data.isVerified ? '/admin/dashboard' : '/verify';
        console.log('Admin login success:', { isAuthenticated: true, userRole: response.data.data.userType, redirectPath });
        return redirectPath;
      } else {
        throw new Error(response.data.message || 'Connexion admin échouée');
      }
    } catch (error) {
      console.error('Admin login error:', error.response?.data, error.message);
      throw new Error(error.response?.data?.message || error.message || 'Erreur de connexion au serveur');
    }
  };

  const logout = async () => {
    try {
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      localStorage.removeItem('user_data');
      setIsAuthenticated(false);
      setUserRole(null);
      return '/login';
    } catch (error) {
      throw new Error(error.message || 'Erreur lors de la déconnexion');
    }
  };

  const register = async (credentials) => {
    try {
      const response = await axios.post(`${process.env.REACT_APP_API_URL || 'http://localhost:8000'}/api/auth/user/register`, credentials, {
        headers: { 'Content-Type': 'application/json' },
      });
      if (response.data.success) {
        return '/login';
      } else {
        throw new Error(response.data.message || 'Inscription échouée');
      }
    } catch (error) {
      throw new Error(error.response?.data?.message || error.message || 'Erreur d\'inscription');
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
          <div
            style={{
              width: '50px',
              height: '50px',
              border: '5px solid #333',
              borderTop: '5px solid #007bff',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              margin: '0 auto 20px',
            }}
          ></div>
          Validation en cours...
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
        <Route
          path="/client"
          element={isAuthenticated && userRole === 'client' ? <PageClient /> : <Navigate to="/login" />}
        >
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="new-declaration" element={<NewDeclaration />} />
          <Route path="payments" element={<Payments />} />
          <Route path="history" element={<History />} />
          <Route path="settings" element={<Settings />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="assistance" element={<Assistance />} />
          <Route path="profile" element={<Profile />} />
          <Route path="logout" element={<Navigate to="/" replace onEnter={logout} />} />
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