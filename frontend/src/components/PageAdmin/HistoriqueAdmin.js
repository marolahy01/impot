import React, { useState, useEffect } from 'react';
import { FaFileAlt, FaMoneyBillWave, FaBell, FaSearch, FaDownload, FaEye, FaSync } from 'react-icons/fa';
import './HistoriqueAdmin.css';

const HistoriqueAdmin = () => {
  const [activeTab, setActiveTab] = useState('declarations');
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  
  // États pour les données
  const [declarations, setDeclarations] = useState([]);
  const [paiements, setPaiements] = useState([]);
  const [notifications, setNotifications] = useState([]);
  
  // États de chargement
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Configuration API
  const API_BASE_URL = 'http://localhost:8080/api';
  
  const getAuthHeader = () => {
    const token = localStorage.getItem('authToken') || 
                  localStorage.getItem('adminToken') || 
                  localStorage.getItem('token');
    
    console.log('🔑 HistoriqueAdmin - Getting auth token');
    
    if (!token) {
      console.error('❌ No auth token found');
      return {};
    }
    
    return { 
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
  };

  // ==================== CHARGEMENT DES DONNÉES ====================

  const fetchDeclarations = async () => {
    console.log('📥 Fetching declarations...');
    setLoading(true);
    setError('');
    
    try {
      const headers = getAuthHeader();
      
      if (!headers.Authorization) {
        throw new Error('Token d\'authentification manquant');
      }

      const response = await fetch(
        `${API_BASE_URL}/declarations/admin/list?status=all&typeImpot=all&periode=all&search=`,
        {
          method: 'GET',
          headers: headers
        }
      );
      
      console.log('📥 Declarations response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('✅ Declarations data:', data);
        
        const declarationsList = data.data || [];
        setDeclarations(declarationsList);
        console.log('📊 Total declarations:', declarationsList.length);
      } else {
        const errorText = await response.text();
        console.error('❌ Failed to fetch declarations:', response.status, errorText);
        throw new Error(`Erreur ${response.status}: ${errorText}`);
      }
    } catch (error) {
      console.error('❌ Error fetching declarations:', error);
      setError(`Erreur lors du chargement des déclarations: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const fetchPaiements = async () => {
    console.log('📥 Fetching payments...');
    setLoading(true);
    setError('');
    
    try {
      const headers = getAuthHeader();
      
      if (!headers.Authorization) {
        throw new Error('Token d\'authentification manquant');
      }

      const response = await fetch(
        `${API_BASE_URL}/admin/payments?status=all&search=`,
        {
          method: 'GET',
          headers: headers
        }
      );
      
      console.log('📥 Payments response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('✅ Payments data:', data);
        
        const paymentsList = data.data || [];
        setPaiements(paymentsList);
        console.log('📊 Total payments:', paymentsList.length);
      } else {
        const errorText = await response.text();
        console.error('❌ Failed to fetch payments:', response.status, errorText);
        throw new Error(`Erreur ${response.status}: ${errorText}`);
      }
    } catch (error) {
      console.error('❌ Error fetching payments:', error);
      setError(`Erreur lors du chargement des paiements: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const fetchNotifications = async () => {
    console.log('📥 Fetching notifications...');
    setLoading(true);
    setError('');
    
    try {
      const headers = getAuthHeader();
      
      if (!headers.Authorization) {
        throw new Error('Token d\'authentification manquant');
      }

      const response = await fetch(
        `${API_BASE_URL}/notifications`,
        {
          method: 'GET',
          headers: headers
        }
      );
      
      console.log('📥 Notifications response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('✅ Notifications data:', data);
        
        const notificationsList = data.data || [];
        setNotifications(notificationsList);
        console.log('📊 Total notifications:', notificationsList.length);
      } else {
        const errorText = await response.text();
        console.error('❌ Failed to fetch notifications:', response.status, errorText);
        throw new Error(`Erreur ${response.status}: ${errorText}`);
      }
    } catch (error) {
      console.error('❌ Error fetching notifications:', error);
      setError(`Erreur lors du chargement des notifications: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // ==================== EFFECTS ====================

  useEffect(() => {
    console.log('🚀 HistoriqueAdmin mounted');
    fetchDeclarations();
  }, []);

  useEffect(() => {
    console.log('🔄 Active tab changed to:', activeTab);
    
    if (activeTab === 'declarations') {
      fetchDeclarations();
    } else if (activeTab === 'paiements') {
      fetchPaiements();
    } else if (activeTab === 'notifications') {
      fetchNotifications();
    }
  }, [activeTab]);

  // ==================== UTILITAIRES ====================

  const formatCurrency = (amount) => {
    if (amount === null || amount === undefined) return 'N/A';
    
    return new Intl.NumberFormat('fr-FR', {
      style: 'decimal',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    }).format(amount) + ' Ar';
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A';
    
    try {
      return new Date(dateString).toLocaleString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return dateString;
    }
  };

  const getStatusBadge = (statut) => {
    if (!statut) return <span className="status-badge badge-default">N/A</span>;
    
    const statusClasses = {
      'validee': 'badge-success',
      'validée': 'badge-success',
      'en_attente': 'badge-warning',
      'en attente': 'badge-warning',
      'rejetee': 'badge-danger',
      'rejetée': 'badge-danger',
      'confirme': 'badge-success',
      'confirmé': 'badge-success',
      'echec': 'badge-danger',
      'échoué': 'badge-danger',
      'payee': 'badge-success',
      'payée': 'badge-success',
      'brouillon': 'badge-secondary',
      'en_revision': 'badge-info',
      'en révision': 'badge-info'
    };
    
    const statusLabels = {
      'validee': 'Validée',
      'en_attente': 'En attente',
      'rejetee': 'Rejetée',
      'confirme': 'Confirmé',
      'echec': 'Échoué',
      'payee': 'Payée',
      'brouillon': 'Brouillon',
      'en_revision': 'En révision'
    };
    
    const statusKey = statut.toLowerCase().replace(/é/g, 'e');
    const className = statusClasses[statusKey] || 'badge-default';
    const label = statusLabels[statusKey] || statut;
    
    return (
      <span className={`status-badge ${className}`}>
        {label}
      </span>
    );
  };

  // ==================== FILTRAGE ====================

  const filterData = (data, type) => {
    if (!Array.isArray(data)) return [];
    
    return data.filter(item => {
      // Filtre de recherche
      let matchesSearch = searchTerm === '';
      
      if (searchTerm !== '') {
        const search = searchTerm.toLowerCase();
        
        if (type === 'declarations') {
          matchesSearch = 
            (item.contribuable && item.contribuable.toLowerCase().includes(search)) ||
            (item.nif && item.nif.includes(search)) ||
            (item.id && item.id.toString().includes(search)) ||
            (item.typeImpot && item.typeImpot.toLowerCase().includes(search));
        } else if (type === 'paiements') {
          matchesSearch = 
            (item.contribuable && item.contribuable.toLowerCase().includes(search)) ||
            (item.nif && item.nif.includes(search)) ||
            (item.id && item.id.toString().includes(search)) ||
            (item.reference && item.reference.toLowerCase().includes(search));
        } else if (type === 'notifications') {
          matchesSearch = 
            (item.titre && item.titre.toLowerCase().includes(search)) ||
            (item.message && item.message.toLowerCase().includes(search)) ||
            (item.category && item.category.toLowerCase().includes(search));
        }
      }
      
      // Filtre de statut
      const matchesStatus = statusFilter === '' || 
        (item.status && item.status.toLowerCase() === statusFilter.toLowerCase()) ||
        (item.statut && item.statut.toLowerCase() === statusFilter.toLowerCase());
      
      // Filtre de type
      let matchesType = typeFilter === '';
      
      if (typeFilter !== '') {
        if (type === 'declarations' || type === 'paiements') {
          matchesType = item.typeImpot === typeFilter;
        } else if (type === 'notifications') {
          matchesType = item.type === typeFilter || item.category === typeFilter;
        }
      }
      
      // Filtre de date
      let matchesDate = dateFilter === '';
      
      if (dateFilter !== '') {
        const itemDate = new Date(
          item.dateSoumission || 
          item.dateCreation || 
          item.createdAt || 
          item.date
        );
        
        const filterDate = new Date(dateFilter);
        
        matchesDate = 
          itemDate.getDate() === filterDate.getDate() &&
          itemDate.getMonth() === filterDate.getMonth() &&
          itemDate.getFullYear() === filterDate.getFullYear();
      }

      return matchesSearch && matchesStatus && matchesType && matchesDate;
    });
  };

  // ==================== RENDUS ====================

  const renderDeclarations = () => {
    const filteredDeclarations = filterData(declarations, 'declarations');
    
    if (loading) {
      return (
        <div className="loading-state">
          <FaSync className="spin" />
          <p>Chargement des déclarations...</p>
        </div>
      );
    }
    
    if (error) {
      return (
        <div className="error-state">
          <p>{error}</p>
          <button onClick={fetchDeclarations} className="btn-retry">
            <FaSync /> Réessayer
          </button>
        </div>
      );
    }
    
    return (
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>N° Déclaration</th>
              <th>Contribuable</th>
              <th>NIF</th>
              <th>Type d'Impôt</th>
              <th>Montant</th>
              <th>Statut</th>
              <th>Date de Soumission</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredDeclarations.map(decl => (
              <tr key={decl.id}>
                <td className="font-mono">DECL-{decl.id}</td>
                <td className="font-semibold">{decl.contribuable || 'N/A'}</td>
                <td className="font-mono">{decl.nif || 'N/A'}</td>
                <td>
                  <span className="type-badge">{decl.typeImpot || 'N/A'}</span>
                </td>
                <td className="text-right font-semibold">{formatCurrency(decl.montant)}</td>
                <td>{getStatusBadge(decl.status)}</td>
                <td>{formatDateTime(decl.dateSoumission)}</td>
                <td>
                  <div className="action-buttons">
                    <button 
                      className="btn-action btn-view" 
                      title="Voir les détails"
                      onClick={() => console.log('View declaration:', decl.id)}
                    >
                      <FaEye />
                    </button>
                    <button 
                      className="btn-action btn-download" 
                      title="Télécharger"
                      onClick={() => console.log('Download declaration:', decl.id)}
                    >
                      <FaDownload />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredDeclarations.length === 0 && (
          <div className="empty-state">
            <FaFileAlt />
            <p>Aucune déclaration trouvée</p>
            {declarations.length > 0 && (
              <small>Essayez de modifier vos filtres</small>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderPaiements = () => {
    const filteredPaiements = filterData(paiements, 'paiements');
    
    if (loading) {
      return (
        <div className="loading-state">
          <FaSync className="spin" />
          <p>Chargement des paiements...</p>
        </div>
      );
    }
    
    if (error) {
      return (
        <div className="error-state">
          <p>{error}</p>
          <button onClick={fetchPaiements} className="btn-retry">
            <FaSync /> Réessayer
          </button>
        </div>
      );
    }
    
    return (
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Référence Paiement</th>
              <th>Contribuable</th>
              <th>NIF</th>
              <th>Montant</th>
              <th>Type d'Impôt</th>
              <th>Statut</th>
              <th>Date de Paiement</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredPaiements.map(payment => (
              <tr key={payment.id}>
                <td className="font-mono">{payment.reference || payment.id}</td>
                <td className="font-semibold">{payment.contribuable || 'N/A'}</td>
                <td className="font-mono">{payment.nif || 'N/A'}</td>
                <td className="text-right font-semibold">{formatCurrency(payment.paymentAmount)}</td>
                <td>
                  <span className="type-badge">{payment.typeImpot || 'N/A'}</span>
                </td>
                <td>{getStatusBadge(payment.status)}</td>
                <td>{formatDateTime(payment.dateCreation || payment.dateValidation)}</td>
                <td>
                  <div className="action-buttons">
                    <button 
                      className="btn-action btn-view" 
                      title="Voir les détails"
                      onClick={() => console.log('View payment:', payment.id)}
                    >
                      <FaEye />
                    </button>
                    <button 
                      className="btn-action btn-download" 
                      title="Exporter"
                      onClick={() => window.open(`${API_BASE_URL}/payments/${payment.id}/invoice`, '_blank')}
                    >
                      <FaDownload />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredPaiements.length === 0 && (
          <div className="empty-state">
            <FaMoneyBillWave />
            <p>Aucun paiement trouvé</p>
            {paiements.length > 0 && (
              <small>Essayez de modifier vos filtres</small>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderNotifications = () => {
    const filteredNotifications = filterData(notifications, 'notifications');
    
    if (loading) {
      return (
        <div className="loading-state">
          <FaSync className="spin" />
          <p>Chargement des notifications...</p>
        </div>
      );
    }
    
    if (error) {
      return (
        <div className="error-state">
          <p>{error}</p>
          <button onClick={fetchNotifications} className="btn-retry">
            <FaSync /> Réessayer
          </button>
        </div>
      );
    }
    
    return (
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Type</th>
              <th>Titre</th>
              <th>Message</th>
              <th>Catégorie</th>
              <th>Date d'Envoi</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredNotifications.map(notif => (
              <tr key={notif.id}>
                <td>
                  <span className="notification-type">{notif.type || 'info'}</span>
                </td>
                <td className="font-semibold">{notif.titre || 'N/A'}</td>
                <td className="content-cell">
                  {notif.message && notif.message.length > 60 
                    ? `${notif.message.substring(0, 60)}...` 
                    : notif.message || 'N/A'}
                </td>
                <td>
                  <span className="category-badge">{notif.category || 'system'}</span>
                </td>
                <td>{formatDateTime(notif.createdAt)}</td>
                <td>
                  {notif.read || notif.isRead ? (
                    <span className="status-badge badge-secondary">Lue</span>
                  ) : (
                    <span className="status-badge badge-info">Non lue</span>
                  )}
                </td>
                <td>
                  <div className="action-buttons">
                    <button 
                      className="btn-action btn-view" 
                      title="Voir les détails"
                      onClick={() => console.log('View notification:', notif.id)}
                    >
                      <FaEye />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredNotifications.length === 0 && (
          <div className="empty-state">
            <FaBell />
            <p>Aucune notification trouvée</p>
            {notifications.length > 0 && (
              <small>Essayez de modifier vos filtres</small>
            )}
          </div>
        )}
      </div>
    );
  };

  const getFilterOptions = () => {
    if (activeTab === 'declarations') {
      return {
        statusOptions: ['validee', 'en_attente', 'rejetee', 'brouillon', 'en_revision', 'payee'],
        typeOptions: ['TVA', 'IRSA', 'IS', 'IR', 'IRCM']
      };
    } else if (activeTab === 'paiements') {
      return {
        statusOptions: ['confirme', 'en_attente', 'echec', 'rejetee'],
        typeOptions: ['TVA', 'IRSA', 'IS', 'IR', 'IRCM']
      };
    } else {
      return {
        statusOptions: ['read', 'unread'],
        typeOptions: ['success', 'info', 'warning', 'error']
      };
    }
  };

  const handleExport = async () => {
    console.log(`📤 Exporting ${activeTab}...`);
    
    try {
      const headers = getAuthHeader();
      
      if (!headers.Authorization) {
        alert('Erreur d\'authentification');
        return;
      }

      if (activeTab === 'declarations') {
        const response = await fetch(
          `${API_BASE_URL}/declarations/admin/export?format=pdf&status=${statusFilter || 'all'}&typeImpot=${typeFilter || 'all'}&periode=all&search=${searchTerm}`,
          {
            method: 'GET',
            headers: headers
          }
        );
        
        if (response.ok) {
          console.log('✅ Export initiated');
          alert('Export des déclarations en cours...');
        } else {
          throw new Error('Erreur lors de l\'export');
        }
      } else {
        alert(`Export des ${activeTab} en cours...`);
      }
    } catch (error) {
      console.error('❌ Export error:', error);
      alert(`Erreur lors de l'export: ${error.message}`);
    }
  };

  const handleRefresh = () => {
    console.log('🔄 Refreshing data...');
    
    if (activeTab === 'declarations') {
      fetchDeclarations();
    } else if (activeTab === 'paiements') {
      fetchPaiements();
    } else if (activeTab === 'notifications') {
      fetchNotifications();
    }
  };

  return (
    <div className="historique-admin">
      <div className="page-header">
        <h1 className="page-title">Historique Administratif</h1>
        <p className="page-description">
          Consultez et gérez l'historique complet des déclarations, paiements et notifications
        </p>
      </div>

      <div className="tabs-container">
        <button
          className={`tab-button ${activeTab === 'declarations' ? 'active' : ''}`}
          onClick={() => setActiveTab('declarations')}
        >
          <FaFileAlt />
          <span>Déclarations ({declarations.length})</span>
        </button>
        <button
          className={`tab-button ${activeTab === 'paiements' ? 'active' : ''}`}
          onClick={() => setActiveTab('paiements')}
        >
          <FaMoneyBillWave />
          <span>Paiements ({paiements.length})</span>
        </button>
        <button
          className={`tab-button ${activeTab === 'notifications' ? 'active' : ''}`}
          onClick={() => setActiveTab('notifications')}
        >
          <FaBell />
          <span>Notifications ({notifications.length})</span>
        </button>
      </div>

      <div className="filters-container">
        <div className="search-box">
          <FaSearch className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder={`Rechercher...`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <select 
            className="filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">Tous les statuts</option>
            {getFilterOptions().statusOptions.map(status => (
              <option key={status} value={status}>
                {status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')}
              </option>
            ))}
          </select>

          <select 
            className="filter-select"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="">Tous les types</option>
            {getFilterOptions().typeOptions.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>

          <input
            type="date"
            className="filter-date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
          />

          <button className="btn-export" onClick={handleRefresh} title="Actualiser">
            <FaSync className={loading ? 'spin' : ''} />
          </button>

          <button className="btn-export" onClick={handleExport}>
            <FaDownload />
            <span>Exporter</span>
          </button>
        </div>
      </div>

      <div className="tab-content">
        <div className="section-header">
          <h2>
            {activeTab === 'declarations' && '📂 Historique des Déclarations'}
            {activeTab === 'paiements' && '💵 Historique des Paiements'}
            {activeTab === 'notifications' && '🔔 Historique des Notifications'}
          </h2>
          <p>
            {activeTab === 'declarations' && 'Consultez l\'historique complet des déclarations fiscales'}
            {activeTab === 'paiements' && 'Suivez tous les paiements effectués par les contribuables'}
            {activeTab === 'notifications' && 'Visualisez l\'historique des notifications envoyées'}
          </p>
        </div>

        {activeTab === 'declarations' && renderDeclarations()}
        {activeTab === 'paiements' && renderPaiements()}
        {activeTab === 'notifications' && renderNotifications()}
      </div>

      <style jsx>{`
        .spin {
          animation: spin 1s linear infinite;
        }
        
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        .loading-state,
        .error-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 60px 20px;
          color: #64748b;
        }
        
        .loading-state svg {
          font-size: 48px;
          color: #6366f1;
          margin-bottom: 16px;
        }
        
        .error-state {
          color: #ef4444;
        }
        
        .btn-retry {
          margin-top: 16px;
          padding: 10px 20px;
          background: #6366f1;
          color: white;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          font-weight: 600;
        }
        
        .btn-retry:hover {
          background: #4f46e5;
        }
        
        .category-badge {
          padding: 4px 12px;
          background: #e0e7ff;
          color: #4338ca;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 600;
          text-transform: capitalize;
        }
      `}</style>
    </div>
  );
};

export default HistoriqueAdmin;