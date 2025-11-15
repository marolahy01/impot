import React, { useState, useEffect, useCallback } from 'react';
import { 
  FaSearch, 
  FaEye, 
  FaEdit, 
  FaCheckCircle, 
  FaClock, 
  FaTimes, 
  FaUser, 
  FaPlus, 
  FaMinus, 
  FaSync,
  FaFilter,
  FaMoneyBillWave,
  FaUsers,
  FaChartLine,
  FaExclamationTriangle
} from 'react-icons/fa';
import axios from 'axios';
import './PayementAdmin.css';

const PayementAdmin = () => {
  const [paiements, setPaiements] = useState([]);
  const [filteredPaiements, setFilteredPaiements] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [filterPeriod, setFilterPeriod] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [selectedUser, setSelectedUser] = useState(null);
  const [balanceAmount, setBalanceAmount] = useState('');
  const [balanceType, setBalanceType] = useState('credit');
  const [balanceReason, setBalanceReason] = useState('');
  const [balancePassword, setBalancePassword] = useState('');
  const [users, setUsers] = useState([]);
  const [showBalanceModal, setShowBalanceModal] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [stats, setStats] = useState({
    confirmed: 0,
    pending: 0,
    failed: 0,
    totalAmount: 0,
    confirmedAmount: 0,
    pendingAmount: 0,
    totalBalance: 0,
    activeUsers: 0,
  });

  const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:8080';

  const formatAmount = (amount) => {
    return new Intl.NumberFormat('fr-MG', { 
      style: 'currency', 
      currency: 'MGA',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount || 0);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const loadPaiements = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setError('Administrateur non authentifié');
      return;
    }

    setIsLoading(true);
    try {
      // Chargement des paiements
      const paymentsResponse = await axios.get(`${baseUrl}/api/admin/payments`, {
        headers: { 
          Authorization: `Bearer ${token}`, 
          'Content-Type': 'application/json' 
        }
      });

      let payments = [];
      if (paymentsResponse.data.success) {
        payments = paymentsResponse.data.data
          .map((p) => ({
            id: p.id,
            contribuable: p.contribuable || `${p.user?.nom || ''} ${p.user?.prenoms || ''}`.trim() || 'N/A',
            nif: p.nif || p.user?.nif || 'N/A',
            montant: p.paymentAmount || p.montant || 0,
            typeImpot: p.typeImpot || p.impotType || 'N/A',
            reference: p.reference || p.paymentReference || 'N/A',
            dateCreation: p.dateCreation || p.createdAt,
            dateValidation: p.dateValidation || p.validatedAt,
            status: p.status || 'pending',
            declarationId: p.declaration?.id,
            userId: p.user?.id,
            paymentMethod: p.paymentMethod || 'unknown'
          }))
          .sort((a, b) => new Date(b.dateCreation) - new Date(a.dateCreation));
      } else {
        // Fallback si l'API retourne un format différent
        payments = (paymentsResponse.data.data || paymentsResponse.data.payments || [])
          .map((p, index) => ({
            id: p.id || `pay-${index + 1}`,
            contribuable: p.contribuable || p.userName || `User ${p.userId}`,
            nif: p.nif || 'N/A',
            montant: p.montant || p.amount || 0,
            typeImpot: p.typeImpot || p.taxType || 'General',
            reference: p.reference || p.paymentRef || `REF-${Date.now()}`,
            dateCreation: p.dateCreation || p.createdAt || new Date().toISOString(),
            dateValidation: p.dateValidation || p.validatedAt,
            status: p.status || 'pending',
            userId: p.userId
          }))
          .sort((a, b) => new Date(b.dateCreation) - new Date(a.dateCreation));
      }

      setPaiements(payments);
      setFilteredPaiements(payments);

      // Chargement des statistiques
      try {
        const statsResponse = await axios.get(`${baseUrl}/api/admin/payments/stats`, {
          headers: { 
            Authorization: `Bearer ${token}`, 
            'Content-Type': 'application/json' 
          },
        });

        if (statsResponse.data.success) {
          setStats(statsResponse.data.data);
        }
      } catch (statsError) {
        console.warn('Stats endpoint not available, calculating locally');
        // Calcul local des statistiques
        const localStats = {
          confirmed: payments.filter(p => p.status === 'confirme' || p.status === 'confirmed').length,
          pending: payments.filter(p => p.status === 'en_attente' || p.status === 'pending').length,
          failed: payments.filter(p => p.status === 'rejetee' || p.status === 'failed' || p.status === 'echec').length,
          totalAmount: payments.reduce((sum, p) => sum + (p.montant || 0), 0),
          confirmedAmount: payments
            .filter(p => p.status === 'confirme' || p.status === 'confirmed')
            .reduce((sum, p) => sum + (p.montant || 0), 0),
          pendingAmount: payments
            .filter(p => p.status === 'en_attente' || p.status === 'pending')
            .reduce((sum, p) => sum + (p.montant || 0), 0),
          activeUsers: new Set(payments.map(p => p.userId)).size
        };
        setStats(localStats);
      }

      // Chargement des utilisateurs
      try {
        const usersResponse = await axios.get(`${baseUrl}/api/users`, {
          headers: { 
            Authorization: `Bearer ${token}`, 
            'Content-Type': 'application/json' 
          },
        });

        if (usersResponse.data.success) {
          const usersData = usersResponse.data.data || usersResponse.data.users || [];
          setUsers(usersData.filter(user => !user.isAdmin));
        }
      } catch (usersError) {
        console.warn('Users endpoint not available');
        setUsers([]);
      }

      setError(null);
    } catch (err) {
      console.error('Erreur chargement paiements:', err);
      setError(err.response?.data?.message || err.message || 'Erreur lors de la récupération des données');
    } finally {
      setIsLoading(false);
    }
  }, [baseUrl]);

  useEffect(() => {
    loadPaiements();
  }, [loadPaiements]);

  useEffect(() => {
    let filtered = [...paiements];

    // Filtre par recherche
    if (searchTerm) {
      filtered = filtered.filter(
        (p) =>
          p.contribuable?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.nif?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.reference?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filtre par statut
    if (statusFilter !== 'all') {
      filtered = filtered.filter((p) => {
        const statusMap = {
          'confirmed': ['confirme', 'confirmed'],
          'pending': ['en_attente', 'pending'],
          'failed': ['rejetee', 'failed', 'echec']
        };
        return statusMap[statusFilter]?.includes(p.status);
      });
    }

    // Filtre par période
    if (filterPeriod !== 'all') {
      const now = new Date();
      filtered = filtered.filter((p) => {
        const creationDate = new Date(p.dateCreation);
        switch (filterPeriod) {
          case 'today':
            return creationDate.toDateString() === now.toDateString();
          case 'week':
            const oneWeekAgo = new Date(now);
            oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
            return creationDate >= oneWeekAgo;
          case 'month':
            const oneMonthAgo = new Date(now);
            oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
            return creationDate >= oneMonthAgo;
          case 'year':
            return creationDate.getFullYear() === now.getFullYear();
          default:
            return true;
        }
      });
    }

    setFilteredPaiements(filtered);
    setCurrentPage(1); // Reset à la première page lors du filtrage
  }, [searchTerm, statusFilter, filterPeriod, paiements]);

  const handleStatusUpdate = async (paymentId, newStatus) => {
    setActionLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(
        `${baseUrl}/api/admin/payments/${paymentId}/status`,
        { status: newStatus },
        { 
          headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          } 
        }
      );

      if (response.data.success) {
        setSuccess(`Paiement ${newStatus === 'confirme' ? 'confirmé' : 'rejeté'} avec succès`);
        await loadPaiements();
      } else {
        throw new Error(response.data.message || 'Erreur lors de la mise à jour');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la mise à jour du statut');
    } finally {
      setActionLoading(false);
    }
  };

  const handleBalanceUpdate = async () => {
    if (!selectedUser || !balanceAmount || !balanceReason || !balancePassword) {
      setError('Veuillez remplir tous les champs obligatoires');
      return;
    }

    const amount = parseFloat(balanceAmount);
    if (isNaN(amount) || amount <= 0) {
      setError('Le montant doit être un nombre positif');
      return;
    }

    if (balanceType === 'debit' && amount > (selectedUser.balance || 0)) {
      setError('Le solde insuffisant pour effectuer ce débit');
      return;
    }

    setActionLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${baseUrl}/api/admin/payments/balance`,
        {
          userId: selectedUser.id,
          amount: amount,
          action: balanceType === 'credit' ? 'add' : 'subtract',
          reason: balanceReason,
          password: balancePassword,
          agent: 'admin'
        },
        {
          headers: { 
            Authorization: `Bearer ${token}`, 
            'Content-Type': 'application/json' 
          },
        }
      );

      if (response.data.success) {
        setSuccess('Solde mis à jour avec succès');
        setShowBalanceModal(false);
        resetBalanceForm();
        await loadPaiements();
        
        // Recharger la liste des utilisateurs pour mettre à jour les soldes
        const usersResponse = await axios.get(`${baseUrl}/api/users`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (usersResponse.data.success) {
          setUsers(usersResponse.data.data.filter(user => !user.isAdmin));
        }
      } else {
        throw new Error(response.data.message || 'Erreur lors de la mise à jour du solde');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la mise à jour du solde');
    } finally {
      setActionLoading(false);
    }
  };

  const resetBalanceForm = () => {
    setSelectedUser(null);
    setBalanceAmount('');
    setBalanceReason('');
    setBalanceType('credit');
    setBalancePassword('');
    setError(null);
  };

  const getStatusIcon = (status) => {
    const statusMap = {
      'confirme': { icon: FaCheckCircle, class: 'confirmed', label: 'Confirmé' },
      'confirmed': { icon: FaCheckCircle, class: 'confirmed', label: 'Confirmé' },
      'en_attente': { icon: FaClock, class: 'pending', label: 'En attente' },
      'pending': { icon: FaClock, class: 'pending', label: 'En attente' },
      'rejetee': { icon: FaTimes, class: 'failed', label: 'Rejeté' },
      'failed': { icon: FaTimes, class: 'failed', label: 'Échec' },
      'echec': { icon: FaTimes, class: 'failed', label: 'Échec' }
    };

    const statusInfo = statusMap[status] || { icon: FaClock, class: 'pending', label: 'Inconnu' };
    const IconComponent = statusInfo.icon;
    
    return (
      <span className={`status-badge ${statusInfo.class}`}>
        <IconComponent className="status-icon" />
        {statusInfo.label}
      </span>
    );
  };

  const clearMessages = () => {
    setError(null);
    setSuccess(null);
  };

  useEffect(() => {
    if (error || success) {
      const timer = setTimeout(clearMessages, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, success]);

  // Pagination
  const totalPages = Math.ceil(filteredPaiements.length / itemsPerPage);
  const paginatedPaiements = filteredPaiements.slice(
    (currentPage - 1) * itemsPerPage, 
    currentPage * itemsPerPage
  );

  return (
    <div className="payement-admin">
      {/* Header Section */}
      <div className="section-header">
        <div className="header-content">
          <div className="header-title">
            <div className="icon-wrapper">
              <FaMoneyBillWave />
            </div>
            <div>
              <h2>Gestion des Paiements</h2>
              <p>Administration des transactions fiscales</p>
            </div>
          </div>
          <div className="header-actions">
            <button 
              className="btn-refresh" 
              onClick={loadPaiements}
              disabled={isLoading}
              title="Actualiser"
            >
              <FaSync className={isLoading ? 'spinning' : ''} />
            </button>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="stats-container">
        <div className="stat-card confirmed">
          <div className="stat-icon">
            <FaCheckCircle />
          </div>
          <div className="stat-content">
            <span className="stat-value">{stats.confirmed}</span>
            <span className="stat-label">Paiements Confirmés</span>
          </div>
        </div>
        <div className="stat-card pending">
          <div className="stat-icon">
            <FaClock />
          </div>
          <div className="stat-content">
            <span className="stat-value">{stats.pending}</span>
            <span className="stat-label">En Attente</span>
          </div>
        </div>
        <div className="stat-card failed">
          <div className="stat-icon">
            <FaTimes />
          </div>
          <div className="stat-content">
            <span className="stat-value">{stats.failed}</span>
            <span className="stat-label">Échoués/Rejetés</span>
          </div>
        </div>
        <div className="stat-card revenue">
          <div className="stat-icon">
            <FaChartLine />
          </div>
          <div className="stat-content">
            <span className="stat-value">{formatAmount(stats.totalAmount)}</span>
            <span className="stat-label">Chiffre d'Affaires Total</span>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="filters-container">
        <div className="search-box">
          <FaSearch className="search-icon" />
          <input
            className="search-input"
            type="text"
            placeholder="Rechercher par contribuable, NIF, référence..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="filter-group">
          <FaFilter className="filter-icon" />
          <select 
            className="filter-select"
            value={statusFilter} 
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">Tous les statuts</option>
            <option value="confirmed">Confirmés</option>
            <option value="pending">En attente</option>
            <option value="failed">Échoués</option>
          </select>
        </div>

        <div className="filter-group">
          <select 
            className="filter-select"
            value={filterPeriod} 
            onChange={(e) => setFilterPeriod(e.target.value)}
          >
            <option value="all">Toutes périodes</option>
            <option value="today">Aujourd'hui</option>
            <option value="week">Cette semaine</option>
            <option value="month">Ce mois</option>
            <option value="year">Cette année</option>
          </select>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="message error">
          <FaExclamationTriangle />
          {error}
        </div>
      )}
      {success && (
        <div className="message success">
          <FaCheckCircle />
          {success}
        </div>
      )}

      {/* Gestion des Soldes */}
      <div className="balance-section">
        <h3 className="section-subtitle">
          <FaUser /> Gestion des Soldes Clients
        </h3>
        <div className="balance-controls">
          <select
            className="client-select"
            value={selectedUser?.id || ''}
            onChange={(e) => {
              const user = users.find((u) => u.id === parseInt(e.target.value));
              setSelectedUser(user || null);
            }}
          >
            <option value="">Sélectionner un client...</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.nom} {user.prenoms} ({user.nif}) - {formatAmount(user.balance)}
              </option>
            ))}
          </select>
          
          <button
            className="btn-manage-balance"
            onClick={() => setShowBalanceModal(true)}
            disabled={!selectedUser}
          >
            <FaEdit /> Gérer le solde
          </button>
        </div>

        {selectedUser && (
          <div className="current-balance-info">
            <FaUser className="user-icon" />
            <span>
              <strong>{selectedUser.nom} {selectedUser.prenoms}</strong> 
              - Solde actuel: <span className="balance-amount">{formatAmount(selectedUser.balance)}</span>
            </span>
          </div>
        )}
      </div>

      {/* Tableau des Paiements */}
      <div className="table-container">
        <div className="table-header">
          <span className="table-count">
            {filteredPaiements.length} paiement{filteredPaiements.length !== 1 ? 's' : ''} trouvé{filteredPaiements.length !== 1 ? 's' : ''}
          </span>
        </div>

        {isLoading ? (
          <div className="loading-state">
            <FaSync className="spinner" />
            <span>Chargement des paiements...</span>
          </div>
        ) : paginatedPaiements.length === 0 ? (
          <div className="empty-state">
            <FaMoneyBillWave className="empty-icon" />
            <h3>Aucun paiement trouvé</h3>
            <p>Aucun résultat ne correspond à vos critères de recherche.</p>
            {(searchTerm || statusFilter !== 'all' || filterPeriod !== 'all') && (
              <button 
                className="btn-clear-filters"
                onClick={() => {
                  setSearchTerm('');
                  setStatusFilter('all');
                  setFilterPeriod('all');
                }}
              >
                Effacer les filtres
              </button>
            )}
          </div>
        ) : (
          <>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Référence</th>
                  <th>Contribuable</th>
                  <th>NIF</th>
                  <th>Type d'impôt</th>
                  <th>Montant</th>
                  <th>Date création</th>
                  <th>Date validation</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedPaiements.map((paiement) => (
                  <tr key={paiement.id} className="table-row">
                    <td className="reference-cell">{paiement.reference}</td>
                    <td className="contribuable-cell">{paiement.contribuable}</td>
                    <td className="nif-cell">{paiement.nif}</td>
                    <td className="type-cell">{paiement.typeImpot}</td>
                    <td className="amount-cell">{formatAmount(paiement.montant)}</td>
                    <td className="date-cell">{formatDate(paiement.dateCreation)}</td>
                    <td className="date-cell">{formatDate(paiement.dateValidation)}</td>
                    <td className="status-cell">
                      {getStatusIcon(paiement.status)}
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button 
                          className="action-btn view" 
                          title="Voir les détails"
                          onClick={() => {/* Implement view details */}}
                        >
                          <FaEye />
                        </button>
                        
                        {(paiement.status === 'en_attente' || paiement.status === 'pending') && (
                          <>
                            <button
                              className="action-btn validate"
                              title="Confirmer le paiement"
                              onClick={() => handleStatusUpdate(paiement.id, 'confirme')}
                              disabled={actionLoading}
                            >
                              <FaCheckCircle />
                            </button>
                            <button
                              className="action-btn reject"
                              title="Rejeter le paiement"
                              onClick={() => handleStatusUpdate(paiement.id, 'rejetee')}
                              disabled={actionLoading}
                            >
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

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="pagination">
                <button
                  className="pagination-btn"
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                >
                  Précédent
                </button>
                
                <span className="pagination-info">
                  Page {currentPage} sur {totalPages}
                </span>
                
                <button
                  className="pagination-btn"
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                >
                  Suivant
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Modal d'ajustement de solde */}
      {showBalanceModal && selectedUser && (
        <div className="modal-overlay" onClick={() => setShowBalanceModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">
                <FaEdit />
                <h2>Ajustement de Solde</h2>
              </div>
              <button 
                className="close-btn"
                onClick={() => {
                  setShowBalanceModal(false);
                  resetBalanceForm();
                }}
              >
                <FaTimes />
              </button>
            </div>

            <div className="modal-body">
              <div className="user-info">
                <FaUser className="user-icon" />
                <div>
                  <strong>{selectedUser.nom} {selectedUser.prenoms}</strong>
                  <div className="current-balance">
                    Solde actuel: <span className="balance-display">{formatAmount(selectedUser.balance)}</span>
                  </div>
                </div>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label>Type d'ajustement *</label>
                  <div className="balance-type-selector">
                    <button
                      type="button"
                      className={`type-btn ${balanceType === 'credit' ? 'active' : ''}`}
                      onClick={() => setBalanceType('credit')}
                    >
                      <FaPlus /> Créditer
                    </button>
                    <button
                      type="button"
                      className={`type-btn ${balanceType === 'debit' ? 'active' : ''}`}
                      onClick={() => setBalanceType('debit')}
                    >
                      <FaMinus /> Débiter
                    </button>
                  </div>
                </div>

                <div className="form-group">
                  <label>Montant (MGA) *</label>
                  <input
                    className="form-input"
                    type="number"
                    value={balanceAmount}
                    onChange={(e) => setBalanceAmount(e.target.value)}
                    placeholder="0"
                    min="1"
                    step="1"
                  />
                </div>

                <div className="form-group full-width">
                  <label>Motif de l'ajustement *</label>
                  <textarea
                    className="form-textarea"
                    value={balanceReason}
                    onChange={(e) => setBalanceReason(e.target.value)}
                    placeholder="Décrivez la raison de cet ajustement..."
                    rows="3"
                  />
                </div>

                <div className="form-group full-width">
                  <label>Mot de passe administrateur *</label>
                  <input
                    className="form-input"
                    type="password"
                    value={balancePassword}
                    onChange={(e) => setBalancePassword(e.target.value)}
                    placeholder="Votre mot de passe administrateur"
                  />
                </div>

                {balanceAmount && !isNaN(parseFloat(balanceAmount)) && (
                  <div className="form-group full-width">
                    <label>Nouveau solde prévisionnel</label>
                    <div className="balance-preview">
                      {formatAmount(
                        balanceType === 'credit'
                          ? (selectedUser.balance || 0) + parseFloat(balanceAmount)
                          : Math.max(0, (selectedUser.balance || 0) - parseFloat(balanceAmount))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {error && <div className="error-message">{error}</div>}
            </div>

            <div className="modal-footer">
              <button
                className="btn-cancel"
                onClick={() => {
                  setShowBalanceModal(false);
                  resetBalanceForm();
                }}
                disabled={actionLoading}
              >
                <FaTimes /> Annuler
              </button>
              <button
                className="btn-save"
                onClick={handleBalanceUpdate}
                disabled={!balanceAmount || !balanceReason || !balancePassword || actionLoading}
              >
                {actionLoading ? (
                  <>
                    <FaSync className="spinner" />
                    Traitement...
                  </>
                ) : (
                  <>
                    <FaCheckCircle />
                    Confirmer l'ajustement
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PayementAdmin;