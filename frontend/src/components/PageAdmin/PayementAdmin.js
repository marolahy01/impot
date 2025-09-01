import React, { useState, useEffect, useCallback } from 'react';
import { 
  FaCheckCircle, 
  FaClock, 
  FaTimes, 
  FaCreditCard,
  FaMobileAlt,
  FaUniversity,
  FaMoneyBillWave,
  FaSearch,
  FaEye,
  FaEdit,
  FaExclamationTriangle,
  FaFilePdf,
  FaFileExcel,
  FaChartPie,
  FaWallet,
  FaPlus,
  FaMinus,
  FaUser,
  FaHistory,
  FaDownload
} from 'react-icons/fa';
import {
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';
import axios from 'axios';
import './PayementAdmin.css';

const MOBILE_MONEY_NUMBERS = {
  'Airtel Money': '0330214962',
  'MVola': '0340214962',
  'Orange Money': '0320214962'
};

const PayementAdmin = () => {
  const [activeTab, setActiveTab] = useState('confirmed');
  const [paiements, setPaiements] = useState([]);
  const [filteredPaiements, setFilteredPaiements] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMethod, setFilterMethod] = useState('all');
  const [filterPeriod, setFilterPeriod] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  const [selectedUser, setSelectedUser] = useState(null);
  const [balanceAmount, setBalanceAmount] = useState('');
  const [balanceType, setBalanceType] = useState('credit');
  const [balanceReason, setBalanceReason] = useState('');
  const [users, setUsers] = useState([]);
  const [balanceHistory, setBalanceHistory] = useState([]);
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
    activeUsers: 0
  });

  const [paymentMethodStats, setPaymentMethodStats] = useState([
    { name: 'Airtel Money', value: 35, count: 142 },
    { name: 'MVola', value: 28, count: 98 },
    { name: 'Orange Money', value: 22, count: 76 },
    { name: 'PayPal', value: 10, count: 34 },
    { name: 'Carte bancaire', value: 5, count: 18 }
  ]);

  const [monthlyTrends, setMonthlyTrends] = useState([
    { name: 'Jan', confirmed: 45, pending: 12, failed: 3 },
    { name: 'Fév', confirmed: 52, pending: 8, failed: 5 },
    { name: 'Mar', confirmed: 48, pending: 15, failed: 2 },
    { name: 'Avr', confirmed: 61, pending: 10, failed: 4 },
    { name: 'Mai', confirmed: 55, pending: 18, failed: 6 },
    { name: 'Jun', confirmed: 67, pending: 14, failed: 3 }
  ]);

  const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:8080';

  const formatAmount = (amount) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'MGA'
    }).format(amount);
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
        params: { status: activeTab === 'confirmed' ? 'confirme' : activeTab === 'pending' ? 'en_attente' : activeTab === 'failed' ? 'rejetee' : 'all' }
      });
      
      if (paymentsResponse.data.success) {
        const payments = paymentsResponse.data.data.map(p => ({
          id: p.id,
          contribuable: p.contribuable,
          nif: p.nif,
          montant: p.paymentAmount,
          typeImpot: p.typeImpot,
          methodePaiement: p.methodePaiement,
          reference: p.reference,
          dateCreation: p.dateCreation,
          dateValidation: p.dateValidation,
          status: p.status,
          declarationId: p.declaration?.id,
          userId: p.user?.id
        }));
        setPaiements(payments);
        setFilteredPaiements(payments);
      } else {
        throw new Error(paymentsResponse.data.message || 'Erreur lors de la récupération des paiements');
      }

      const statsResponse = await axios.get(`${baseUrl}/api/admin/payments/stats`, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      
      if (statsResponse.data.success) {
        setStats(statsResponse.data.data);
        setPaymentMethodStats(statsResponse.data.data.paymentMethodStats || paymentMethodStats);
      } else {
        throw new Error(statsResponse.data.message || 'Erreur lors de la récupération des statistiques');
      }

      const usersResponse = await axios.get(`${baseUrl}/api/users`, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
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
  }, [activeTab, baseUrl]);

  useEffect(() => {
    loadPaiements();
  }, [loadPaiements]);

  useEffect(() => {
    let filtered = [...paiements];

    if (searchTerm) {
      filtered = filtered.filter(p =>
        p.contribuable.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.nif.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.id.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterMethod !== 'all') {
      filtered = filtered.filter(p => p.methodePaiement === filterMethod);
    }

    if (filterPeriod !== 'all') {
      const now = new Date();
      filtered = filtered.filter(p => {
        const creationDate = new Date(p.dateCreation);
        if (filterPeriod === 'today') {
          return creationDate.toDateString() === now.toDateString();
        } else if (filterPeriod === 'week') {
          const oneWeekAgo = new Date(now.setDate(now.getDate() - 7));
          return creationDate >= oneWeekAgo;
        } else if (filterPeriod === 'month') {
          return creationDate.getMonth() === now.getMonth() && creationDate.getFullYear() === now.getFullYear();
        }
        return true;
      });
    }

    setFilteredPaiements(filtered);
    setCurrentPage(1);
  }, [searchTerm, filterMethod, filterPeriod, paiements]);

  const handleBalanceUpdate = async () => {
    if (!selectedUser || !balanceAmount || !balanceReason) {
      setError('Veuillez remplir tous les champs');
      return;
    }

    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${baseUrl}/api/admin/payments/balance`, {
        userId: selectedUser.id,
        amount: parseFloat(balanceAmount),
        action: balanceType === 'credit' ? 'add' : 'subtract',
        reason: balanceReason,
        agent: 'Admin'
      }, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
      });

      if (response.data.success) {
        setShowBalanceModal(false);
        setSelectedUser(null);
        setBalanceAmount('');
        setBalanceReason('');
        setBalanceType('credit');
        loadPaiements();
        setError(null);
      } else {
        throw new Error(response.data.message || 'Erreur lors de la mise à jour du solde');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la mise à jour du solde');
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportPDF = () => {
    try {
      const dataToExport = filteredPaiements.map(p => ({
        Contribuable: p.contribuable,
        NIF: p.nif,
        Montant: formatAmount(p.montant),
        'Type Impôt': p.typeImpot,
        Méthode: p.methodePaiement,
        Référence: p.reference,
        Date: new Date(p.dateCreation).toLocaleDateString('fr-FR'),
        Statut: p.status === 'confirme' ? 'Confirmé' : p.status === 'en_attente' ? 'En attente' : 'Échoué'
      }));
      
      console.log('Export PDF:', dataToExport);
      setError('Export PDF en cours de développement');
    } catch (err) {
      setError('Erreur lors de l\'export PDF');
    }
  };

  const handleExportExcel = () => {
    try {
      const dataToExport = filteredPaiements.map(p => ({
        Contribuable: p.contribuable,
        NIF: p.nif,
        Montant: p.montant,
        'Type Impôt': p.typeImpot,
        Méthode: p.methodePaiement,
        Référence: p.reference,
        Date: new Date(p.dateCreation).toLocaleDateString('fr-FR'),
        Statut: p.status === 'confirme' ? 'Confirmé' : p.status === 'en_attente' ? 'En attente' : 'Échoué'
      }));
      
      console.log('Export Excel:', dataToExport);
      setError('Export Excel en cours de développement');
    } catch (err) {
      setError('Erreur lors de l\'export Excel');
    }
  };

  const handleViewPayment = (payment) => {
    console.log('Voir paiement:', payment);
    setError('Fonction de visualisation en cours de développement');
  };

  const handleEditPayment = (payment) => {
    console.log('Modifier paiement:', payment);
    setError('Fonction de modification en cours de développement');
  };

  const getMethodIcon = (method) => {
    switch (method) {
      case 'Airtel Money':
      case 'MVola':
      case 'Orange Money':
        return <FaMobileAlt />;
      case 'PayPal':
        return <FaCreditCard />;
      case 'BankCard':
        return <FaUniversity />;
      default:
        return <FaMoneyBillWave />;
    }
  };

  const getMethodNumber = (method) => {
    return MOBILE_MONEY_NUMBERS[method] || 'N/A';
  };

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredPaiements.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredPaiements.length / itemsPerPage);

  const COLORS = ['#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#3b82f6'];

  return (
    <div className="payement-admin">
      <div className="payement-header">
        <h1>Gestion des Paiements</h1>
        <p>Administration des transactions et soldes des contribuables</p>
      </div>

      {error && (
        <div className="error-message">
          <FaExclamationTriangle />
          {error}
          <button 
            onClick={() => setError(null)}
            style={{ 
              marginLeft: 'auto', 
              background: 'none', 
              border: 'none', 
              color: 'inherit', 
              cursor: 'pointer',
              fontSize: '1.2rem'
            }}
          >
            <FaTimes />
          </button>
        </div>
      )}

      <div className="stats-overview">
        <div className="stat-card confirmed">
          <div className="stat-icon">
            <FaCheckCircle />
          </div>
          <div className="stat-content">
            <h3>{stats.confirmed}</h3>
            <p>Paiements Confirmés</p>
            <span className="stat-amount">{formatAmount(stats.confirmedAmount)}</span>
          </div>
        </div>

        <div className="stat-card pending">
          <div className="stat-icon">
            <FaClock />
          </div>
          <div className="stat-content">
            <h3>{stats.pending}</h3>
            <p>Paiements en Attente</p>
            <span className="stat-amount">{formatAmount(stats.pendingAmount)}</span>
          </div>
        </div>

        <div className="stat-card failed">
          <div className="stat-icon">
            <FaTimes />
          </div>
          <div className="stat-content">
            <h3>{stats.failed}</h3>
            <p>Paiements Échoués</p>
            <span className="stat-amount">{formatAmount(stats.failed)}</span>
          </div>
        </div>

        <div className="stat-card balance">
          <div className="stat-icon">
            <FaWallet />
          </div>
          <div className="stat-content">
            <h3>{formatAmount(stats.totalBalance)}</h3>
            <p>Solde Total</p>
            <span className="stat-amount">{stats.activeUsers} Utilisateurs</span>
          </div>
        </div>
      </div>

      <div className="tabs-navigation">
        <button
          className={`tab-btn ${activeTab === 'confirmed' ? 'active' : ''}`}
          onClick={() => setActiveTab('confirmed')}
        >
          <FaCheckCircle /> 
          Confirmés
          <span className="tab-count">{stats.confirmed}</span>
        </button>
        <button
          className={`tab-btn ${activeTab === 'pending' ? 'active' : ''}`}
          onClick={() => setActiveTab('pending')}
        >
          <FaClock /> 
          En Attente
          <span className="tab-count">{stats.pending}</span>
        </button>
        <button
          className={`tab-btn ${activeTab === 'failed' ? 'active' : ''}`}
          onClick={() => setActiveTab('failed')}
        >
          <FaTimes /> 
          Échoués
          <span className="tab-count">{stats.failed}</span>
        </button>
        <button
          className={`tab-btn ${activeTab === 'all' ? 'active' : ''}`}
          onClick={() => setActiveTab('all')}
        >
          <FaMoneyBillWave /> 
          Tous
          <span className="tab-count">{paiements.length}</span>
        </button>
      </div>

      <div className="search-filters">
        <div className="search-bar">
          <FaSearch />
          <input
            type="text"
            placeholder="Rechercher par contribuable, NIF ou ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filters">
          <select
            value={filterMethod}
            onChange={(e) => setFilterMethod(e.target.value)}
          >
            <option value="all">Toutes les méthodes</option>
            <option value="Airtel Money">Airtel Money</option>
            <option value="MVola">MVola</option>
            <option value="Orange Money">Orange Money</option>
            <option value="PayPal">PayPal</option>
            <option value="BankCard">Carte bancaire</option>
          </select>
          <select
            value={filterPeriod}
            onChange={(e) => setFilterPeriod(e.target.value)}
          >
            <option value="all">Toutes périodes</option>
            <option value="today">Aujourd'hui</option>
            <option value="week">Cette semaine</option>
            <option value="month">Ce mois</option>
          </select>
        </div>
        <div className="export-buttons">
          <button 
            className="export-btn pdf"
            onClick={handleExportPDF}
            disabled={isLoading}
          >
            <FaFilePdf /> Exporter PDF
          </button>
          <button 
            className="export-btn excel"
            onClick={handleExportExcel}
            disabled={isLoading}
          >
            <FaFileExcel /> Exporter Excel
          </button>
        </div>
      </div>

      <div className="tab-content">
        <div className="paiements-table">
          <table>
            <thead>
              <tr>
                <th>Contribuable</th>
                <th>NIF</th>
                <th>Montant</th>
                <th>Type d'Impôt</th>
                <th>Méthode</th>
                <th>Référence</th>
                <th>Date</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {currentItems.length > 0 ? (
                currentItems.map((paiement) => (
                  <tr key={paiement.id}>
                    <td className="contribuable-cell">{paiement.contribuable}</td>
                    <td>{paiement.nif}</td>
                    <td className="amount-cell">{formatAmount(paiement.montant)}</td>
                    <td>
                      <span className={`type-badge ${paiement.typeImpot.toLowerCase()}`}>
                        {paiement.typeImpot}
                      </span>
                    </td>
                    <td>
                      <div className="method-info">
                        <span className="method-icon">{getMethodIcon(paiement.methodePaiement)}</span>
                        <div className="method-details">
                          <span className="method-name">{paiement.methodePaiement}</span>
                          <span className="method-number">{getMethodNumber(paiement.methodePaiement)}</span>
                        </div>
                      </div>
                    </td>
                    <td className="ref-cell">{paiement.reference}</td>
                    <td>{new Date(paiement.dateCreation).toLocaleDateString('fr-FR')}</td>
                    <td>
                      <span className={`status ${paiement.status}`}>
                        {paiement.status === 'confirme' && <FaCheckCircle />}
                        {paiement.status === 'en_attente' && <FaClock />}
                        {paiement.status === 'rejetee' && <FaTimes />}
                        {paiement.status === 'confirme' ? 'Confirmé' :
                         paiement.status === 'en_attente' ? 'En attente' :
                         paiement.status === 'rejetee' ? 'Échoué' : paiement.status}
                      </span>
                    </td>
                    <td>
                      <button 
                        className="action-btn view"
                        onClick={() => handleViewPayment(paiement)}
                        title="Voir détails"
                      >
                        <FaEye />
                      </button>
                      <button 
                        className="action-btn edit"
                        onClick={() => handleEditPayment(paiement)}
                        title="Modifier"
                      >
                        <FaEdit />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="9" className="no-data">
                    {isLoading ? 'Chargement...' : 'Aucun paiement trouvé'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="pagination">
            <button
              disabled={currentPage === 1 || isLoading}
              onClick={() => setCurrentPage(prev => prev - 1)}
            >
              Précédent
            </button>
            <span>Page {currentPage} sur {totalPages}</span>
            <button
              disabled={currentPage === totalPages || isLoading}
              onClick={() => setCurrentPage(prev => prev + 1)}
            >
              Suivant
            </button>
          </div>
        )}
      </div>

      <div className="charts-section">
        <h2><FaChartPie /> Statistiques des Paiements</h2>
        <div className="charts-container">
          <div className="chart-card">
            <h3>Répartition des Méthodes de Paiement</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={paymentMethodStats}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  fill="#8884d8"
                  label={({name, percent}) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {paymentMethodStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`${value}%`, 'Pourcentage']} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
          
          <div className="chart-card">
            <h3>Tendances Mensuelles</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="name" stroke="#a0a9c0" />
                <YAxis stroke="#a0a9c0" />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'rgba(26, 28, 41, 0.95)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '12px',
                    color: '#ffffff'
                  }}
                />
                <Legend />
                <Line type="monotone" dataKey="confirmed" stroke="#10b981" strokeWidth={3} />
                <Line type="monotone" dataKey="pending" stroke="#f59e0b" strokeWidth={3} />
                <Line type="monotone" dataKey="failed" stroke="#ef4444" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="balance-management">
        <h2><FaWallet /> Gestion des Soldes</h2>
        <div className="balance-header">
          <select
            value={selectedUser?.id || ''}
            onChange={(e) => {
              const user = users.find(u => u.id === parseInt(e.target.value));
              setSelectedUser(user || null);
              setError(null);
            }}
          >
            <option value="">Sélectionner un contribuable</option>
            {users.map(user => (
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
            <FaUser /> {selectedUser.nom} {selectedUser.prenoms} - 
            Solde actuel: <strong>{formatAmount(selectedUser.balance || 0)}</strong>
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
                    setError(null);
                  }}
                >
                  <FaTimes />
                </button>
              </div>
              
              <div className="modal-body">
                <div className="current-balance">
                  <FaUser /> {selectedUser.nom} {selectedUser.prenoms}<br />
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

                {balanceAmount && !isNaN(parseFloat(balanceAmount)) && (
                  <div className="balance-preview">
                    <strong>
                      Nouveau solde: {formatAmount(
                        balanceType === 'credit' 
                          ? (selectedUser.balance || 0) + parseFloat(balanceAmount)
                          : Math.max(0, (selectedUser.balance || 0) - parseFloat(balanceAmount))
                      )}
                    </strong>
                  </div>
                )}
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
                    setError(null);
                  }}
                  disabled={isLoading}
                >
                  Annuler
                </button>
                <button 
                  className="confirm-btn"
                  onClick={handleBalanceUpdate}
                  disabled={!selectedUser || !balanceAmount || !balanceReason || isLoading}
                >
                  {isLoading ? 'Traitement...' : 'Confirmer l\'ajustement'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PayementAdmin;