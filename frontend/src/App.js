import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Pages utilisateur
import Login from './components/Login';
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

const App = () => {
  return (
    <Router>
      <Routes>
        {/* Utilisateur */}
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin/*" element={<Admin />} />
        <Route path="/register" element={<Register />} />
        <Route path="/reset" element={<Reset />} />

        {/* Client - Routes imbriquées */}
        <Route path="/client" element={<PageClient />}>
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="new-declaration" element={<NewDeclaration />} />
          <Route path="payments" element={<Payments />} />
          <Route path="history" element={<History />} />
          <Route path="settings" element={<Settings />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="assistance" element={<Assistance />} />
          <Route path="profile" element={<Profile />} />
          <Route path="logout" element={<Navigate to="/" replace />} />
          <Route path="*" element={<Navigate to="/client/dashboard" replace />} />
        </Route>

        {/* Route par défaut pour les chemins non trouvés */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
};

export default App;