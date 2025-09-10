import React, { useState, useEffect } from 'react';
import { 
  FaHistory, 
  FaFileAlt, 
  FaMoneyBillWave, 
  FaSearch, 
  FaFilter, 
  FaDownload,
  FaEye,
  FaCalendarAlt,
  FaCheckCircle,
  FaClock,
  FaExclamationTriangle,
  FaTimes,
  FaChevronLeft,
  FaChevronRight,
  FaSortAmountDown,
  FaSortAmountUp,
  FaFileDownload
} from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import './History.css';

function History() {
  // États des données
  const [allTransactions, setAllTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [declarations, setDeclarations] = useState([]);
  const [payments, setPayments] = useState([]);
  const [userData, setUserData] = useState({ id: null, balance: 0 });

  // États de l'interface
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedTab, setSelectedTab] = useState('all'); // all, declarations, payments
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');
  
  // États de pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  
  // États des modales
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [showFilters, setShowFilters] = useState(false);

  // Récupération des données au chargement
  useEffect(() => {
    initializeHistory();
  }, []);

  // Application des filtres
  useEffect(() => {
    applyFilters();
  }, [allTransactions, selectedTab, searchTerm, selectedStatus, selectedType, dateRange, sortBy, sortOrder]);

  // Réinitialisation de la page lors du changement de filtres
  useEffect(() => {
    setCurrentPage(1);
  }, [filteredTransactions]);

  const initializeHistory = async () => {
    setIsLoading(true);
    try {
      await Promise.all([
        fetchUserData(),
        fetchDeclarations(),
        fetchPayments()
      ]);
    } catch (err) {
      console.error('Erreur lors du chargement de l\'historique:', err);
      setError('Erreur lors du chargement des données');
    } finally {
      setIsLoading(false);
    }
  };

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
          balance: response.data.data.balance || 0
        });
      }
    } catch (err) {
      console.warn('Utilisation des données locales pour l\'utilisateur');
      const parsedUserData = JSON.parse(storedUserData);
      setUserData({
        id: parsedUserData.userId || parsedUserData.id,
        balance: parsedUserData.balance || parsedUserData.userData?.balance || 0
      });
    }
  };

  const fetchDeclarations = async () => {
    const token = localStorage.getItem('token');
    const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:8080';

    try {
      const response = await axios.get(`${baseUrl}/api/declarations/user`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        const declarationsData = response.data.data || [];
        setDeclarations(declarationsData);
        
        // Conversion en format transaction uniforme
        const declarationTransactions = declarationsData.map(decl => ({
          id: `decl_${decl.id}`,
          originalId: decl.id,
          type: 'declaration',
          category: decl.typeImpot,
          description: `Déclaration ${decl.typeImpot} - ${decl.periode}`,
          amount: decl.montant,
          date: decl.dateSoumission || decl.createdAt,
          status: decl.status,
          reference: `DECL-${decl.id}`,
          details: {
            periode: decl.periode,
            contribuable: decl.contribuable,
            agent: decl.agent,
            deadlineDate: decl.deadlineDate
          }
        }));
        
        return declarationTransactions;
      }
      return [];
    } catch (err) {
      console.error('Erreur récupération déclarations:', err);
      return [];
    }
  };

  const fetchPayments = async () => {
    const token = localStorage.getItem('token');
    const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:8080';

    try {
      const userId = userData.id;
      if (!userId) return [];

      const response = await axios.get(`${baseUrl}/api/payments/user/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        const paymentsData = response.data.data || [];
        setPayments(paymentsData);
        
        // Conversion en format transaction uniforme
        const paymentTransactions = paymentsData.map(payment => ({
          id: `payment_${payment.id}`,
          originalId: payment.id,
          type: 'payment',
          category: payment.typeImpot,
          description: `Paiement ${payment.typeImpot}`,
          amount: payment.paymentAmount,
          date: payment.dateValidation || payment.dateCreation,
          status: payment.status,
          reference: payment.reference || `PAY-${payment.id}`,
          details: {
            declarationId: payment.declaration?.id,
            paymentMethod: getPaymentMethod(payment.typeImpot),
            processingDate: payment.dateValidation,
            creationDate: payment.dateCreation
          }
        }));
        
        return paymentTransactions;
      }
      return [];
    } catch (err) {
      console.error('Erreur récupération paiements:', err);
      return [];
    }
  };

  const combineTransactions = async () => {
    const declarationTransactions = await fetchDeclarations();
    const paymentTransactions = await fetchPayments();
    
    const combined = [...declarationTransactions, ...paymentTransactions];
    setAllTransactions(combined);
  };

  // Exécuter la combinaison après avoir récupéré les données utilisateur
  useEffect(() => {
    if (userData.id) {
      combineTransactions();
    }
  }, [userData.id]);

  const getPaymentMethod = (typeImpot) => {
    const methods = {
      'TVA': 'Mobile Money',
      'IRSA': 'Banque',
      'IS': 'Espèces',
      'IR': 'Virement'
    };
    return methods[typeImpot] || 'Système intégré';
  };

  const applyFilters = () => {
    let filtered = [...allTransactions];

    // Filtre par onglet
    if (selectedTab !== 'all') {
      filtered = filtered.filter(transaction => transaction.type === selectedTab);
    }

    // Filtre par recherche
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(transaction =>
        transaction.description.toLowerCase().includes(term) ||
        transaction.category.toLowerCase().includes(term) ||
        transaction.reference.toLowerCase().includes(term)
      );
    }

    // Filtre par statut
    if (selectedStatus !== 'all') {
      filtered = filtered.filter(transaction => transaction.status === selectedStatus);
    }

    // Filtre par type
    if (selectedType !== 'all') {
      filtered = filtered.filter(transaction => transaction.category === selectedType);
    }

    // Filtre par date
    if (dateRange.start) {
      filtered = filtered.filter(transaction => 
        new Date(transaction.date) >= new Date(dateRange.start)
      );
    }
    if (dateRange.end) {
      filtered = filtered.filter(transaction => 
        new Date(transaction.date) <= new Date(dateRange.end)
      );
    }

    // Tri
    filtered.sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'date':
          comparison = new Date(a.date) - new Date(b.date);
          break;
        case 'amount':
          comparison = a.amount - b.amount;
          break;
        case 'type':
          comparison = a.type.localeCompare(b.type);
          break;
        case 'status':
          comparison = a.status.localeCompare(b.status);
          break;
        default:
          comparison = new Date(a.date) - new Date(b.date);
      }
      
      return sortOrder === 'desc' ? -comparison : comparison;
    });

    setFilteredTransactions(filtered);
  };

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
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'short',
      day: '2-digit'
    });
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString('fr-FR', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadge = (status, type) => {
    const statusConfig = {
      'en_attente': { icon: FaClock, color: '#f39c12', text: 'En attente', bg: 'rgba(243, 156, 18, 0.1)' },
      'validee': { icon: FaCheckCircle, color: '#27ae60', text: 'Validée', bg: 'rgba(39, 174, 96, 0.1)' },
      'payee': { icon: FaCheckCircle, color: '#2ecc71', text: 'Payée', bg: 'rgba(46, 204, 113, 0.1)' },
      'confirme': { icon: FaCheckCircle, color: '#27ae60', text: 'Confirmé', bg: 'rgba(39, 174, 96, 0.1)' },
      'rejetee': { icon: FaExclamationTriangle, color: '#e74c3c', text: 'Rejetée', bg: 'rgba(231, 76, 60, 0.1)' },
      'echec': { icon: FaExclamationTriangle, color: '#e74c3c', text: 'Échec', bg: 'rgba(231, 76, 60, 0.1)' },
      'brouillon': { icon: FaFileAlt, color: '#95a5a6', text: 'Brouillon', bg: 'rgba(149, 165, 166, 0.1)' }
    };

    const config = statusConfig[status] || statusConfig['en_attente'];
    const StatusIcon = config.icon;

    return (
      <span 
        className="status-badge" 
        style={{ 
          color: config.color,
          backgroundColor: config.bg,
          border: `1px solid ${config.color}30`
        }}
      >
        <StatusIcon /> {config.text}
      </span>
    );
  };

  const getTypeIcon = (type) => {
    return type === 'declaration' ? FaFileAlt : FaMoneyBillWave;
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedStatus('all');
    setSelectedType('all');
    setDateRange({ start: '', end: '' });
    setSortBy('date');
    setSortOrder('desc');
    setCurrentPage(1);
  };

  const exportData = async (format) => {
    try {
      const dataToExport = filteredTransactions;
      
      if (format === 'csv') {
        exportToCSV(dataToExport);
      } else if (format === 'json') {
        exportToJSON(dataToExport);
      }
    } catch (err) {
      console.error('Erreur lors de l\'export:', err);
      setError('Erreur lors de l\'export des données');
    }
  };

  const exportToCSV = (data) => {
    const csvContent = [
      ['Type', 'Catégorie', 'Description', 'Montant', 'Date', 'Statut', 'Référence'],
      ...data.map(transaction => [
        transaction.type === 'declaration' ? 'Déclaration' : 'Paiement',
        transaction.category,
        transaction.description,
        transaction.amount,
        formatDate(transaction.date),
        transaction.status,
        transaction.reference
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `historique_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const exportToJSON = (data) => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `historique_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
  };

  const generateInvoicePDF = async (transaction) => {
    if (transaction.type !== 'payment' || transaction.status !== 'confirme') {
      setError('Facture disponible uniquement pour les paiements confirmés');
      return;
    }

    const token = localStorage.getItem('token');
    const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:8080';

    try {
      const response = await axios.get(
        `${baseUrl}/api/payments/${transaction.originalId}/invoice`,
        {
          headers: { Authorization: `Bearer ${token}` },
          responseType: 'blob'
        }
      );

      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Facture_${transaction.reference}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Erreur génération facture:', err);
      setError(err.response?.data?.message || 'Erreur lors de la génération de la facture');
    }
  };

  // Pagination
  const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentTransactions = filteredTransactions.slice(startIndex, endIndex);

  const goToPage = (page) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  };

  const dismissError = () => setError(null);

  if (isLoading) {
    return (
      <div className="history-loading">
        <div className="loading-spinner"></div>
        <p>Chargement de votre historique...</p>
      </div>
    );
  }

  return (
    <div className="history">
      <div className="history-container">
        {/* En-tête */}
        <motion.div 
          className="history-header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="header-content">
            <div className="header-title">
              <h1>
                <FaHistory /> Historique des transactions
              </h1>
              <p>Consultez l'historique complet de vos déclarations et paiements</p>
            </div>
            <div className="header-stats">
              <div className="stat-item">
                <span className="stat-label">Total transactions</span>
                <span className="stat-value">{filteredTransactions.length}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Solde actuel</span>
                <span className="stat-value">{formatCurrency(userData.balance)}</span>
              </div>
            </div>
          </div>
        </motion.div>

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

        {/* Onglets de navigation */}
        <motion.div 
          className="history-tabs"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <button 
            className={`tab-btn ${selectedTab === 'all' ? 'active' : ''}`}
            onClick={() => setSelectedTab('all')}
          >
            <FaHistory /> Toutes ({allTransactions.length})
          </button>
          <button 
            className={`tab-btn ${selectedTab === 'declarations' ? 'active' : ''}`}
            onClick={() => setSelectedTab('declarations')}
          >
            <FaFileAlt /> Déclarations ({declarations.length})
          </button>
          <button 
            className={`tab-btn ${selectedTab === 'payments' ? 'active' : ''}`}
            onClick={() => setSelectedTab('payments')}
          >
            <FaMoneyBillWave /> Paiements ({payments.length})
          </button>
        </motion.div>

        {/* Barre de filtres et recherche */}
        <motion.div 
          className="history-controls"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="controls-row">
            <div className="search-container">
              <FaSearch className="search-icon" />
              <input
                type="text"
                placeholder="Rechercher par description, référence..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>
            
            <button 
              className="filter-toggle-btn"
              onClick={() => setShowFilters(!showFilters)}
            >
              <FaFilter /> Filtres {showFilters && '(Masquer)'}
            </button>
            
            <div className="export-controls">
              <button 
                className="export-btn"
                onClick={() => exportData('csv')}
                title="Exporter en CSV"
              >
                <FaDownload /> CSV
              </button>
              <button 
                className="export-btn"
                onClick={() => exportData('json')}
                title="Exporter en JSON"
              >
                <FaDownload /> JSON
              </button>
            </div>
          </div>

          <AnimatePresence>
            {showFilters && (
              <motion.div 
                className="filters-panel"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="filters-grid">
                  <div className="filter-group">
                    <label>Statut</label>
                    <select 
                      value={selectedStatus} 
                      onChange={(e) => setSelectedStatus(e.target.value)}
                    >
                      <option value="all">Tous les statuts</option>
                      <option value="en_attente">En attente</option>
                      <option value="validee">Validée</option>
                      <option value="confirme">Confirmé</option>
                      <option value="payee">Payée</option>
                      <option value="rejetee">Rejetée</option>
                      <option value="brouillon">Brouillon</option>
                    </select>
                  </div>

                  <div className="filter-group">
                    <label>Type d'impôt</label>
                    <select 
                      value={selectedType} 
                      onChange={(e) => setSelectedType(e.target.value)}
                    >
                      <option value="all">Tous les types</option>
                      <option value="TVA">TVA</option>
                      <option value="IRSA">IRSA</option>
                      <option value="IS">IS</option>
                      <option value="IR">IR</option>
                    </select>
                  </div>

                  <div className="filter-group">
                    <label>Date de début</label>
                    <input
                      type="date"
                      value={dateRange.start}
                      onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                    />
                  </div>

                  <div className="filter-group">
                    <label>Date de fin</label>
                    <input
                      type="date"
                      value={dateRange.end}
                      onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                    />
                  </div>

                  <div className="filter-group">
                    <label>Trier par</label>
                    <select 
                      value={sortBy} 
                      onChange={(e) => setSortBy(e.target.value)}
                    >
                      <option value="date">Date</option>
                      <option value="amount">Montant</option>
                      <option value="type">Type</option>
                      <option value="status">Statut</option>
                    </select>
                  </div>

                  <div className="filter-group">
                    <label>Ordre</label>
                    <button 
                      className="sort-btn"
                      onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                    >
                      {sortOrder === 'asc' ? <FaSortAmountUp /> : <FaSortAmountDown />}
                      {sortOrder === 'asc' ? 'Croissant' : 'Décroissant'}
                    </button>
                  </div>
                </div>

                <div className="filters-actions">
                  <button className="clear-filters-btn" onClick={clearFilters}>
                    Effacer les filtres
                  </button>
                  <span className="results-count">
                    {filteredTransactions.length} résultat(s) trouvé(s)
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Liste des transactions */}
        <motion.div 
          className="history-content"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          {currentTransactions.length === 0 ? (
            <div className="empty-state">
              <FaHistory className="empty-icon" />
              <h3>Aucune transaction trouvée</h3>
              <p>
                {allTransactions.length === 0 
                  ? "Vous n'avez encore aucune transaction."
                  : "Aucune transaction ne correspond à vos critères de recherche."
                }
              </p>
              {allTransactions.length > 0 && (
                <button className="btn-primary" onClick={clearFilters}>
                  Afficher toutes les transactions
                </button>
              )}
            </div>
          ) : (
            <div className="transactions-list">
              {currentTransactions.map((transaction, index) => {
                const TypeIcon = getTypeIcon(transaction.type);
                
                return (
                  <motion.div
                    key={transaction.id}
                    className={`transaction-item ${transaction.type}`}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                  >
                    <div className="transaction-icon">
                      <TypeIcon />
                    </div>
                    
                    <div className="transaction-content">
                      <div className="transaction-header">
                        <div className="transaction-info">
                          <h4 className="transaction-description">
                            {transaction.description}
                          </h4>
                          <span className="transaction-reference">
                            {transaction.reference}
                          </span>
                        </div>
                        <div className="transaction-amount">
                          {formatCurrency(transaction.amount)}
                        </div>
                      </div>
                      
                      <div className="transaction-meta">
                        <div className="meta-left">
                          <span className="transaction-date">
                            <FaCalendarAlt /> {formatDate(transaction.date)}
                          </span>
                          <span className="transaction-category">
                            {transaction.category}
                          </span>
                        </div>
                        <div className="meta-right">
                          {getStatusBadge(transaction.status, transaction.type)}
                        </div>
                      </div>
                    </div>
                    
                    <div className="transaction-actions">
                      <button 
                        className="action-btn view-btn"
                        onClick={() => setSelectedTransaction(transaction)}
                        title="Voir les détails"
                      >
                        <FaEye />
                      </button>
                      
                      {transaction.type === 'payment' && transaction.status === 'confirme' && (
                        <button 
                          className="action-btn download-btn"
                          onClick={() => generateInvoicePDF(transaction)}
                          title="Télécharger la facture"
                        >
                          <FaFileDownload />
                        </button>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>

        {/* Pagination */}
        {totalPages > 1 && (
          <motion.div 
            className="pagination"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <div className="pagination-info">
              <span>
                Affichage {startIndex + 1}-{Math.min(endIndex, filteredTransactions.length)} sur {filteredTransactions.length} transactions
              </span>
              <div className="items-per-page">
                <label>Éléments par page :</label>
                <select 
                  value={itemsPerPage} 
                  onChange={(e) => setItemsPerPage(Number(e.target.value))}
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                </select>
              </div>
            </div>
            
            <div className="pagination-controls">
              <button 
                className="pagination-btn"
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
              >
                <FaChevronLeft />
              </button>
              
              {[...Array(totalPages)].map((_, index) => {
                const page = index + 1;
                const showPage = page === 1 || page === totalPages || 
                                (page >= currentPage - 2 && page <= currentPage + 2);
                
                if (!showPage) {
                  if (page === currentPage - 3 || page === currentPage + 3) {
                    return <span key={page} className="pagination-ellipsis">...</span>;
                  }
                  return null;
                }
                
                return (
                  <button
                    key={page}
                    className={`pagination-btn ${page === currentPage ? 'active' : ''}`}
                    onClick={() => goToPage(page)}
                  >
                    {page}
                  </button>
                );
              })}
              
              <button 
                className="pagination-btn"
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                <FaChevronRight />
              </button>
            </div>
          </motion.div>
        )}

        {/* Modal de détails de transaction */}
        <AnimatePresence>
          {selectedTransaction && (
            <motion.div
              className="modal-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              onClick={(e) => {
                if (e.target === e.currentTarget) {
                  setSelectedTransaction(null);
                }
              }}
            >
              <motion.div
                className="modal-content transaction-modal"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ duration: 0.3 }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="modal-header">
                  <div className="modal-title">
                    <div className="transaction-type-icon">
                      {selectedTransaction.type === 'declaration' ? <FaFileAlt /> : <FaMoneyBillWave />}
                    </div>
                    <div>
                      <h3>{selectedTransaction.description}</h3>
                      <span className="modal-reference">{selectedTransaction.reference}</span>
                    </div>
                  </div>
                  <button 
                    className="close-btn" 
                    onClick={() => setSelectedTransaction(null)}
                    title="Fermer"
                  >
                    <FaTimes />
                  </button>
                </div>

                <div className="modal-body">
                  <div className="transaction-details-grid">
                    <div className="detail-section">
                      <h4>Informations générales</h4>
                      <div className="detail-row">
                        <span className="detail-label">Type</span>
                        <span className="detail-value">
                          {selectedTransaction.type === 'declaration' ? 'Déclaration' : 'Paiement'}
                        </span>
                      </div>
                      <div className="detail-row">
                        <span className="detail-label">Catégorie</span>
                        <span className="detail-value">{selectedTransaction.category}</span>
                      </div>
                      <div className="detail-row">
                        <span className="detail-label">Montant</span>
                        <span className="detail-value amount">
                          {formatCurrency(selectedTransaction.amount)}
                        </span>
                      </div>
                      <div className="detail-row">
                        <span className="detail-label">Statut</span>
                        <span className="detail-value">
                          {getStatusBadge(selectedTransaction.status, selectedTransaction.type)}
                        </span>
                      </div>
                      <div className="detail-row">
                        <span className="detail-label">Date</span>
                        <span className="detail-value">
                          {formatDateTime(selectedTransaction.date)}
                        </span>
                      </div>
                    </div>

                    {selectedTransaction.details && (
                      <div className="detail-section">
                        <h4>Détails spécifiques</h4>
                        
                        {selectedTransaction.type === 'declaration' && (
                          <>
                            {selectedTransaction.details.periode && (
                              <div className="detail-row">
                                <span className="detail-label">Période</span>
                                <span className="detail-value">{selectedTransaction.details.periode}</span>
                              </div>
                            )}
                            {selectedTransaction.details.contribuable && (
                              <div className="detail-row">
                                <span className="detail-label">Contribuable</span>
                                <span className="detail-value">{selectedTransaction.details.contribuable}</span>
                              </div>
                            )}
                            {selectedTransaction.details.agent && (
                              <div className="detail-row">
                                <span className="detail-label">Agent</span>
                                <span className="detail-value">{selectedTransaction.details.agent}</span>
                              </div>
                            )}
                            {selectedTransaction.details.deadlineDate && (
                              <div className="detail-row">
                                <span className="detail-label">Échéance</span>
                                <span className="detail-value">
                                  {formatDate(selectedTransaction.details.deadlineDate)}
                                </span>
                              </div>
                            )}
                          </>
                        )}

                        {selectedTransaction.type === 'payment' && (
                          <>
                            {selectedTransaction.details.paymentMethod && (
                              <div className="detail-row">
                                <span className="detail-label">Mode de paiement</span>
                                <span className="detail-value">{selectedTransaction.details.paymentMethod}</span>
                              </div>
                            )}
                            {selectedTransaction.details.creationDate && (
                              <div className="detail-row">
                                <span className="detail-label">Date de création</span>
                                <span className="detail-value">
                                  {formatDateTime(selectedTransaction.details.creationDate)}
                                </span>
                              </div>
                            )}
                            {selectedTransaction.details.processingDate && (
                              <div className="detail-row">
                                <span className="detail-label">Date de traitement</span>
                                <span className="detail-value">
                                  {formatDateTime(selectedTransaction.details.processingDate)}
                                </span>
                              </div>
                            )}
                            {selectedTransaction.details.declarationId && (
                              <div className="detail-row">
                                <span className="detail-label">Déclaration liée</span>
                                <span className="detail-value">
                                  DECL-{selectedTransaction.details.declarationId}
                                </span>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="modal-footer">
                  {selectedTransaction.type === 'payment' && selectedTransaction.status === 'confirme' && (
                    <button 
                      className="btn-primary"
                      onClick={() => generateInvoicePDF(selectedTransaction)}
                    >
                      <FaFileDownload /> Télécharger la facture
                    </button>
                  )}
                  <button 
                    className="btn-secondary"
                    onClick={() => setSelectedTransaction(null)}
                  >
                    Fermer
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default History;