import React, { useState, useEffect } from 'react';
import { 
  FaFileAlt, 
  FaCheckCircle, 
  FaCreditCard, 
  FaMoneyBillWave, 
  FaBell,
  FaExclamationTriangle,
  FaPlus,
  FaSearch,
  FaDownload,
  FaMobileAlt,
  FaUniversity,
  FaMoneyCheck
} from 'react-icons/fa';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  ResponsiveContainer
} from 'recharts';
import './DashboardAdmin.css';

const DashboardAdmin = () => {
  const [stats, setStats] = useState({
    declarations: 1245,
    validated: 980,
    payments: 850,
    totalAmount: '750M Ar',
    notifications: 1200
  });

  const [evolutionData] = useState([
    { month: 'Jan', declarations: 800 },
    { month: 'Fév', declarations: 950 },
    { month: 'Mar', declarations: 1200 },
    { month: 'Avr', declarations: 1100 },
    { month: 'Mai', declarations: 1350 },
    { month: 'Juin', declarations: 1450 },
    { month: 'Juil', declarations: 1300 },
    { month: 'Aoû', declarations: 1245 }
  ]);

  const [paymentData] = useState([
    { name: 'Mobile Money', value: 60, color: '#28a745' },
    { name: 'Virement bancaire', value: 35, color: '#007bff' },
    { name: 'Autres', value: 5, color: '#ffc107' }
  ]);

  const [weeklyRevenue] = useState([
    { week: 'S1', amount: 180 },
    { week: 'S2', amount: 220 },
    { week: 'S3', amount: 195 },
    { week: 'S4', amount: 155 }
  ]);

  const [recentActivity] = useState([
    {
      id: 1,
      type: 'declaration',
      message: 'Contribuable Rakoto a soumis une déclaration',
      time: '18/08 à 14h30',
      icon: FaFileAlt
    },
    {
      id: 2,
      type: 'payment',
      message: 'Paiement Mobile Money de 2M Ar confirmé',
      time: '18/08 à 13h45',
      icon: FaCreditCard
    },
    {
      id: 3,
      type: 'notification',
      message: 'Rappel envoyé à Contribuable Rabe',
      time: '18/08 à 12h15',
      icon: FaBell
    },
    {
      id: 4,
      type: 'declaration',
      message: 'Contribuable Aina a validé sa déclaration',
      time: '18/08 à 11h20',
      icon: FaCheckCircle
    }
  ]);

  const [alerts] = useState([
    {
      id: 1,
      message: '50 déclarations en attente de validation',
      type: 'warning',
      count: 50
    },
    {
      id: 2,
      message: '10 paiements bancaires à vérifier',
      type: 'danger',
      count: 10
    }
  ]);

  const statsCards = [
    {
      title: 'Déclarations soumises',
      value: stats.declarations,
      icon: FaFileAlt,
      color: '#007bff',
      bgColor: '#e3f2fd'
    },
    {
      title: 'Déclarations validées',
      value: stats.validated,
      icon: FaCheckCircle,
      color: '#28a745',
      bgColor: '#e8f5e8'
    },
    {
      title: 'Paiements effectués',
      value: stats.payments,
      icon: FaCreditCard,
      color: '#17a2b8',
      bgColor: '#e0f7fa'
    },
    {
      title: 'Montant encaissé',
      value: stats.totalAmount,
      icon: FaMoneyBillWave,
      color: '#ffc107',
      bgColor: '#fff8e1'
    },
    {
      title: 'Notifications envoyées',
      value: stats.notifications,
      icon: FaBell,
      color: '#6f42c1',
      bgColor: '#f3e5f5'
    }
  ];

  const quickActions = [
    {
      title: 'Nouvelle déclaration',
      icon: FaPlus,
      color: '#28a745',
      action: () => console.log('Nouvelle déclaration')
    },
    {
      title: 'Rechercher contribuable',
      icon: FaSearch,
      color: '#007bff',
      action: () => console.log('Rechercher')
    },
    {
      title: 'Exporter rapport',
      icon: FaDownload,
      color: '#17a2b8',
      action: () => console.log('Exporter')
    }
  ];

  return (
    <div className="dashboard-admin">
      <div className="dashboard-header">
        <h1>Tableau de bord Administrateur</h1>
        <p>Vue d'ensemble des activités fiscales</p>
      </div>

      <div className="stats-grid">
        {statsCards.map((card, index) => {
          const IconComponent = card.icon;
          return (
            <div key={index} className="stat-card" style={{ backgroundColor: card.bgColor }}>
              <div className="stat-content">
                <div className="stat-info">
                  <h3>{card.value.toLocaleString ? card.value.toLocaleString() : card.value}</h3>
                  <p>{card.title}</p>
                </div>
                <div className="stat-icon" style={{ color: card.color }}>
                  <IconComponent />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="charts-section">
        <div className="chart-container large">
          <div className="chart-header">
            <h3>Évolution des déclarations</h3>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={evolutionData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="declarations" stroke="#007bff" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-container medium">
          <div className="chart-header">
            <h3>Répartition des paiements</h3>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={paymentData}
                cx="50%"
                cy="50%"
                outerRadius={80}
                dataKey="value"
                label={({ name, value }) => `${name}: ${value}%`}
              >
                {paymentData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="payment-legend">
            <div className="legend-item">
              <FaMobileAlt style={{ color: '#28a745' }} />
              <span>Mobile Money (60%)</span>
            </div>
            <div className="legend-item">
              <FaUniversity style={{ color: '#007bff' }} />
              <span>Virement bancaire (35%)</span>
            </div>
            <div className="legend-item">
              <FaMoneyCheck style={{ color: '#ffc107' }} />
              <span>Autres (5%)</span>
            </div>
          </div>
        </div>

        <div className="chart-container medium">
          <div className="chart-header">
            <h3>Recettes par semaine (M Ar)</h3>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={weeklyRevenue}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="week" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="amount" fill="#17a2b8" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bottom-section">
        <div className="recent-activity">
          <div className="section-header">
            <h3>Activité récente</h3>
          </div>
          <div className="activity-timeline">
            {recentActivity.map((activity) => {
              const IconComponent = activity.icon;
              return (
                <div key={activity.id} className="activity-item">
                  <div className="activity-icon">
                    <IconComponent />
                  </div>
                  <div className="activity-content">
                    <p className="activity-message">{activity.message}</p>
                    <span className="activity-time">{activity.time}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="alerts-actions">
          <div className="alerts-section">
            <div className="section-header">
              <h3>Alertes</h3>
            </div>
            <div className="alerts-list">
              {alerts.map((alert) => (
                <div key={alert.id} className={`alert-item ${alert.type}`}>
                  <FaExclamationTriangle className="alert-icon" />
                  <div className="alert-content">
                    <p>{alert.message}</p>
                    <span className="alert-count">{alert.count}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="quick-actions">
            <div className="section-header">
              <h3>Actions rapides</h3>
            </div>
            <div className="actions-grid">
              {quickActions.map((action, index) => {
                const IconComponent = action.icon;
                return (
                  <button 
                    key={index} 
                    className="action-btn"
                    onClick={action.action}
                    style={{ borderColor: action.color, color: action.color }}
                  >
                    <IconComponent className="action-icon" />
                    <span>{action.title}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardAdmin;