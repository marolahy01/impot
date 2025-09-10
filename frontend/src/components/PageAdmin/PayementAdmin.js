import React, { useState, useEffect, useCallback } from 'react';
import { FaSearch, FaEye, FaEdit, FaCheckCircle,FaClock, FaTimes, FaUser, FaPlus, FaMinus } from 'react-icons/fa';
import axios from 'axios';
import './PayementAdmin.css';

const PayementAdmin = () => {
  const [paiements, setPaiements] = useState([]);
  const [filteredPaiements, setFilteredPaiements] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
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
  const [isLoading, setIsLoading] = useState(false);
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
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'MGA' }).format(amount);
  };

  const loadPaiements = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setError('Administrateur non authentifié');
      return;
    }

    setIsLoading(true);
    try {
      const paymentsResponse = await axios.get(`${baseUrl}/api/admin/payments`, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        params: { status: 'all' },
      });

      if (paymentsResponse.data.success) {
        const payments = paymentsResponse.data.data
          .map((p) => ({
            id: p.id,
            contribuable: p.contribuable,
            nif: p.nif,
            montant: p.paymentAmount,
            typeImpot: p.typeImpot,
            reference: p.reference,
            dateCreation: p.dateCreation,
            dateValidation: p.dateValidation,
            status: p.status,
            declarationId: p.declaration?.id,
            userId: p.user?.id,
          }))
          .sort((a, b) => new Date(b.dateCreation) - new Date(a.dateCreation));
        setPaiements(payments);
        setFilteredPaiements(payments);
      } else {
        throw new Error(paymentsResponse.data.message || 'Erreur lors de la récupération des paiements');
      }

      const statsResponse = await axios.get(`${baseUrl}/api/admin/payments/stats`, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      });

      if (statsResponse.data.success) {
        setStats(statsResponse.data.data);
      } else {
        throw new Error(statsResponse.data.message || 'Erreur lors de la récupération des statistiques');
      }

      const usersResponse = await axios.get(`${baseUrl}/api/users`, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      });

      if (usersResponse.data.success) {
        setUsers(usersResponse.data.data);
      } else {
        throw new Error(usersResponse.data.message || 'Erreur lors de la récupération des utilisateurs');
      }

      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la récupération des données');
    } finally {
      setIsLoading(false);
    }
  }, [baseUrl]);

  useEffect(() => {
    loadPaiements();
  }, [loadPaiements]);

  useEffect(() => {
    let filtered = [...paiements];

    if (searchTerm) {
      filtered = filtered.filter(
        (p) =>
          p.contribuable.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.nif.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.id.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    if (filterPeriod !== 'all') {
      const now = new Date();
      filtered = filtered.filter((p) => {
        const creationDate = new Date(p.dateCreation);
        if (filterPeriod === 'today') {
          return creationDate.toDateString() === now.toDateString();
        } else if (filterPeriod === 'week') {
          const oneWeekAgo = new Date(now.setDate(now.getDate() - 7));
          return creationDate >= oneWeekAgo;
        } else if (filterPeriod === 'month') {
          const oneMonthAgo = new Date(now.setMonth(now.getMonth() - 1));
          return creationDate >= oneMonthAgo;
        } else if (filterPeriod === 'year') {
          return creationDate.getFullYear() === now.getFullYear();
        }
        return true;
      });
    }

    setFilteredPaiements(filtered);
  }, [searchTerm, filterPeriod, paiements]);

  const handleBalanceUpdate = async () => {
    if (!selectedUser || !balanceAmount || !balanceReason || !balancePassword) {
      setError('Veuillez remplir tous les champs');
      return;
    }

    const amount = parseFloat(balanceAmount);
    if (isNaN(amount) || amount <= 0) {
      setError('Le montant doit être un nombre positif');
      return;
    }

    setIsLoading(true);
    try {
      const response = await axios.post(
        `${baseUrl}/api/admin/payments/balance`,
        {
          userId: selectedUser.id,
          amount: amount,
          action: balanceType === 'credit' ? 'add' : 'subtract',
          reason: balanceReason,
          password: balancePassword,
        },
        {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'application/json' },
        }
      );

      if (response.data.success) {
        setShowBalanceModal(false);
        setSelectedUser(null);
        setBalanceAmount('');
        setBalanceReason('');
        setBalanceType('credit');
        setBalancePassword('');
        setError(null);
        await loadPaiements();
        alert('Solde mis à jour avec succès');
      } else {
        throw new Error(response.data.message || 'Erreur lors de la mise à jour du solde');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la mise à jour du solde');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'confirme':
        return <FaCheckCircle className="status-icon confirmed" />;
      case 'en_attente':
        return <FaClock className="status-icon pending" />;
      case 'rejetee':
      case 'echec':
        return <FaTimes className="status-icon failed" />;
      default:
        return null;
    }
  };

  const totalPages = Math.ceil(filteredPaiements.length / itemsPerPage);
  const paginatedPaiements = filteredPaiements.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="payement-admin">
      <div className="page-header">
        <h1 className="page-title">💸 Paiements - Vue Administrateur</h1>
        <p className="page-description">Gestion des paiements fiscaux</p>
      </div>
      <div className="tab-pane">
        <div className="stats-container">
          <div className="stat-card">
            <span className="stat-value">{stats.confirmed}</span>
            <span className="stat-label">Confirmés</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{stats.pending}</span>
            <span className="stat-label">En attente</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{stats.failed}</span>
            <span className="stat-label">Échoués</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{formatAmount(stats.totalAmount)}</span>
            <span className="stat-label">Montant Total</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{formatAmount(stats.confirmedAmount)}</span>
            <span className="stat-label">Montant Confirmé</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{stats.activeUsers}</span>
            <span className="stat-label">Utilisateurs Actifs</span>
          </div>
        </div>
        <div className="controls">
          <div className="search-bar">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder="Rechercher par NIF, contribuable ou ID"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="filters">
            <select value={filterPeriod} onChange={(e) => setFilterPeriod(e.target.value)}>
              <option value="all">Toutes périodes</option>
              <option value="today">Aujourd'hui</option>
              <option value="week">Cette semaine</option>
              <option value="month">Ce mois</option>
              <option value="year">Cette année</option>
            </select>
          </div>
        </div>
        {error && <div className="error-message">{error}</div>}
        {isLoading ? (
          <div className="loading">Chargement...</div>
        ) : (
          <>
            <div className="table-container">
              <table className="paiements-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Contribuable</th>
                    <th>NIF</th>
                    <th>Type d'impôt</th>
                    <th>Montant (MGA)</th>
                    <th>Référence</th>
                    <th>Date de création</th>
                    <th>Date de validation</th>
                    <th>Statut</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedPaiements.map((paiement) => (
                    <tr key={paiement.id}>
                      <td>{paiement.id}</td>
                      <td>{paiement.contribuable}</td>
                      <td>{paiement.nif}</td>
                      <td>{paiement.typeImpot}</td>
                      <td className="amount-cell">{formatAmount(paiement.montant)}</td>
                      <td>{paiement.reference}</td>
                      <td>{new Date(paiement.dateCreation).toLocaleDateString('fr-FR')}</td>
                      <td>{paiement.dateValidation ? new Date(paiement.dateValidation).toLocaleDateString('fr-FR') : '-'}</td>
                      <td>{getStatusIcon(paiement.status)} {paiement.status}</td>
                      <td>
                        <div className="action-buttons">
                          <button className="action-btn view" title="Voir"><FaEye /></button>
                          <button className="action-btn edit" title="Modifier"><FaEdit /></button>
                          {paiement.status === 'en_attente' && (
                            <>
                              <button
                                className="action-btn validate"
                                title="Valider"
                                onClick={async () => {
                                  try {
                                    await axios.post(
                                      `${baseUrl}/api/admin/payments/${paiement.id}/status`,
                                      { status: 'confirme' },
                                      { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
                                    );
                                    loadPaiements();
                                  } catch (err) {
                                    setError(err.response?.data?.message || 'Erreur lors de la validation');
                                  }
                                }}
                              >
                                <FaCheckCircle />
                              </button>
                              <button
                                className="action-btn reject"
                                title="Rejeter"
                                onClick={async () => {
                                  try {
                                    await axios.post(
                                      `${baseUrl}/api/admin/payments/${paiement.id}/status`,
                                      { status: 'rejetee' },
                                      { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
                                    );
                                    loadPaiements();
                                  } catch (err) {
                                    setError(err.response?.data?.message || 'Erreur lors du rejet');
                                  }
                                }}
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
            </div>
            {totalPages > 1 && (
              <div className="pagination">
                <button
                  onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="pagination-btn"
                >
                  Précédent
                </button>
                <span className="pagination-info">Page {currentPage} sur {totalPages}</span>
                <button
                  onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="pagination-btn"
                >
                  Suivant
                </button>
              </div>
            )}
            <div className="balance-controls">
              <select
                className="client-select"
                value={selectedUser?.id || ''}
                onChange={(e) => {
                  const user = users.find((u) => u.id === parseInt(e.target.value));
                  setSelectedUser(user || null);
                }}
              >
                <option value="">Sélectionner un client</option>
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.nom} {user.prenoms} ({user.nif}) - {formatAmount(user.balance || 0)}
                  </option>
                ))}
              </select>
              <button
                className="manage-balance-btn"
                onClick={() => setShowBalanceModal(true)}
                disabled={!selectedUser || isLoading}
              >
                <FaEdit /> Ajuster le solde
              </button>
            </div>
            {selectedUser && (
              <div className="current-balance">
                <FaUser /> {selectedUser.nom} {selectedUser.prenoms} - Solde actuel: <strong>{formatAmount(selectedUser.balance || 0)}</strong>
              </div>
            )}
            {showBalanceModal && selectedUser && (
              <div className="modal">
                <div className="modal-content">
                  <div className="modal-header">
                    <h2>Ajustement de Solde</h2>
                    <button
                      className="close-btn"
                      onClick={() => {
                        setShowBalanceModal(false);
                        setSelectedUser(null);
                        setBalanceAmount('');
                        setBalanceReason('');
                        setBalanceType('credit');
                        setBalancePassword('');
                        setError(null);
                      }}
                    >
                      <FaTimes />
                    </button>
                  </div>
                  <div className="modal-body">
                    <div className="current-balance">
                      <FaUser /> {selectedUser.nom} {selectedUser.prenoms}
                      <br />
                      <strong>Solde actuel: {formatAmount(selectedUser.balance || 0)}</strong>
                    </div>
                    <div className="form-group">
                      <label>Type d'ajustement</label>
                      <div className="balance-type-selector">
                        <button
                          type="button"
                          className={`type-btn ${balanceType === 'credit' ? 'active' : ''}`}
                          onClick={() => setBalanceType('credit')}
                        >
                          <FaPlus /> Crédit
                        </button>
                        <button
                          type="button"
                          className={`type-btn ${balanceType === 'debit' ? 'active' : ''}`}
                          onClick={() => setBalanceType('debit')}
                        >
                          <FaMinus /> Débit
                        </button>
                      </div>
                    </div>
                    <div className="form-group">
                      <label>Montant (Ar)</label>
                      <input
                        type="number"
                        value={balanceAmount}
                        onChange={(e) => setBalanceAmount(e.target.value)}
                        placeholder="Montant à ajuster"
                        min="1"
                        step="0.01"
                      />
                    </div>
                    <div className="form-group">
                      <label>Motif de l'ajustement</label>
                      <textarea
                        value={balanceReason}
                        onChange={(e) => setBalanceReason(e.target.value)}
                        placeholder="Expliquez la raison de cet ajustement..."
                        rows="3"
                      />
                    </div>
                    <div className="form-group">
                      <label>Mot de passe administrateur</label>
                      <input
                        type="password"
                        value={balancePassword}
                        onChange={(e) => setBalancePassword(e.target.value)}
                        placeholder="Entrez votre mot de passe"
                      />
                    </div>
                    {balanceAmount && !isNaN(parseFloat(balanceAmount)) && (
                      <div className="balance-preview">
                        <strong>
                          Nouveau solde:{' '}
                          {formatAmount(
                            balanceType === 'credit'
                              ? (selectedUser.balance || 0) + parseFloat(balanceAmount)
                              : Math.max(0, (selectedUser.balance || 0) - parseFloat(balanceAmount)),
                          )}
                        </strong>
                      </div>
                    )}
                    {error && <div className="error-message">{error}</div>}
                  </div>
                  <div className="modal-footer">
                    <button
                      className="cancel-btn"
                      onClick={() => {
                        setShowBalanceModal(false);
                        setSelectedUser(null);
                        setBalanceAmount('');
                        setBalanceReason('');
                        setBalanceType('credit');
                        setBalancePassword('');
                        setError(null);
                      }}
                      disabled={isLoading}
                    >
                      Annuler
                    </button>
                    <button
                      className="confirm-btn"
                      onClick={handleBalanceUpdate}
                      disabled={!selectedUser || !balanceAmount || !balanceReason || !balancePassword || isLoading}
                    >
                      {isLoading ? 'Traitement...' : "Confirmer l'ajustement"}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default PayementAdmin;