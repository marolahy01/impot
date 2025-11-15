import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';

// Pages utilisateur
import Login from './components/Login';
import AdminLogin from './components/AdminLogin';
import Register from './components/Register';
import Reset from './components/Reset';

// Pages principales
import PageClient from './components/PageClient/PageClient';
import Admin from './components/PageAdmin/Admin';

// Composants client
import Dashboard from './components/PageClient/Dashboard';
import NewDeclaration from './components/PageClient/NewDeclaration';
import Payments from './components/PageClient/Payments';
import History from './components/PageClient/History';
import Settings from './components/PageClient/Settings';
import NotificationsClient from './components/PageClient/NotificationsClient';
import Assistance from './components/PageClient/Assistance';

// Composants admin
import DashboardAdmin from './components/PageAdmin/DashboardAdmin';
import DeclarationAdmin from './components/PageAdmin/DeclarationAdmin';
import UtilisateursAdmin from './components/PageAdmin/UtilisateursAdmin';
import NotificationAdmin from './components/PageAdmin/NotificationAdmin';
import HistoriqueAdmin from './components/PageAdmin/HistoriqueAdmin';

// Auth Context
export const AuthContext = React.createContext();

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(null);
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

      const validationEndpoint = role === 'admin' 
        ? '/api/auth/admin/validate' 
        : '/api/auth/client/validate';

      try {
        const response = await axios.get(
          `${process.env.REACT_APP_API_URL || 'http://localhost:8080'}${validationEndpoint}`,
          {
            headers: { 
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json' 
            },
            timeout: 15000,
          }
        );

        if (response.data.success) {
          setIsAuthenticated(true);
          setUserRole(role);
          console.log('✅ Token validated:', { role, token: token.substring(0, 20) + '...' });
        } else {
          throw new Error(response.data.message || 'Token invalide');
        }
      } catch (error) {
        console.error('❌ Erreur de validation du token:', error.message);
        setError(error.response?.data?.message || 'Erreur de validation du token');
        
        // Nettoyer le localStorage
        localStorage.removeItem('token');
        localStorage.removeItem('authToken');
        localStorage.removeItem('adminToken');
        localStorage.removeItem('role');
        localStorage.removeItem('user_data');
        localStorage.removeItem('user');
        
        setIsAuthenticated(false);
        setUserRole(null);
      }
    };

    validateToken();
  }, []);

  const login = async (credentials) => {
    try {
      const response = await axios.post(
        `${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/auth/user/login`,
        credentials,
        { headers: { 'Content-Type': 'application/json' } }
      );

      if (response.data.success) {
        const { token, userType, userData } = response.data.data;
        
        // Stocker dans TOUS les emplacements pour compatibilité
        localStorage.setItem('token', token);
        localStorage.setItem('authToken', token);
        localStorage.setItem('role', userType);
        localStorage.setItem('user_data', JSON.stringify(response.data.data));
        localStorage.setItem('user', JSON.stringify(userData));
        
        setIsAuthenticated(true);
        setUserRole(userType);
        setError('');
        
        console.log('✅ Login successful:', { userType, token: token.substring(0, 20) + '...' });
        
        return userType === 'admin' ? '/admin/dashboard' : '/client/dashboard';
      } else {
        throw new Error(response.data.message || 'Connexion échouée');
      }
    } catch (error) {
      console.error('❌ Login error:', error);
      setError(error.response?.data?.message || 'Erreur lors de la connexion');
      throw error;
    }
  };

  const adminLogin = async (credentials) => {
    try {
      const response = await axios.post(
        `${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/auth/admin/login`,
        credentials,
        { headers: { 'Content-Type': 'application/json' } }
      );

      if (response.data.success) {
        const { token, userType, userData } = response.data.data;
        
        // Stocker dans TOUS les emplacements pour compatibilité
        localStorage.setItem('token', token);
        localStorage.setItem('authToken', token);
        localStorage.setItem('adminToken', token);
        localStorage.setItem('role', userType);
        localStorage.setItem('user_data', JSON.stringify(response.data.data));
        localStorage.setItem('user', JSON.stringify(userData));
        
        setIsAuthenticated(true);
        setUserRole(userType);
        setError('');
        
        console.log('✅ Admin login successful:', { token: token.substring(0, 20) + '...' });
        
        return '/admin/dashboard';
      } else {
        throw new Error(response.data.message || 'Connexion admin échouée');
      }
    } catch (error) {
      console.error('❌ Admin login error:', error);
      setError(error.response?.data?.message || 'Erreur lors de la connexion admin');
      throw error;
    }
  };

  const logout = () => {
    console.log('🚪 Logging out...');
    
    // Nettoyer TOUT le localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('authToken');
    localStorage.removeItem('adminToken');
    localStorage.removeItem('role');
    localStorage.removeItem('user_data');
    localStorage.removeItem('user');
    
    // Nettoyer sessionStorage
    sessionStorage.clear();
    
    setIsAuthenticated(false);
    setUserRole(null);
    setError('');
    
    console.log('✅ Logged out successfully');
  };

  const register = async (userData) => {
    try {
      const response = await axios.post(
        `${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/auth/user/register`,
        userData,
        { headers: { 'Content-Type': 'application/json' } }
      );

      if (response.data.success) {
        setError('');
        console.log('✅ Registration successful');
        return true;
      } else {
        throw new Error(response.data.message || 'Erreur d\'inscription');
      }
    } catch (error) {
      console.error('❌ Registration error:', error);
      setError(error.response?.data?.message || 'Erreur d\'inscription');
      return false;
    }
  };

  // État de chargement
  if (isAuthenticated === null) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.loadingContent}>
          <div style={styles.spinner}></div>
          Validation en cours...
          {error && <div style={styles.error}>{error}</div>}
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
    <AuthContext.Provider value={{ 
      isAuthenticated, 
      userRole, 
      login, 
      adminLogin, 
      logout, 
      register 
    }}>
      <Routes>
        {/* Routes publiques */}
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/reset" element={<Reset />} />
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* Routes Client - Protégées */}
        <Route 
          path="/client" 
          element={
            isAuthenticated && userRole === 'client' 
              ? <PageClient /> 
              : <Navigate to="/login" replace />
          }
        >
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="new-declaration" element={<NewDeclaration />} />
          <Route path="payments" element={<Payments />} />
          <Route path="history" element={<History />} />
          <Route path="settings" element={<Settings />} />
          <Route path="notifications" element={<NotificationsClient />} />
          <Route path="assistance" element={<Assistance />} />
          <Route path="*" element={<Navigate to="/client/dashboard" replace />} />
        </Route>

        {/* Routes Admin - Protégées */}
        <Route 
          path="/admin" 
          element={
            isAuthenticated && userRole === 'admin' 
              ? <Admin /> 
              : <Navigate to="/admin/login" replace />
          }
        >
          <Route path="dashboard" element={<DashboardAdmin />} />
          <Route path="declarations" element={<DeclarationAdmin />} />
          <Route path="utilisateurs" element={<UtilisateursAdmin />} />
          <Route path="notifications" element={<NotificationAdmin />} />
          <Route path="historique" element={<HistoriqueAdmin />} />
          <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
        </Route>

        {/* Route de déconnexion */}
        <Route 
          path="/logout" 
          element={
            <Navigate 
              to="/" 
              replace 
              state={{ logout: true }}
            />
          }
        />

        {/* Route par défaut */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthContext.Provider>
  );
}

// Styles en ligne
const styles = {
  loadingContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    fontSize: '18px',
    backgroundColor: '#1a1a1a',
    color: '#ffffff',
  },
  loadingContent: {
    textAlign: 'center',
  },
  spinner: {
    width: '50px',
    height: '50px',
    border: '5px solid #333',
    borderTop: '5px solid #007bff',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
    margin: '0 auto 20px',
  },
  error: {
    color: 'red',
    marginTop: '10px',
  },
};

// Wrapper avec Router
function AppWrapper() {
  return (
    <Router>
      <App />
    </Router>
  );
}

export default AppWrapper;