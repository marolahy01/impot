import React, { useState, useEffect, useMemo, useCallback } from 'react';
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
  FaFileDownload,
  FaSpinner
} from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import './History.css';

function History() {
  // États des données
  const [allTransactions, setAllTransactions] = useState([]);
  const [declarations, setDeclarations] = useState([]);
  const [payments, setPayments] = useState([]);
  const [userData, setUserData] = useState({ id: null, balance: 0 });

  // États de l'interface
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedTab, setSelectedTab] = useState('all');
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
  const [isExporting, setIsExporting] = useState(false);

  // Configuration de base
  const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:8080';

  // Méthode de paiement selon le type d'impôt
  const getPaymentMethod = useCallback((typeImpot) => {
    const methods = {
      'TVA': 'Mobile Money',
      'IRSA': 'Virement bancaire',
      'IS': 'Espèces',
      'IR': 'Virement'
    };
    return methods[typeImpot] || 'Système intégré';
  }, []);

  // Récupération des données utilisateur
  const fetchUserData = useCallback(async () => {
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
  }, [baseUrl]);

  // Récupération des déclarations
  const fetchDeclarations = useCallback(async () => {
    const token = localStorage.getItem('token');

    try {
      const response = await axios.get(`${baseUrl}/api/declarations/user`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        const declarationsData = response.data.data || [];
        setDeclarations(declarationsData);
        
        return declarationsData.map(decl => ({
          id: `decl_${decl.id}`,
          originalId: decl.id,
          type: 'declaration',
          category: decl.typeImpot,
          description: `Déclaration ${decl.typeImpot} - ${decl.periode}`,
          amount: decl.montant,
          date: decl.dateSoumission || decl.createdAt,
          status: decl.status,
          reference: `DECL-${String(decl.id).padStart(6, '0')}`,
          details: {
            periode: decl.periode,
            contribuable: decl.contribuable,
            agent: decl.agent,
            deadlineDate: decl.deadlineDate,
            observations: decl.observations
          }
        }));
      }
      return [];
    } catch (err) {
      console.error('Erreur récupération déclarations:', err);
      return [];
    }
  }, [baseUrl]);

  // Récupération des paiements
  const fetchPayments = useCallback(async () => {
    const token = localStorage.getItem('token');

    try {
      const userId = userData.id;
      if (!userId) return [];

      const response = await axios.get(`${baseUrl}/api/payments/user/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        const paymentsData = response.data.data || [];
        setPayments(paymentsData);
        
        return paymentsData.map(payment => ({
          id: `payment_${payment.id}`,
          originalId: payment.id,
          type: 'payment',
          category: payment.typeImpot,
          description: `Paiement ${payment.typeImpot}`,
          amount: payment.paymentAmount,
          date: payment.dateValidation || payment.dateCreation,
          status: payment.status,
          reference: payment.reference || `PAY-${String(payment.id).padStart(6, '0')}`,
          details: {
            declarationId: payment.declaration?.id,
            paymentMethod: getPaymentMethod(payment.typeImpot),
            processingDate: payment.dateValidation,
            creationDate: payment.dateCreation,
            transactionId: payment.transactionId
          }
        }));
      }
      return [];
    } catch (err) {
      console.error('Erreur récupération paiements:', err);
      return [];
    }
  }, [baseUrl, userData.id, getPaymentMethod]);

  // Combinaison des transactions
  const combineTransactions = useCallback(async () => {
    try {
      const [declarationTransactions, paymentTransactions] = await Promise.all([
        fetchDeclarations(),
        fetchPayments()
      ]);
      
      const combined = [...declarationTransactions, ...paymentTransactions];
      setAllTransactions(combined);
    } catch (err) {
      console.error('Erreur combinaison transactions:', err);
      setError('Erreur lors de la récupération des transactions');
    }
  }, [fetchDeclarations, fetchPayments]);

  // Application des filtres - DÉCLARATION AVANT LE USEMEMO
  const applyFilters = useCallback(() => {
    let filtered = [...allTransactions];

    // Filtre par onglet
    if (selectedTab === 'declarations') {
      filtered = filtered.filter(t => t.type === 'declaration');
    } else if (selectedTab === 'payments') {
      filtered = filtered.filter(t => t.type === 'payment');
    }

    // Filtre par recherche
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase().trim();
      filtered = filtered.filter(transaction =>
        transaction.description.toLowerCase().includes(term) ||
        transaction.category.toLowerCase().includes(term) ||
        transaction.reference.toLowerCase().includes(term) ||
        (transaction.details?.contribuable && 
         transaction.details.contribuable.toLowerCase().includes(term))
      );
    }

    // Filtre par statut
    if (selectedStatus !== 'all') {
      filtered = filtered.filter(t => t.status === selectedStatus);
    }

    // Filtre par type d'impôt
    if (selectedType !== 'all') {
      filtered = filtered.filter(t => t.category === selectedType);
    }

    // Filtre par plage de dates
    if (dateRange.start) {
      const startDate = new Date(dateRange.start);
      startDate.setHours(0, 0, 0, 0);
      filtered = filtered.filter(t => new Date(t.date) >= startDate);
    }
    if (dateRange.end) {
      const endDate = new Date(dateRange.end);
      endDate.setHours(23, 59, 59, 999);
      filtered = filtered.filter(t => new Date(t.date) <= endDate);
    }

    // Tri des résultats
    filtered.sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'date':
          comparison = new Date(a.date) - new Date(b.date);
          break;
        case 'amount':
          comparison = (a.amount || 0) - (b.amount || 0);
          break;
        case 'type':
          comparison = a.type.localeCompare(b.type);
          break;
        case 'status':
          comparison = a.status.localeCompare(b.status);
          break;
        case 'category':
          comparison = a.category.localeCompare(b.category);
          break;
        default:
          comparison = new Date(a.date) - new Date(b.date);
      }
      
      return sortOrder === 'desc' ? -comparison : comparison;
    });

    return filtered;
  }, [allTransactions, selectedTab, searchTerm, selectedStatus, selectedType, dateRange, sortBy, sortOrder]);

  // Application des filtres quand les données changent - MAINTENANT APRÈS LA DÉCLARATION
  const filteredTransactions = useMemo(() => {
    return applyFilters();
  }, [applyFilters]);

  // Initialisation complète
  const initializeHistory = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      await fetchUserData();
    } catch (err) {
      console.error('Erreur lors du chargement de l\'historique:', err);
      setError('Impossible de charger vos données. Veuillez réessayer.');
    } finally {
      setIsLoading(false);
    }
  }, [fetchUserData]);

  // Récupération des données au chargement
  useEffect(() => {
    initializeHistory();
  }, [initializeHistory]);

  // Combinaison des transactions après récupération des données utilisateur
  useEffect(() => {
    if (userData.id) {
      combineTransactions();
    }
  }, [userData.id, combineTransactions]);

  // Réinitialisation de la page lors du changement de filtres
  useEffect(() => {
    setCurrentPage(1);
  }, [filteredTransactions.length]);

  // Formatage de la monnaie
  const formatCurrency = useCallback((amount) => {
    if (amount === null || amount === undefined || isNaN(amount)) {
      return '0,00 Ar';
    }
    return new Intl.NumberFormat('fr-FR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount) + ' Ar';
  }, []);

  // Formatage de la date
  const formatDate = useCallback((dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: '2-digit'
    });
  }, []);

  // Formatage date et heure
  const formatDateTime = useCallback((dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  }, []);

  // Badge de statut
  const getStatusBadge = useCallback((status) => {
    const statusConfig = {
      'en_attente': { 
        icon: FaClock, 
        color: '#f59e0b', 
        text: 'En attente', 
        bg: 'rgba(245, 158, 11, 0.15)' 
      },
      'validee': { 
        icon: FaCheckCircle, 
        color: '#10b981', 
        text: 'Validée', 
        bg: 'rgba(16, 185, 129, 0.15)' 
      },
      'payee': { 
        icon: FaCheckCircle, 
        color: '#059669', 
        text: 'Payée', 
        bg: 'rgba(5, 150, 105, 0.15)' 
      },
      'confirme': { 
        icon: FaCheckCircle, 
        color: '#10b981', 
        text: 'Confirmé', 
        bg: 'rgba(16, 185, 129, 0.15)' 
      },
      'rejetee': { 
        icon: FaExclamationTriangle, 
        color: '#ef4444', 
        text: 'Rejetée', 
        bg: 'rgba(239, 68, 68, 0.15)' 
      },
      'echec': { 
        icon: FaExclamationTriangle, 
        color: '#ef4444', 
        text: 'Échec', 
        bg: 'rgba(239, 68, 68, 0.15)' 
      },
      'brouillon': { 
        icon: FaFileAlt, 
        color: '#64748b', 
        text: 'Brouillon', 
        bg: 'rgba(100, 116, 139, 0.15)' 
      }
    };

    const config = statusConfig[status] || statusConfig['en_attente'];
    const StatusIcon = config.icon;

    return (
      <span 
        className="status-badge" 
        style={{ 
          color: config.color,
          backgroundColor: config.bg,
          borderColor: config.color
        }}
      >
        <StatusIcon /> {config.text}
      </span>
    );
  }, []);

  // Icône selon le type
  const getTypeIcon = useCallback((type) => {
    return type === 'declaration' ? FaFileAlt : FaMoneyBillWave;
  }, []);

  // Réinitialisation des filtres
  const clearFilters = useCallback(() => {
    setSearchTerm('');
    setSelectedStatus('all');
    setSelectedType('all');
    setDateRange({ start: '', end: '' });
    setSortBy('date');
    setSortOrder('desc');
    setCurrentPage(1);
  }, []);

  // Export CSV
  const exportToCSV = useCallback((data) => {
    const headers = ['Type', 'Catégorie', 'Description', 'Montant', 'Date', 'Statut', 'Référence'];
    const rows = data.map(t => [
      t.type === 'declaration' ? 'Déclaration' : 'Paiement',
      t.category,
      t.description,
      t.amount || 0,
      formatDate(t.date),
      t.status,
      t.reference
    ]);

    const csvContent = [
      headers.join(';'),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(';'))
    ].join('\n');

    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const filename = `historique_${new Date().toISOString().split('T')[0]}.csv`;
    
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
  }, [formatDate]);

  // Export JSON
  const exportToJSON = useCallback((data) => {
    const exportData = data.map(t => ({
      type: t.type === 'declaration' ? 'Déclaration' : 'Paiement',
      categorie: t.category,
      description: t.description,
      montant: t.amount,
      date: t.date,
      statut: t.status,
      reference: t.reference,
      details: t.details
    }));

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { 
      type: 'application/json' 
    });
    const link = document.createElement('a');
    const filename = `historique_${new Date().toISOString().split('T')[0]}.json`;
    
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
  }, []);

  // Export des données
  const exportData = useCallback(async (format) => {
    setIsExporting(true);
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
    } finally {
      setTimeout(() => setIsExporting(false), 1000);
    }
  }, [filteredTransactions, exportToCSV, exportToJSON]);

  // Génération de facture PDF
  const generateInvoicePDF = useCallback(async (transaction) => {
    if (transaction.type !== 'payment' || transaction.status !== 'confirme') {
      setError('Facture disponible uniquement pour les paiements confirmés');
      setTimeout(() => setError(null), 3000);
      return;
    }

    const token = localStorage.getItem('token');

    try {
      const response = await axios.get(
        `${baseUrl}/api/payments/${transaction.originalId}/invoice`,
        {
          headers: { Authorization: `Bearer ${token}` },
          responseType: 'blob'
        }
      );

      const url = window.URL.createObjectURL(
        new Blob([response.data], { type: 'application/pdf' })
      );
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Facture_${transaction.reference}.pdf`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Erreur génération facture:', err);
      setError(err.response?.data?.message || 'Erreur lors de la génération de la facture');
      setTimeout(() => setError(null), 5000);
    }
  }, [baseUrl]);

  // Pagination
  const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentTransactions = filteredTransactions.slice(startIndex, endIndex);

  const goToPage = useCallback((page) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  }, [totalPages]);

  // Gestion des pages de pagination à afficher
  const getPaginationRange = useCallback(() => {
    const range = [];
    const maxButtons = 7;
    
    if (totalPages <= maxButtons) {
      for (let i = 1; i <= totalPages; i++) {
        range.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 5; i++) range.push(i);
        range.push('ellipsis');
        range.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        range.push(1);
        range.push('ellipsis');
        for (let i = totalPages - 4; i <= totalPages; i++) range.push(i);
      } else {
        range.push(1);
        range.push('ellipsis');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) range.push(i);
        range.push('ellipsis');
        range.push(totalPages);
      }
    }
    
    return range;
  }, [currentPage, totalPages]);

  // Changement du nombre d'éléments par page
  const handleItemsPerPageChange = useCallback((newValue) => {
    setItemsPerPage(Number(newValue));
    setCurrentPage(1);
  }, []);

  // Fermeture de l'erreur
  const dismissError = useCallback(() => setError(null), []);

  // Chargement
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
              <p>Consultez l'historique complet de vos déclarations et paiements fiscaux</p>
            </div>
            <div className="header-stats">
              <div className="stat-item">
                <span className="stat-label">Transactions</span>
                <span className="stat-value">{allTransactions.length}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Solde actuel</span>
                <span className="stat-value">{formatCurrency(userData.balance)}</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Message d'erreur */}
        <AnimatePresence>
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
        </AnimatePresence>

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
                placeholder="Rechercher par description, référence, contribuable..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>
            
            <button 
              className="filter-toggle-btn"
              onClick={() => setShowFilters(!showFilters)}
            >
              <FaFilter /> {showFilters ? 'Masquer filtres' : 'Afficher filtres'}
            </button>
            
            <div className="export-controls">
              <button 
                className="export-btn"
                onClick={() => exportData('csv')}
                disabled={isExporting}
                title="Exporter en CSV"
              >
                {isExporting ? <FaSpinner className="fa-spin" /> : <FaDownload />} CSV
              </button>
              <button 
                className="export-btn"
                onClick={() => exportData('json')}
                disabled={isExporting}
                title="Exporter en JSON"
              >
                {isExporting ? <FaSpinner className="fa-spin" /> : <FaDownload />} JSON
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
                      <option value="echec">Échec</option>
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
                      <option value="category">Catégorie</option>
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
                    <FaTimes /> Effacer les filtres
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
                  ? "Vous n'avez encore aucune transaction enregistrée."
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
                          {getStatusBadge(transaction.status)}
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
                  onChange={(e) => handleItemsPerPageChange(e.target.value)}
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
              </div>
            </div>
            
            <div className="pagination-controls">
              <button 
                className="pagination-btn"
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
                title="Page précédente"
              >
                <FaChevronLeft />
              </button>
              
              {getPaginationRange().map((page, index) => {
                if (page === 'ellipsis') {
                  return <span key={`ellipsis-${index}`} className="pagination-ellipsis">...</span>;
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
                title="Page suivante"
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
                          {getStatusBadge(selectedTransaction.status)}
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
                            {selectedTransaction.details.observations && (
                              <div className="detail-row">
                                <span className="detail-label">Observations</span>
                                <span className="detail-value">{selectedTransaction.details.observations}</span>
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
                            {selectedTransaction.details.transactionId && (
                              <div className="detail-row">
                                <span className="detail-label">ID Transaction</span>
                                <span className="detail-value">{selectedTransaction.details.transactionId}</span>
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
                                  DECL-{String(selectedTransaction.details.declarationId).padStart(6, '0')}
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