import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaPlus, FaCreditCard, FaDownload, FaExclamationTriangle, FaCheckCircle, FaClock, FaEye, FaChartLine, FaBell, FaQuestionCircle, FaExpand } from 'react-icons/fa';
import { Line, Doughnut, Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement, BarElement } from 'chart.js';
import { motion } from 'framer-motion';
import './Dashboard.css';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement, BarElement);

function Dashboard() {
  const [fullscreenChart, setFullscreenChart] = useState(null);
  const [showCharts, setShowCharts] = useState(false);

  const [userStats] = useState({
    totalBalance: 2450750,
    totalDeclarations: 12,
    pendingPayments: 3,
    completedDeclarations: 9,
  });

  const [recentDeclarations] = useState([
    { id: 1, type: 'Impôt sur le Revenu (IR)', date: '2025-03-15', status: 'Payé', amount: 1250500 },
    { id: 2, type: 'Taxe sur la Valeur Ajoutée (TVA)', date: '2025-03-10', status: 'En attente', amount: 850250 },
    { id: 3, type: 'Taxe Foncière Synthétique (TFS)', date: '2025-03-05', status: 'Soumis', amount: 350000 },
    { id: 4, type: 'Taxe Professionnelle', date: '2025-02-28', status: 'Payé', amount: 750000 },
    { id: 5, type: 'TVA', date: '2025-02-20', status: 'En retard', amount: 425750 },
  ]);

  const [notifications] = useState([
    { id: 1, type: 'warning', message: 'Paiement TVA dû avant le 31 mars', date: '2025-03-16' },
    { id: 2, type: 'success', message: 'Déclaration IR validée', date: '2025-03-15' },
    { id: 3, type: 'info', message: 'Nouveau taux TVA applicable dès avril', date: '2025-03-14' },
  ]);

  const [upcomingDeadlines] = useState([
    { type: 'TVA Trimestrielle', date: '2025-03-31', amount: 850250, urgent: true },
    { type: 'Impôt sur le Revenu (IR)', date: '2025-04-15', amount: 1250500, urgent: false },
    { type: 'Taxe Foncière Synthétique (TFS)', date: '2025-04-30', amount: 350000, urgent: false },
  ]);

  const monthlyData = {
    labels: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin'],
    datasets: [
      {
        label: 'Total déclarations',
        data: [2, 3, 4, 2, 5, 3],
        borderColor: '#667eea',
        backgroundColor: 'rgba(102, 126, 234, 0.1)',
        tension: 0.4,
        fill: true,
      },
    ],
  };

  const taxTypeData = {
    labels: ['IR', 'TVA', 'TFS', 'Taxe Professionnelle'],
    datasets: [
      {
        data: [45, 30, 15, 10],
        backgroundColor: ['#667eea', '#4facfe', '#43e97b', '#fa709a'],
        borderWidth: 3,
        borderColor: '#fff',
        hoverOffset: 15,
      },
    ],
  };

  const paymentData = {
    labels: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin'],
    datasets: [
      {
        label: 'Payé',
        data: [1200000, 1800000, 1500000, 2200000, 1900000, 2100000],
        backgroundColor: '#667eea',
        borderColor: '#5a6fd8',
        borderWidth: 2,
      },
      {
        label: 'En attente',
        data: [300000, 150000, 850000, 400000, 200000, 0],
        backgroundColor: '#4facfe',
        borderColor: '#2196f3',
        borderWidth: 2,
      },
    ],
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Payé':
        return <FaCheckCircle className="status-icon" style={{color: '#43e97b'}} />;
      case 'En attente':
        return <FaClock className="status-icon" style={{color: '#feca57'}} />;
      case 'Soumis':
        return <FaEye className="status-icon" style={{color: '#4facfe'}} />;
      case 'En retard':
        return <FaExclamationTriangle className="status-icon" style={{color: '#ff6b6b'}} />;
      default:
        return null;
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'warning':
        return <FaExclamationTriangle className="status-icon" style={{color: '#feca57'}} />;
      case 'success':
        return <FaCheckCircle className="status-icon" style={{color: '#43e97b'}} />;
      case 'info':
        return <FaBell className="status-icon" style={{color: '#4facfe'}} />;
      default:
        return null;
    }
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: '#1e3c72',
          font: { family: 'Inter', size: 14, weight: 'bold' },
        },
      },
    },
    scales: {
      x: {
        ticks: { color: '#666', font: { family: 'Inter', weight: 'bold' } },
        grid: { color: 'rgba(30, 60, 114, 0.1)' },
      },
      y: {
        ticks: { color: '#666', font: { family: 'Inter', weight: 'bold' } },
        grid: { color: 'rgba(30, 60, 114, 0.1)' },
      },
    },
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#1e3c72',
          font: { family: 'Inter', size: 14, weight: 'bold' },
          padding: 15,
        },
      },
    },
  };

  const handleStatClick = (chartType) => {
    if (!showCharts) {
      setShowCharts(true);
    }
    setFullscreenChart(chartType);
  };

  return (
    <div className="dashboard-container">
      {fullscreenChart && (
        <div className="fullscreen-overlay">
          <button className="fullscreen-close" onClick={() => setFullscreenChart(null)}>×</button>
          <div className="fullscreen-chart">
            {fullscreenChart === 'monthly' && <Line data={monthlyData} options={chartOptions} />}
            {fullscreenChart === 'taxType' && <Doughnut data={taxTypeData} options={doughnutOptions} />}
            {fullscreenChart === 'payment' && <Bar data={paymentData} options={chartOptions} />}
          </div>
        </div>
      )}
      
      <motion.div 
        initial={{ opacity: 0, y: 30 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ duration: 0.6 }} 
        className="dashboard-wrapper"
      >
        <motion.div 
          initial={{ opacity: 0, y: -20 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.5 }} 
          className="dashboard-header"
        >
          <h1 className="dashboard-title">Tableau de bord</h1>
          <div className="dashboard-actions">
            <Link to="/new-declaration" className="action-button new">
              <FaPlus /> Nouvelle déclaration
            </Link>
            <Link to="/payments" className="action-button payment">
              <FaCreditCard /> Effectuer un paiement
            </Link>
            <button className="action-button download">
              <FaDownload /> Télécharger reçu
            </button>
          </div>
        </motion.div>

        <div className="stats-grid">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }} 
            animate={{ opacity: 1, scale: 1 }} 
            transition={{ duration: 0.5, delay: 0.1 }} 
            onClick={() => handleStatClick('payment')} 
            className="stat-card balance"
            whileHover={{ scale: 1.05 }}
          >
            <div className="stat-icon"><FaCreditCard /></div>
            <div className="stat-content">
              <h3>Solde à payer</h3>
              <span>{userStats.totalBalance.toLocaleString('fr-MG')} MGA</span>
            </div>
            <FaExpand className="stat-expand" />
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }} 
            animate={{ opacity: 1, scale: 1 }} 
            transition={{ duration: 0.5, delay: 0.2 }} 
            onClick={() => handleStatClick('monthly')} 
            className="stat-card declarations"
            whileHover={{ scale: 1.05 }}
          >
            <div className="stat-icon"><FaChartLine /></div>
            <div className="stat-content">
              <h3>Total déclarations</h3>
              <span>{userStats.totalDeclarations}</span>
            </div>
            <FaExpand className="stat-expand" />
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }} 
            animate={{ opacity: 1, scale: 1 }} 
            transition={{ duration: 0.5, delay: 0.3 }} 
            onClick={() => handleStatClick('taxType')} 
            className="stat-card pending"
            whileHover={{ scale: 1.05 }}
          >
            <div className="stat-icon"><FaClock /></div>
            <div className="stat-content">
              <h3>Paiements en attente</h3>
              <span>{userStats.pendingPayments}</span>
            </div>
            <FaExpand className="stat-expand" />
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }} 
            animate={{ opacity: 1, scale: 1 }} 
            transition={{ duration: 0.5, delay: 0.4 }} 
            onClick={() => handleStatClick('payment')} 
            className="stat-card completed"
            whileHover={{ scale: 1.05 }}
          >
            <div className="stat-icon"><FaCheckCircle /></div>
            <div className="stat-content">
              <h3>Déclarations complétées</h3>
              <span>{userStats.completedDeclarations}</span>
            </div>
            <FaExpand className="stat-expand" />
          </motion.div>
        </div>

        <div className="content-grid">
          <motion.div 
            initial={{ opacity: 0, x: -20 }} 
            animate={{ opacity: 1, x: 0 }} 
            transition={{ duration: 0.5, delay: 0.5 }} 
            className="content-card"
          >
            <h2>Déclarations récentes</h2>
            <div>
              {recentDeclarations.map((declaration) => (
                <div key={declaration.id} className="declaration-item">
                  <div className="item-content">
                    {getStatusIcon(declaration.status)}
                    <div className="item-details">
                      <div className="item-type">{declaration.type}</div>
                      <div className="item-date">{new Date(declaration.date).toLocaleDateString('fr-FR')}</div>
                    </div>
                  </div>
                  <div className="item-amount">{declaration.amount.toLocaleString('fr-MG')} MGA</div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 20 }} 
            animate={{ opacity: 1, x: 0 }} 
            transition={{ duration: 0.5, delay: 0.6 }} 
            className="content-card"
          >
            <h2>Prochaines échéances</h2>
            <div>
              {upcomingDeadlines.map((deadline, index) => (
                <div key={index} className={`deadline-item ${deadline.urgent ? 'urgent' : ''}`}>
                  <div className="item-details">
                    <div className="item-type">{deadline.type}</div>
                    <div className="item-date">{new Date(deadline.date).toLocaleDateString('fr-FR')}</div>
                  </div>
                  <div className="item-amount">{deadline.amount.toLocaleString('fr-MG')} MGA</div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ duration: 0.5, delay: 0.7 }} 
            className="content-card"
          >
            <h2>Notifications récentes</h2>
            <div>
              {notifications.map((notification) => (
                <div key={notification.id} className="notification-item">
                  {getNotificationIcon(notification.type)}
                  <div className="notification-content">
                    <div className="notification-message">{notification.message}</div>
                    <div className="item-date">{new Date(notification.date).toLocaleDateString('fr-FR')}</div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ duration: 0.5, delay: 0.8 }} 
            className="content-card help-card"
          >
            <h2>Besoin d'aide ?</h2>
            <p>Notre équipe support est disponible pour vous accompagner.</p>
            <Link to="/assistance" className="help-button">
              <FaQuestionCircle /> Contacter le support
            </Link>
          </motion.div>
        </div>

        <div className={`charts-section ${showCharts ? 'show' : 'charts-hidden'}`}>
          <motion.div 
            initial={{ opacity: 0, y: 30 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ duration: 0.5, delay: 0.9 }} 
            className="chart-card"
          >
            <div className="chart-header">
              <h2>Évolution des déclarations</h2>
              <button className="chart-expand" onClick={() => handleStatClick('monthly')}>
                <FaExpand />
              </button>
            </div>
            <div className="chart-container">
              <Line data={monthlyData} options={chartOptions} />
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 30 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ duration: 0.5, delay: 1.0 }} 
            className="chart-card"
          >
            <div className="chart-header">
              <h2>Répartition par type de taxe</h2>
              <button className="chart-expand" onClick={() => handleStatClick('taxType')}>
                <FaExpand />
              </button>
            </div>
            <div className="chart-container">
              <Doughnut data={taxTypeData} options={doughnutOptions} />
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 30 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ duration: 0.5, delay: 1.1 }} 
            className="chart-card full-width"
          >
            <div className="chart-header">
              <h2>Historique des paiements</h2>
              <button className="chart-expand" onClick={() => handleStatClick('payment')}>
                <FaExpand />
              </button>
            </div>
            <div className="chart-container">
              <Bar data={paymentData} options={chartOptions} />
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}

export default Dashboard;