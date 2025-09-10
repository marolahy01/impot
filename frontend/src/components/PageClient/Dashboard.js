import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  FaUser, 
  FaWallet, 
  FaFileAlt, 
  FaMoneyBillWave, 
  FaClock, 
  FaCheckCircle, 
  FaExclamationTriangle, 
  FaPlus, 
  FaEye,
  FaDownload,
  FaChartLine,
  FaBell,
  FaCalendarAlt,
  FaHistory,
  FaArrowUp,
  FaArrowDown,
  FaTimes
} from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import './Dashboard.css';

function Dashboard() {
  // États principaux
  const [userData, setUserData] = useState({
    id: null,
    nom: '',
    prenoms: '',
    email: '',
    nif: '',
    balance: 0,
    isVerified: true,
    isAdmin: false
  });
  const [dashboardStats, setDashboardStats] = useState({
    pendingPayments: 0,
    completedPayments: 0,
    totalDeclarations: 0,
    pendingDeclarations: 0
  });
  const [recentDeclarations, setRecentDeclarations] = useState([]);
  const [pendingPayments, setPendingPayments] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [upcomingDeadlines, setUpcomingDeadlines] = useState([]);
  const [notifications, setNotifications] = useState([]);
  
  // États de l'interface
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [weatherInfo, setWeatherInfo] = useState(null);

  // Récupération des données au chargement
  useEffect(() => {
    const initializeDashboard = async () => {
      setIsLoading(true);
      try {
        await Promise.all([
          fetchUserData(),
          fetchDashboardStats(),
          fetchRecentDeclarations(),
          fetchPendingPayments(),
          fetchRecentActivity(),
          fetchUpcomingDeadlines(),
          fetchNotifications()
        ]);
      } catch (err) {
        console.error('Erreur lors de l\'initialisation du dashboard:', err);
        setError('Erreur lors du chargement des données');
      } finally {
        setIsLoading(false);
      }
    };

    initializeDashboard();
  }, []);

  // Mise à jour de l'heure
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Récupération des données utilisateur
  const fetchUserData = async () => {
    const token = localStorage.getItem('token');
    const storedUserData = localStorage.getItem('user_data');

    if (!token || !storedUserData) {
      throw new Error('Utilisateur non authentifié');
    }

    try {
      const parsedUserData = JSON.parse(storedUserData);
      const userId = parsedUserData.userId || parsedUserData.id || 
                     parsedUserData.data?.id || parsedUserData.userData?.id;

      if (!userId) {
        throw new Error('ID utilisateur non trouvé');
      }

      const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:8080';
      const response = await axios.get(`${baseUrl}/api/users/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setUserData({
          id: response.data.data.id,
          nom: response.data.data.nom || '',
          prenoms: response.data.data.prenoms || '',
          email: response.data.data.email || '',
          nif: response.data.data.nif || '',
          balance: response.data.data.balance || 0,
          isVerified: response.data.data.isVerified || true,
          isAdmin: response.data.data.isAdmin || false
        });
      }
    } catch (err) {
      console.warn('Utilisation des données locales:', err.message);
      const parsedUserData = JSON.parse(storedUserData);
      setUserData({
        id: parsedUserData.userId || parsedUserData.id,
        nom: parsedUserData.nom || parsedUserData.userData?.nom || '',
        prenoms: parsedUserData.prenoms || parsedUserData.userData?.prenoms || '',
        email: parsedUserData.email || parsedUserData.userData?.email || '',
        nif: parsedUserData.nif || parsedUserData.userData?.nif || '',
        balance: parsedUserData.balance || parsedUserData.userData?.balance || 0,
        isVerified: parsedUserData.isVerified || parsedUserData.userData?.isVerified || true,
        isAdmin: parsedUserData.isAdmin || parsedUserData.userData?.isAdmin || false
      });
    }
  };

  // Récupération des statistiques du dashboard
  const fetchDashboardStats = async () => {
    const token = localStorage.getItem('token');
    const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:8080';

    try {
      // Récupérer les déclarations de l'utilisateur
      const declarationsResponse = await axios.get(`${baseUrl}/api/declarations/user`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      let declarations = [];
      if (declarationsResponse.data.success) {
        declarations = declarationsResponse.data.data || [];
      }

      // Récupérer les paiements de l'utilisateur
      let payments = [];
      try {
        const userId = userData.id;
        const paymentsResponse = await axios.get(`${baseUrl}/api/payments/user/${userId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (paymentsResponse.data.success) {
          payments = paymentsResponse.data.data || [];
        }
      } catch (paymentErr) {
        console.warn('Paiements non disponibles:', paymentErr.message);
      }

      // Calculer les statistiques
      const stats = {
        totalDeclarations: declarations.length,
        pendingDeclarations: declarations.filter(d => d.status === 'en_attente').length,
        completedDeclarations: declarations.filter(d => d.status === 'validee' || d.status === 'payee').length,
        pendingPayments: payments.filter(p => p.status === 'en_attente').length,
        completedPayments: payments.filter(p => p.status === 'confirme').length,
        totalPaymentsAmount: payments.reduce((sum, p) => sum + (p.paymentAmount || 0), 0)
      };

      setDashboardStats(stats);
    } catch (err) {
      console.error('Erreur lors de la récupération des stats:', err);
      // Valeurs par défaut en cas d'erreur
      setDashboardStats({
        totalDeclarations: 0,
        pendingDeclarations: 0,
        completedDeclarations: 0,
        pendingPayments: 0,
        completedPayments: 0,
        totalPaymentsAmount: 0
      });
    }
  };

  // Récupération des déclarations récentes
  const fetchRecentDeclarations = async () => {
    const token = localStorage.getItem('token');
    const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:8080';

    try {
      const response = await axios.get(`${baseUrl}/api/declarations/user`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        const declarations = response.data.data || [];
        const recent = declarations
          .sort((a, b) => new Date(b.createdAt || b.dateSoumission) - new Date(a.createdAt || a.dateSoumission))
          .slice(0, 5);
        setRecentDeclarations(recent);
      }
    } catch (err) {
      console.error('Erreur récupération déclarations:', err);
      setRecentDeclarations([]);
    }
  };

  // Récupération des paiements en attente
  const fetchPendingPayments = async () => {
    const token = localStorage.getItem('token');
    const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:8080';

    try {
      const userId = userData.id;
      if (!userId) return;

      const response = await axios.get(`${baseUrl}/api/payments/user/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        const payments = response.data.data || [];
        const pending = payments
          .filter(p => p.status === 'en_attente')
          .slice(0, 5);
        setPendingPayments(pending);
      }
    } catch (err) {
      console.error('Erreur récupération paiements:', err);
      setPendingPayments([]);
    }
  };

  // Récupération de l'activité récente
  const fetchRecentActivity = async () => {
    try {
      // Combiner les déclarations et paiements récents pour créer l'activité
      const activities = [];

      // Ajouter les déclarations récentes
      recentDeclarations.forEach(decl => {
        activities.push({
          id: `decl_${decl.id}`,
          type: 'declaration',
          action: decl.status === 'en_attente' ? 'Déclaration soumise' : 
                  decl.status === 'validee' ? 'Déclaration validée' : 'Déclaration payée',
          description: `Déclaration ${decl.typeImpot} - ${decl.periode}`,
          date: decl.createdAt || decl.dateSoumission,
          status: decl.status,
          amount: decl.montant
        });
      });

      // Ajouter les paiements récents
      pendingPayments.forEach(payment => {
        activities.push({
          id: `payment_${payment.id}`,
          type: 'payment',
          action: 'Paiement en attente',
          description: `Paiement ${payment.typeImpot}`,
          date: payment.dateCreation,
          status: payment.status,
          amount: payment.paymentAmount
        });
      });

      // Trier par date et prendre les 10 plus récents
      const sortedActivities = activities
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 10);

      setRecentActivity(sortedActivities);
    } catch (err) {
      console.error('Erreur création activité récente:', err);
      setRecentActivity([]);
    }
  };

  // Récupération des échéances à venir
  const fetchUpcomingDeadlines = async () => {
    try {
      const deadlines = [];
      
      // Ajouter les échéances des paiements en attente
      pendingPayments.forEach(payment => {
        if (payment.declaration?.deadlineDate) {
          const deadline = new Date(payment.declaration.deadlineDate);
          const today = new Date();
          const daysRemaining = Math.ceil((deadline - today) / (1000 * 60 * 60 * 24));
          
          deadlines.push({
            id: payment.id,
            title: `Paiement ${payment.typeImpot}`,
            date: payment.declaration.deadlineDate,
            daysRemaining: daysRemaining,
            urgent: daysRemaining <= 7,
            type: 'payment',
            amount: payment.paymentAmount
          });
        }
      });

      // Ajouter des échéances fiscales génériques
      const currentYear = new Date().getFullYear();
      const genericDeadlines = [
        {
          id: 'tva_q1',
          title: 'Déclaration TVA T1',
          date: `${currentYear}-04-30`,
          type: 'declaration'
        },
        {
          id: 'ir_annual',
          title: 'Déclaration IR annuelle',
          date: `${currentYear}-05-31`,
          type: 'declaration'
        },
        {
          id: 'is_annual',
          title: 'Déclaration IS',
          date: `${currentYear}-06-30`,
          type: 'declaration'
        }
      ];

      genericDeadlines.forEach(deadline => {
        const deadlineDate = new Date(deadline.date);
        const today = new Date();
        const daysRemaining = Math.ceil((deadlineDate - today) / (1000 * 60 * 60 * 24));
        
        if (daysRemaining > 0 && daysRemaining <= 90) {
          deadlines.push({
            ...deadline,
            daysRemaining: daysRemaining,
            urgent: daysRemaining <= 30
          });
        }
      });

      // Trier par proximité
      const sortedDeadlines = deadlines
        .sort((a, b) => a.daysRemaining - b.daysRemaining)
        .slice(0, 5);

      setUpcomingDeadlines(sortedDeadlines);
    } catch (err) {
      console.error('Erreur récupération échéances:', err);
      setUpcomingDeadlines([]);
    }
  };

  // Récupération des notifications
  const fetchNotifications = async () => {
    try {
      const notifs = [];

      // Notifications basées sur les paiements en attente
      if (pendingPayments.length > 0) {
        notifs.push({
          id: 'pending_payments',
          type: 'warning',
          title: 'Paiements en attente',
          message: `Vous avez ${pendingPayments.length} paiement(s) en attente`,
          date: new Date(),
          read: false
        });
      }

      // Notifications pour les échéances urgentes
      const urgentDeadlines = upcomingDeadlines.filter(d => d.urgent);
      if (urgentDeadlines.length > 0) {
        notifs.push({
          id: 'urgent_deadlines',
          type: 'error',
          title: 'Échéances urgentes',
          message: `${urgentDeadlines.length} échéance(s) dans moins de 30 jours`,
          date: new Date(),
          read: false
        });
      }

      // Notification de bienvenue pour nouveau solde
      if (userData.balance > 0) {
        notifs.push({
          id: 'balance_update',
          type: 'info',
          title: 'Solde disponible',
          message: `Votre solde actuel est de ${formatCurrency(userData.balance)}`,
          date: new Date(),
          read: true
        });
      }

      setNotifications(notifs);
    } catch (err) {
      console.error('Erreur récupération notifications:', err);
      setNotifications([]);
    }
  };

  // Exécuter fetchRecentActivity après la récupération des autres données
  useEffect(() => {
    if (recentDeclarations.length > 0 || pendingPayments.length > 0) {
      fetchRecentActivity();
    }
  }, [recentDeclarations, pendingPayments]);

  // Exécuter fetchUpcomingDeadlines et fetchNotifications après les paiements
  useEffect(() => {
    if (pendingPayments.length >= 0) {
      fetchUpcomingDeadlines();
      fetchNotifications();
    }
  }, [pendingPayments, userData.balance]);

  // Fonctions utilitaires
  const formatCurrency = (amount) => {
    if (amount === null || amount === undefined || isNaN(amount)) {
      return '0,00 Ar';
    }
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'MGA',
      minimumFractionDigits: 2
    }).format(amount);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('fr-FR');
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString('fr-FR');
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      'en_attente': { icon: FaClock, color: '#f39c12', text: 'En attente' },
      'validee': { icon: FaCheckCircle, color: '#27ae60', text: 'Validée' },
      'payee': { icon: FaCheckCircle, color: '#2ecc71', text: 'Payée' },
      'confirme': { icon: FaCheckCircle, color: '#27ae60', text: 'Confirmé' },
      'rejetee': { icon: FaExclamationTriangle, color: '#e74c3c', text: 'Rejetée' },
      'brouillon': { icon: FaFileAlt, color: '#95a5a6', text: 'Brouillon' }
    };

    const config = statusConfig[status] || statusConfig['en_attente'];
    const StatusIcon = config.icon;

    return (
      <span className="status-badge" style={{ color: config.color }}>
        <StatusIcon /> {config.text}
      </span>
    );
  };

  const dismissError = () => setError(null);

  const toggleNotifications = () => setShowNotifications(!showNotifications);

  const markNotificationAsRead = (notificationId) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === notificationId ? { ...notif, read: true } : notif
      )
    );
  };

  if (isLoading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Chargement de votre tableau de bord...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-container">
        {/* En-tête du dashboard */}
        <motion.div 
          className="dashboard-header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="header-content">
            <div className="welcome-section">
              <h1>
                Bonjour, {userData.prenoms} {userData.nom}
              </h1>
              <p className="welcome-subtitle">
                {currentTime.toLocaleDateString('fr-FR', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </p>
            </div>
            <div className="header-actions">
              <div className="time-display">
                {currentTime.toLocaleTimeString('fr-FR')}
              </div>
              <div className="notification-center">
                <button 
                  className="notification-btn"
                  onClick={toggleNotifications}
                  title="Notifications"
                >
                  <FaBell />
                  {notifications.filter(n => !n.read).length > 0 && (
                    <span className="notification-count">
                      {notifications.filter(n => !n.read).length}
                    </span>
                  )}
                </button>
              </div>
            </div>
          </div>
          
          {/* Message d'erreur */}
          {error && (
            <motion.div
              className="error-banner"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <FaExclamationTriangle />
              <span>{error}</span>
              <button onClick={dismissError} title="Fermer">
                <FaTimes />
              </button>
            </motion.div>
          )}
        </motion.div>

        {/* Panneau de notifications */}
        <AnimatePresence>
          {showNotifications && (
            <motion.div
              className="notifications-panel"
              initial={{ opacity: 0, x: 300 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 300 }}
              transition={{ duration: 0.3 }}
            >
              <div className="notifications-header">
                <h3>Notifications</h3>
                <button onClick={toggleNotifications}>
                  <FaTimes />
                </button>
              </div>
              <div className="notifications-content">
                {notifications.length === 0 ? (
                  <p className="no-notifications">Aucune notification</p>
                ) : (
                  notifications.map(notif => (
                    <div 
                      key={notif.id}
                      className={`notification-item ${notif.type} ${notif.read ? 'read' : 'unread'}`}
                      onClick={() => markNotificationAsRead(notif.id)}
                    >
                      <div className="notification-content">
                        <h4>{notif.title}</h4>
                        <p>{notif.message}</p>
                        <span className="notification-time">
                          {formatDateTime(notif.date)}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Cartes de statistiques */}
        <motion.div 
          className="stats-grid"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <div className="stat-card balance-card">
            <div className="stat-icon">
              <FaWallet />
            </div>
            <div className="stat-content">
              <h3>Solde disponible</h3>
              <p className="stat-value">{formatCurrency(userData.balance)}</p>
              <span className="stat-change">
                <FaArrowUp className="trend-up" /> Disponible pour paiements
              </span>
            </div>
          </div>

          <div className="stat-card declarations-card">
            <div className="stat-icon">
              <FaFileAlt />
            </div>
            <div className="stat-content">
              <h3>Déclarations</h3>
              <p className="stat-value">{dashboardStats.totalDeclarations}</p>
              <span className="stat-change">
                {dashboardStats.pendingDeclarations > 0 && (
                  <>
                    <FaClock className="trend-pending" /> 
                    {dashboardStats.pendingDeclarations} en attente
                  </>
                )}
                {dashboardStats.pendingDeclarations === 0 && (
                  <>
                    <FaCheckCircle className="trend-up" /> Toutes validées
                  </>
                )}
              </span>
            </div>
          </div>

          <div className="stat-card payments-card">
            <div className="stat-icon">
              <FaMoneyBillWave />
            </div>
            <div className="stat-content">
              <h3>Paiements</h3>
              <p className="stat-value">{dashboardStats.completedPayments}</p>
              <span className="stat-change">
                {dashboardStats.pendingPayments > 0 && (
                  <>
                    <FaClock className="trend-pending" /> 
                    {dashboardStats.pendingPayments} en attente
                  </>
                )}
                {dashboardStats.pendingPayments === 0 && (
                  <>
                    <FaCheckCircle className="trend-up" /> Tous confirmés
                  </>
                )}
              </span>
            </div>
          </div>

          <div className="stat-card activity-card">
            <div className="stat-icon">
              <FaChartLine />
            </div>
            <div className="stat-content">
              <h3>Activité récente</h3>
              <p className="stat-value">{recentActivity.length}</p>
              <span className="stat-change">
                <FaHistory className="trend-neutral" /> Actions ce mois
              </span>
            </div>
          </div>
        </motion.div>

        {/* Actions rapides */}
        <motion.div 
          className="quick-actions"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <h2>Actions rapides</h2>
          <div className="actions-grid">
            <Link to="/client/new-declaration" className="action-card">
              <div className="action-icon">
                <FaPlus />
              </div>
              <div className="action-content">
                <h3>Nouvelle déclaration</h3>
                <p>Créer une nouvelle déclaration fiscale</p>
              </div>
            </Link>

            <Link to="/client/payments" className="action-card">
              <div className="action-icon">
                <FaMoneyBillWave />
              </div>
              <div className="action-content">
                <h3>Effectuer un paiement</h3>
                <p>Payer vos impôts en ligne</p>
              </div>
            </Link>

            <Link to="/client/history" className="action-card">
              <div className="action-icon">
                <FaEye />
              </div>
              <div className="action-content">
                <h3>Consulter l'historique</h3>
                <p>Voir toutes vos transactions</p>
              </div>
            </Link>

            <Link to="/client/assistance" className="action-card">
              <div className="action-icon">
                <FaBell />
              </div>
              <div className="action-content">
                <h3>Obtenir de l'aide</h3>
                <p>Support et assistance</p>
              </div>
            </Link>
          </div>
        </motion.div>

        {/* Contenu principal - Grille de widgets */}
        <div className="dashboard-content">
          {/* Déclarations récentes */}
          <motion.div 
            className="dashboard-widget"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <div className="widget-header">
              <h3>
                <FaFileAlt /> Déclarations récentes
              </h3>
              <Link to="/client/history" className="view-all-link">
                Voir tout
              </Link>
            </div>
            <div className="widget-content">
              {recentDeclarations.length === 0 ? (
                <div className="empty-state">
                  <FaFileAlt className="empty-icon" />
                  <p>Aucune déclaration récente</p>
                  <Link to="/client/new-declaration" className="btn-primary">
                    Créer une déclaration
                  </Link>
                </div>
              ) : (
                <div className="declarations-list">
                  {recentDeclarations.map(declaration => (
                    <div key={declaration.id} className="declaration-item">
                      <div className="declaration-info">
                        <div className="declaration-type">
                          {declaration.typeImpot} - {declaration.periode}
                        </div>
                        <div className="declaration-amount">
                          {formatCurrency(declaration.montant)}
                        </div>
                      </div>
                      <div className="declaration-meta">
                        <div className="declaration-date">
                          {formatDate(declaration.dateSoumission)}
                        </div>
                        <div className="declaration-status">
                          {getStatusBadge(declaration.status)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>

          {/* Paiements en attente */}
          <motion.div 
            className="dashboard-widget"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <div className="widget-header">
              <h3>
                <FaClock /> Paiements en attente
              </h3>
              <Link to="/client/payments" className="view-all-link">
                Voir tout
              </Link>
            </div>
            <div className="widget-content">
              {pendingPayments.length === 0 ? (
                <div className="empty-state">
                  <FaCheckCircle className="empty-icon success" />
                  <p>Aucun paiement en attente</p>
                  <span className="success-message">Tous vos paiements sont à jour !</span>
                </div>
              ) : (
                <div className="payments-list">
                  {pendingPayments.map(payment => (
                    <div key={payment.id} className="payment-item">
                      <div className="payment-info">
                        <div className="payment-type">
                          {payment.typeImpot}
                        </div>
                        <div className="payment-amount">
                          {formatCurrency(payment.paymentAmount)}
                        </div>
                      </div>
                      <div className="payment-meta">
                        <div className="payment-date">
                          Échéance: {formatDate(payment.declaration?.deadlineDate)}
                        </div>
                        <div className="payment-status">
                          {getStatusBadge(payment.status)}
                        </div>
                      </div>
                      <Link to="/client/payments" className="payment-action">
                        Payer maintenant
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>

          {/* Échéances à venir */}
          <motion.div 
            className="dashboard-widget"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            <div className="widget-header">
              <h3>
                <FaCalendarAlt /> Échéances à venir
              </h3>
            </div>
            <div className="widget-content">
              {upcomingDeadlines.length === 0 ? (
                <div className="empty-state">
                  <FaCalendarAlt className="empty-icon" />
                  <p>Aucune échéance prochaine</p>
                </div>
              ) : (
                <div className="deadlines-list">
                  {upcomingDeadlines.map(deadline => (
                    <div 
                      key={deadline.id} 
                      className={`deadline-item ${deadline.urgent ? 'urgent' : ''}`}
                    >
                      <div className="deadline-info">
                        <div className="deadline-title">
                          {deadline.title}
                        </div>
                        <div className="deadline-date">
                          {formatDate(deadline.date)}
                        </div>
                      </div>
                      <div className="deadline-status">
                        {deadline.urgent ? (
                          <span className="urgent-badge">
                            <FaExclamationTriangle /> Urgent
                          </span>
                        ) : (
                          <span className="days-remaining">
                            {deadline.daysRemaining} jours
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>

          {/* Activité récente */}
          <motion.div 
            className="dashboard-widget full-width"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
          >
            <div className="widget-header">
              <h3>
                <FaHistory /> Activité récente
              </h3>
              <Link to="/client/history" className="view-all-link">
                Historique complet
              </Link>
            </div>
            <div className="widget-content">
              {recentActivity.length === 0 ? (
                <div className="empty-state">
                  <FaHistory className="empty-icon" />
                  <p>Aucune activité récente</p>
                </div>
              ) : (
                <div className="activity-timeline">
                  {recentActivity.map(activity => (
                    <div key={activity.id} className="activity-item">
                      <div className="activity-icon">
                        {activity.type === 'declaration' ? <FaFileAlt /> : <FaMoneyBillWave />}
                      </div>
                      <div className="activity-content">
                        <div className="activity-header">
                          <span className="activity-action">{activity.action}</span>
                          <span className="activity-time">{formatDateTime(activity.date)}</span>
                        </div>
                        <div className="activity-description">
                          {activity.description}
                        </div>
                        {activity.amount && (
                          <div className="activity-amount">
                            {formatCurrency(activity.amount)}
                          </div>
                        )}
                      </div>
                      <div className="activity-status">
                        {getStatusBadge(activity.status)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Informations du profil utilisateur */}
        <motion.div 
          className="user-profile-summary"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.7 }}
        >
          <div className="profile-card">
            <div className="profile-header">
              <div className="profile-avatar">
                <FaUser />
              </div>
              <div className="profile-info">
                <h3>{userData.prenoms} {userData.nom}</h3>
                <p className="profile-nif">NIF: {userData.nif}</p>
                <p className="profile-email">{userData.email}</p>
              </div>
              <div className="profile-status">
                {userData.isVerified ? (
                  <span className="verified-badge">
                    <FaCheckCircle /> Compte vérifié
                  </span>
                ) : (
                  <span className="unverified-badge">
                    <FaExclamationTriangle /> Compte non vérifié
                  </span>
                )}
              </div>
            </div>
            
            <div className="profile-stats">
              <div className="profile-stat">
                <span className="stat-label">Solde actuel</span>
                <span className="stat-value">{formatCurrency(userData.balance)}</span>
              </div>
              <div className="profile-stat">
                <span className="stat-label">Dernière connexion</span>
                <span className="stat-value">{formatDateTime(new Date())}</span>
              </div>
            </div>

            <div className="profile-actions">
              <Link to="/client/settings" className="profile-action-btn">
                Modifier le profil
              </Link>
              <Link to="/client/history" className="profile-action-btn secondary">
                Historique complet
              </Link>
            </div>
          </div>
        </motion.div>

        {/* Conseils et astuces */}
        <motion.div 
          className="tips-section"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.8 }}
        >
          <div className="tips-card">
            <div className="tips-header">
              <h3>💡 Conseils du jour</h3>
            </div>
            <div className="tips-content">
              <div className="tip-item">
                <FaCheckCircle className="tip-icon" />
                <div className="tip-text">
                  <strong>Paiements automatiques :</strong> 
                  Activez les notifications pour ne jamais manquer une échéance.
                </div>
              </div>
              <div className="tip-item">
                <FaFileAlt className="tip-icon" />
                <div className="tip-text">
                  <strong>Déclarations groupées :</strong> 
                  Vous pouvez déclarer plusieurs types d'impôts en une seule fois.
                </div>
              </div>
              <div className="tip-item">
                <FaWallet className="tip-icon" />
                <div className="tip-text">
                  <strong>Rechargement de solde :</strong> 
                  Maintenez un solde suffisant pour éviter les retards de paiement.
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Pied de page du dashboard */}
        <motion.div 
          className="dashboard-footer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.9 }}
        >
          <div className="footer-content">
            <div className="footer-links">
              <Link to="/client/assistance">Support technique</Link>
              <Link to="/client/assistance">Guide d'utilisation</Link>
              <Link to="/client/assistance">Nous contacter</Link>
            </div>
            <div className="footer-info">
              <p>Plateforme de gestion fiscale - Version 2.0</p>
              <p>Dernière mise à jour: {formatDate(new Date())}</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default Dashboard;