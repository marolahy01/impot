import React from 'react';
import Chatbot from './Chatbot';

const Dashboard = () => {
  return (
    <div className="page-container">
      <h1>Tableau de Bord</h1>
      <div className="dashboard-grid">
        <div className="card">Statut des déclarations</div>
        <div className="card">Alertes</div>
        <div className="card">Paiements</div>
        <div className="card">Graphiques</div>
      </div>
      <Chatbot />
    </div>
  );
};

export default Dashboard;