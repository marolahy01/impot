import React, { useState, useEffect } from 'react';
import { FaUsers, FaFileAlt, FaCreditCard, FaChartBar, FaEye, FaEdit,FaCheckCircle, FaClock, FaTimes, FaArrowUp, FaSpinner } from 'react-icons/fa';
import './DashboardAdmin.css';

const DashboardAdmin = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // États pour les données du dashboard
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalDeclarations: 0,
    totalPayments: 0,
    totalRevenue: 0,
    activeUsers: 0,
    pendingDeclarations: 0,
    confirmedPayments: 0,
    pendingPayments: 0
  });
  
  const [recentDeclarations, setRecentDeclarations] = useState([]);
  const [recentPayments, setRecentPayments] = useState([]);
  const [recentUsers, setRecentUsers] = useState([]);

  const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:8080';

  // Fonction pour récupérer les données du backend
  const fetchDashboardData = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setError('Token d\'authentification manquant');
      setLoading(false);
      return;
    }

    const headers = { Authorization: `Bearer ${token}` };

    try {
      setLoading(true);
      setError(null);

      // Récupérer les statistiques des paiements
      const statsResponse = await fetch(`${baseUrl}/api/admin/payments/stats`, { headers });
      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        if (statsData.success) {
          setStats(prevStats => ({
            ...prevStats,
            ...statsData.data
          }));
        }
      }

      // Récupérer les utilisateurs
      const usersResponse = await fetch(`${baseUrl}/api/users`, { headers });
      if (usersResponse.ok) {
        const usersData = await usersResponse.json();
        if (usersData.success) {
          const users = usersData.data.slice(0, 5); // Prendre les 5 premiers
          setRecentUsers(users);
          setStats(prev => ({
            ...prev,
            totalUsers: usersData.data.length,
            activeUsers: usersData.data.filter(u => u.statut === 'Actif').length
          }));
        }
      }

      // Récupérer les déclarations récentes
      const declarationsResponse = await fetch(`${baseUrl}/api/declarations/admin/list?status=all&typeImpot=all&periode=all&search=`, { headers });
      if (declarationsResponse.ok) {
        const declarationsData = await declarationsResponse.json();
        if (declarationsData.success) {
          const declarations = declarationsData.data.slice(0, 5);
          setRecentDeclarations(declarations);
          setStats(prev => ({
            ...prev,
            totalDeclarations: declarationsData.data.length,
            pendingDeclarations: declarationsData.data.filter(d => d.status === 'en_attente').length
          }));
        }
      }

      // Récupérer les paiements récents
      const paymentsResponse = await fetch(`${baseUrl}/api/admin/payments?status=all&search=`, { headers });
      if (paymentsResponse.ok) {
        const paymentsData = await paymentsResponse.json();
        if (paymentsData.success) {
          const payments = paymentsData.data.slice(0, 5);
          setRecentPayments(payments);
          setStats(prev => ({
            ...prev,
            totalPayments: paymentsData.data.length,
            confirmedPayments: paymentsData.data.filter(p => p.status === 'confirme').length,
            pendingPayments: paymentsData.data.filter(p => p.status === 'en_attente').length
          }));
        }
      }

    } catch (err) {
      setError('Erreur lors du chargement des données: ' + err.message);
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const formatAmount = (amount) => {
    if (!amount) return '0 Ar';
    return new Intl.NumberFormat('fr-MG', { 
      style: 'decimal',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount) + ' Ar';
  };

  const getStatusBadge = (status, type = 'default') => {
    const statusConfig = {
      'validee': { class: 'success', icon: FaCheckCircle, text: 'Validée' },
      'confirme': { class: 'success', icon: FaCheckCircle, text: 'Confirmé' },
      'en_attente': { class: 'warning', icon: FaClock, text: 'En attente' },
      'rejetee': { class: 'danger', icon: FaTimes, text: 'Rejetée' },
      'echec': { class: 'danger', icon: FaTimes, text: 'Échec' },
      'Actif': { class: 'success', icon: FaCheckCircle, text: 'Actif' },
      'Suspendu': { class: 'warning', icon: FaClock, text: 'Suspendu' },
      'Bloqué': { class: 'danger', icon: FaTimes, text: 'Bloqué' },
      'brouillon': { class: 'info', icon: FaEdit, text: 'Brouillon' }
    };

    const config = statusConfig[status] || { class: 'default', icon: FaClock, text: status };
    const Icon = config.icon;

    return (
      <span className={`status-badge ${config.class}`}>
        <Icon className="status-icon" />
        {config.text}
      </span>
    );
  };

  const getTaxTypeBadge = (type) => {
    const typeConfig = {
      'TVA': { class: 'tva', text: 'TVA' },
      'IRSA': { class: 'irsa', text: 'IRSA' },
      'IS': { class: 'is', text: 'IS' },
      'IR': { class: 'ir', text: 'IR' }
    };
    
    const config = typeConfig[type] || { class: 'default', text: type };
    return <span className={`tax-type-badge ${config.class}`}>{config.text}</span>;
  };

  if (loading) {
    return (
      <div className="admin-dashboard loading-container">
        <div className="loading-spinner">
          <FaSpinner className="spin" />
          <p>Chargement du tableau de bord...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-dashboard error-container">
        <div className="error-message">
          <FaTimes className="error-icon" />
          <p>{error}</p>
          <button onClick={fetchDashboardData} className="retry-btn">
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      {/* En-tête du dashboard */}
      <div className="dashboard-header">
        <h1 className="dashboard-title">
          <FaChartBar />
          Tableau de Bord Administrateur
        </h1>
        <p className="dashboard-description">
          Vue d'ensemble des déclarations, paiements et utilisateurs
        </p>
      </div>

      {/* Cartes de statistiques */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-icon primary">
              <FaUsers />
            </div>
            <div className="stat-change positive">
              <FaArrowUp /> 12.5%
            </div>
          </div>
          <div className="stat-value">{stats.totalUsers.toLocaleString()}</div>
          <div className="stat-label">Total Utilisateurs</div>
          <div className="stat-sublabel">{stats.activeUsers} actifs</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-icon info">
              <FaFileAlt />
            </div>
            <div className="stat-change positive">
              <FaArrowUp /> 8.3%
            </div>
          </div>
          <div className="stat-value">{stats.totalDeclarations.toLocaleString()}</div>
          <div className="stat-label">Déclarations</div>
          <div className="stat-sublabel">{stats.pendingDeclarations} en attente</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-icon success">
              <FaCreditCard />
            </div>
            <div className="stat-change positive">
              <FaArrowUp /> 15.2%
            </div>
          </div>
          <div className="stat-value">{stats.totalPayments.toLocaleString()}</div>
          <div className="stat-label">Paiements</div>
          <div className="stat-sublabel">{stats.confirmedPayments} confirmés</div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-icon warning">
              <FaChartBar />
            </div>
            <div className="stat-change positive">
              <FaArrowUp /> 22.1%
            </div>
          </div>
          <div className="stat-value">{formatAmount(stats.totalAmount)}</div>
          <div className="stat-label">Revenus Totaux</div>
          <div className="stat-sublabel">{formatAmount(stats.confirmedAmount)} confirmés</div>
        </div>
      </div>

      {/* Contenu principal */}
      <div className="dashboard-content">
        {/* Déclarations récentes */}
        <div className="data-section">
          <div className="section-header">
            <h3 className="section-title">
              <FaFileAlt />
              Déclarations Récentes
            </h3>
            <p className="section-description">
              Les dernières déclarations soumises
            </p>
          </div>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Contribuable</th>
                  <th>Type</th>
                  <th>Période</th>
                  <th>Montant</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentDeclarations.map(declaration => (
                  <tr key={declaration.id}>
                    <td><strong>#{declaration.id}</strong></td>
                    <td>{declaration.contribuable || 'N/A'}</td>
                    <td>{getTaxTypeBadge(declaration.typeImpot)}</td>
                    <td>{declaration.periode || 'N/A'}</td>
                    <td className="amount-cell">{formatAmount(declaration.montant)}</td>
                    <td>{getStatusBadge(declaration.status)}</td>
                    <td>
                      <div className="action-buttons">
                        <button className="action-btn view" title="Voir">
                          <FaEye />
                        </button>
                        <button className="action-btn edit" title="Modifier">
                          <FaEdit />
                        </button>
                        {declaration.status === 'en_attente' && (
                          <>
                            <button className="action-btn validate" title="Valider">
                              <FaCheckCircle />
                            </button>
                            <button className="action-btn delete" title="Rejeter">
                              <FaTimes />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {recentDeclarations.length === 0 && (
              <div className="empty-state">
                <FaFileAlt className="empty-state-icon" />
                <h3 className="empty-state-title">Aucune déclaration</h3>
                <p className="empty-state-description">Les déclarations récentes apparaîtront ici</p>
              </div>
            )}
          </div>
        </div>

        {/* Paiements récents */}
        <div className="data-section">
          <div className="section-header">
            <h3 className="section-title">
              <FaCreditCard />
              Paiements Récents
            </h3>
            <p className="section-description">
              Les derniers paiements effectués
            </p>
          </div>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Contribuable</th>
                  <th>Type</th>
                  <th>Montant</th>
                  <th>Référence</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentPayments.map(payment => (
                  <tr key={payment.id}>
                    <td><strong>#{payment.id}</strong></td>
                    <td>{payment.contribuable || 'N/A'}</td>
                    <td>{getTaxTypeBadge(payment.typeImpot)}</td>
                    <td className="amount-cell">{formatAmount(payment.paymentAmount)}</td>
                    <td>{payment.reference || 'N/A'}</td>
                    <td>{getStatusBadge(payment.status)}</td>
                    <td>
                      <div className="action-buttons">
                        <button className="action-btn view" title="Voir">
                          <FaEye />
                        </button>
                        <button className="action-btn edit" title="Modifier">
                          <FaEdit />
                        </button>
                        {payment.status === 'en_attente' && (
                          <>
                            <button className="action-btn validate" title="Valider">
                              <FaCheckCircle />
                            </button>
                            <button className="action-btn delete" title="Rejeter">
                              <FaTimes />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {recentPayments.length === 0 && (
              <div className="empty-state">
                <FaCreditCard className="empty-state-icon" />
                <h3 className="empty-state-title">Aucun paiement</h3>
                <p className="empty-state-description">Les paiements récents apparaîtront ici</p>
              </div>
            )}
          </div>
        </div>

        {/* Utilisateurs récents */}
        <div className="data-section">
          <div className="section-header">
            <h3 className="section-title">
              <FaUsers />
              Utilisateurs Récents
            </h3>
            <p className="section-description">
              Les derniers utilisateurs inscrits
            </p>
          </div>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nom</th>
                  <th>NIF</th>
                  <th>Email</th>
                  <th>Solde</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentUsers.map(user => (
                  <tr key={user.id}>
                    <td><strong>#{user.id}</strong></td>
                    <td>{`${user.nom || ''} ${user.prenoms || ''}`.trim() || 'N/A'}</td>
                    <td>{user.nif || 'N/A'}</td>
                    <td>{user.email || 'N/A'}</td>
                    <td className="amount-cell">{formatAmount(user.balance)}</td>
                    <td>{getStatusBadge(user.statut || 'Inconnu')}</td>
                    <td>
                      <div className="action-buttons">
                        <button className="action-btn view" title="Voir">
                          <FaEye />
                        </button>
                        <button className="action-btn edit" title="Modifier">
                          <FaEdit />
                        </button>
                        <button className="action-btn balance" title="Ajuster solde">
                          <FaCreditCard />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {recentUsers.length === 0 && (
              <div className="empty-state">
                <FaUsers className="empty-state-icon" />
                <h3 className="empty-state-title">Aucun utilisateur</h3>
                <p className="empty-state-description">Les utilisateurs récents apparaîtront ici</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardAdmin;