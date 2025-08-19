import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Topbar from './TopbarAdmin';
import Sidebar from './SidebarAdmin';
import DashboardAdmin from './DashboardAdmin';
import DeclarationAdmin from './DeclarationAdmin';
import PayementAdmin from './PayementAdmin';
import HistoriqueAdmin from './HistoriqueAdmin';
import NotificationAdmin from './NotificationAdmin';
import Support from './Support';
import Rapport from './Rapport';
import UtilisateursAdmin from './UtilisateursAdmin';
import SettingAdmin from './SettingAdmin';

function Admin() {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <Sidebar />

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* Topbar */}
        <Topbar />

        {/* Contenu principal */}
        <main style={{ padding: '20px', flex: 1 }}>
          <Routes>
            {/* Route par défaut - redirige vers dashboard */}
            <Route path="/" element={<Navigate to="dashboard" replace />} />
            
            {/* Routes des pages */}
            <Route path="dashboard" element={<DashboardAdmin />} />
            <Route path="declarations" element={<DeclarationAdmin />} />
            <Route path="paiements" element={<PayementAdmin />} />
            <Route path="historique" element={<HistoriqueAdmin />} />
            <Route path="utilisateursAdmin" element={<UtilisateursAdmin />} />
            <Route path="notifications" element={<NotificationAdmin />} />
            <Route path="support" element={<Support />} />
            <Route path="rapports" element={<Rapport />} />
            <Route path="parametres" element={<SettingAdmin />} />

            {/* Route de fallback */}
            <Route path="*" element={<Navigate to="dashboard" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default Admin;