import React, { useState, useEffect } from 'react';
import { FaFileAlt, FaCheckCircle, FaCreditCard, FaMoneyBillWave, FaUsers} from 'react-icons/fa';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';
import axios from 'axios';
import './DashboardAdmin.css';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

const DashboardAdmin = () => {
  const [stats, setStats] = useState({
    declarations: 0,
    validated: 0,
    payments: 0,
    totalAmount: 0,
    activeUsers: 0,
    recettes: { tva: 0, irsa: 0, is: 0, ir: 0 }
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/admin/payments/stats`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      const data = response.data.data;
      setStats({
        declarations: (data.confirmed || 0) + (data.pending || 0) + (data.failed || 0),
        validated: data.confirmed || 0,
        payments: data.confirmed || 0,
        totalAmount: data.totalAmount || 0,
        activeUsers: data.activeUsers || 0,
        recettes: data.recettes || { tva: 0, irsa: 0, is: 0, ir: 0 }
      });
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors du chargement des statistiques');
    } finally {
      setLoading(false);
    }
  };

  const chartData = {
    payments: {
      labels: ['Confirmés', 'En Attente', 'Rejetés'],
      datasets: [{
        data: [
          stats.validated || 0,
          (stats.declarations - stats.validated - (stats.declarations - stats.payments)) || 0,
          (stats.declarations - stats.payments) || 0
        ],
        backgroundColor: ['#28a745', '#ffc107', '#dc3545'],
        borderWidth: 0
      }]
    },
    recettes: {
      labels: ['TVA', 'IRSA', 'IS', 'IR'],
      datasets: [{
        label: 'Montant (Ar)',
        data: [
          stats.recettes?.tva || 0,
          stats.recettes?.irsa || 0,
          stats.recettes?.is || 0,
          stats.recettes?.ir || 0
        ],
        backgroundColor: ['#667eea', '#764ba2', '#06b6d4', '#10b981'],
        borderRadius: 8
      }]
    }
  };

  return (
    <div className="dashboard-admin">
      {loading && <div className="loading">Chargement...</div>}
      {error && <div className="error-message">Erreur: {error}</div>}
      <div className="dashboard-header">
        <h1>Tableau de Bord Admin</h1>
        <p>Gérez les déclarations, paiements et utilisateurs en temps réel</p>
      </div>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-content">
            <div className="stat-info">
              <h3>{stats.declarations}</h3>
              <p>Déclarations Totales</p>
            </div>
            <FaFileAlt className="stat-icon" style={{ color: '#667eea' }} />
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-content">
            <div className="stat-info">
              <h3>{stats.validated}</h3>
              <p>Déclarations Validées</p>
            </div>
            <FaCheckCircle className="stat-icon" style={{ color: '#28a745' }} />
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-content">
            <div className="stat-info">
              <h3>{stats.payments}</h3>
              <p>Paiements Confirmés</p>
            </div>
            <FaCreditCard className="stat-icon" style={{ color: '#06b6d4' }} />
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-content">
            <div className="stat-info">
              <h3>{stats.totalAmount.toLocaleString('fr-FR')} Ar</h3>
              <p>Montant Collecté</p>
            </div>
            <FaMoneyBillWave className="stat-icon" style={{ color: '#10b981' }} />
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-content">
            <div className="stat-info">
              <h3>{stats.activeUsers}</h3>
              <p>Utilisateurs Actifs</p>
            </div>
            <FaUsers className="stat-icon" style={{ color: '#764ba2' }} />
          </div>
        </div>
      </div>
      <div className="charts-section">
        <div className="chart-container large">
          <div className="chart-header">
            <h3>Répartition des Paiements</h3>
          </div>
          <Pie data={chartData.payments} options={{ responsive: true, plugins: { legend: { position: 'bottom' } } }} />
        </div>
        <div className="chart-container">
          <div className="chart-header">
            <h3>Recettes par Type d'Impôt</h3>
          </div>
          <Bar data={chartData.recettes} options={{ responsive: true, plugins: { legend: { position: 'bottom' } } }} />
        </div>
      </div>
    </div>
  );
};

export default DashboardAdmin;