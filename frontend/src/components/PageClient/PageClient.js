import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Topbar from './Topbar';
import Dashboard from './Dashboard';
import NewDeclaration from './NewDeclaration';
import Payments from './Payments';
import History from './History';
import Settings from './Settings';
import NotificationsClient from './NotificationsClient';
import Assistance from './Assistance';

function PageClient({ setLanguage, language }) {
  return (
    <div className="page-client">
      <Topbar setLanguage={setLanguage} language={language} />
      <main style={{ 
        marginTop: '80px', // Match topbar height
        minHeight: 'calc(100vh - 80px)',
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
          <Route path="notifications" element={<NotificationsClient />} />
          <Route path="assistance" element={<Assistance />} />
          <Route path="*" element={<Navigate to="dashboard" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default PageClient;