import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Topbar from './Topbar';
import Dashboard from './Dashboard';
import NewDeclaration from './NewDeclaration';
import Payments from './Payments';
import History from './History';
import Settings from './Settings';
import Notifications from './Notifications';
import Assistance from './Assistance';

function PageClient({ setLanguage, language }) {
  return (
    <div>
      <Topbar setLanguage={setLanguage} language={language} />
      <main style={{ 
        marginTop: '70px', // Match topbar height
        minHeight: 'calc(100vh - 70px)', // Full viewport height minus topbar
        width: '100%',
        boxSizing: 'border-box'
      }}>
        <Routes>
          <Route path="/" element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="new-declaration" element={<NewDeclaration />} />
          <Route path="payments" element={<Payments />} />
          <Route path="history" element={<History />} />
          <Route path="settings" element={<Settings />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="assistance" element={<Assistance />} />
          <Route path="*" element={<Navigate to="dashboard" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default PageClient;