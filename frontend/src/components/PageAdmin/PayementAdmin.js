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
  FaHistory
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
import './PayementAdmin.css';

const PayementAdmin = () => {
  const [activeTab, setActiveTab] = useState('confirmed');
  const [paiements, setPaiements] = useState([]);
  const [filteredPaiements, setFilteredPaiements] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMethod, setFilterMethod] = useState('all');
  const [filterPeriod, setFilterPeriod] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  // Balance Management States
  const [selectedUser, setSelectedUser] = useState(null);
  const [balanceAmount, setBalanceAmount] = useState('');
  const [balanceType, setBalanceType] = useState('credit');
  const [balanceReason, setBalanceReason] = useState('');
  const [users, setUsers] = useState([]);
  const [balanceHistory, setBalanceHistory] = useState([]);
  const [showBalanceModal, setShowBalanceModal] = useState(false);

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

  const [paymentMethodStats, setPaymentMethodStats] = useState([]);
  const [monthlyTrends, setMonthlyTrends] = useState([]);

  // Mobile Money Constants
  const MOBILE_MONEY_NUMBERS = {
    'Airtel Money': '0330214962',
    'MVola': '0340214962',
    'Orange Money': '0320214962'
  };

  const loadPaiements = useCallback(() => {
    const mockPaiements = [
      {
        id: 'PAY-2024-001',
        contribuable: 'RAKOTO Jean',
        nif: 'NIF001234567',
        montant: 2500000,
        typeImpot: 'TVA',
        methodePaiement: 'Orange Money',
        reference: 'OM240815001',
        dateCreation: '2024-08-15 14:30',
        dateValidation: '2024-08-15 14:32',
        status: 'confirme',
        declarationId: 'DEC-2024-001',
        userId: 1
      },
      {
        id: 'PAY-2024-002',
        contribuable: 'SARL FIHAVANANA',
        nif: 'NIF987654321',
        montant: 15000000,
        typeImpot: 'IS',
        methodePaiement: 'Virement bancaire',
        reference: 'VIR240812001',
        dateCreation: '2024-08-12 09:15',
        dateValidation: null,
        status: 'en_attente',
        declarationId: 'DEC-2024-002',
        userId: 2
      },
      {
        id: 'PAY-2024-003',
        contribuable: 'RABE Marie',
        nif: 'NIF456789012',
        montant: 800000,
        typeImpot: 'IRSA',
        methodePaiement: 'MVola',
        reference: 'MV240818001',
        dateCreation: '2024-08-18 16:45',
        dateValidation: '2024-08-18 16:47',
        status: 'confirme',
        declarationId: 'DEC-2024-003',
        userId: 3
      },
      {
        id: 'PAY-2024-004',
        contribuable: 'ETS MALAGASY',
        nif: 'NIF123456789',
        montant: 5200000,
        typeImpot: 'TVA',
        methodePaiement: 'Airtel Money',
        reference: 'AM240810001',
        dateCreation: '2024-08-10 11:20',
        dateValidation: null,
        status: 'echec',
        raisonEchec: 'Solde insuffisant',
        declarationId: 'DEC-2024-004',
        userId: 4
      },
      {
        id: 'PAY-2024-005',
        contribuable: 'ANDRIANA Paul',
        nif: 'NIF789012345',
        montant: 1200000,
        typeImpot: 'IR',
        methodePaiement: 'PayPal',
        reference: 'PP240814001',
        dateCreation: '2024-08-14 10:30',
        dateValidation: '2024-08-14 10:35',
        status: 'confirme',
        declarationId: 'DEC-2024-005',
        userId: 5
      }
    ];

    const mockUsers = [
      { id: 1, name: 'RAKOTO Jean', nif: 'NIF001234567', balance: 5000000, email: 'rakoto@email.com' },
      { id: 2, name: 'SARL FIHAVANANA', nif: 'NIF987654321', balance: 25000000, email: 'fihavanana@email.com' },
      { id: 3, name: 'RABE Marie', nif: 'NIF456789012', balance: 3200000, email: 'rabe@email.com' },
      { id: 4, name: 'ETS MALAGASY', nif: 'NIF123456789', balance: 800000, email: 'malagasy@email.com' },
      { id: 5, name: 'ANDRIANA Paul', nif: 'NIF789012345', balance: 7500000, email: 'andriana@email.com' }
    ];

    const mockBalanceHistory = [
      { id: 1, userId: 1, userName: 'RAKOTO Jean', type: 'credit', amount: 2000000, reason: 'CrÃ©dit initial', date: '2024-08-01 10:00', adminUser: 'Admin' },
      { id: 2, userId: 2, userName: 'SARL FIHAVANANA', type: 'credit', amount: 10000000, reason: 'Recharge compte', date: '2024-08-02 14:30', adminUser: 'Admin' },
      { id: 3, userId: 1, userName: 'RAKOTO Jean', type: 'debit', amount: 500000, reason: 'Correction solde', date: '2024-08-10 16:15', adminUser: 'Admin' }
    ];

    setPaiements(mockPaiements);
    setUsers(mockUsers);
    setBalanceHistory(mockBalanceHistory);
    calculateStats(mockPaiements, mockUsers);
    generatePaymentMethodStats(mockPaiements);
    generateMonthlyTrends(mockPaiements);
  }, []);

  const calculateStats = (paymentsData, usersData) => {
    const stats = {
      confirmed: paymentsData.filter(p => p.status === 'confirme').length,
      pending: paymentsData.filter(p => p.status === 'en_attente').length,
      failed: paymentsData.filter(p => p.status === 'echec').length,
      totalAmount: paymentsData.reduce((sum, p) => sum + p.montant, 0),
      confirmedAmount: paymentsData.filter(p => p.status === 'confirme').reduce((sum, p) => sum + p.montant, 0),
      pendingAmount: paymentsData.filter(p => p.status === 'en_attente').reduce((sum, p) => sum + p.montant, 0),
      totalBalance: usersData.reduce((sum, u) => sum + u.balance, 0),
      activeUsers: usersData.length
    };
    setStats(stats);
  };

  const generatePaymentMethodStats = (data) => {
    const confirmedPayments = data.filter(p => p.status === 'confirme');
    const methodCounts = {};
    const methodAmounts = {};

    confirmedPayments.forEach(p => {
      const method = p.methodePaiement;
      methodCounts[method] = (methodCounts[method] || 0) + 1;
      methodAmounts[method] = (methodAmounts[method] || 0) + p.montant;
    });

    const total = Object.values(methodCounts).reduce((sum, count) => sum + count, 0);
    const totalAmount = Object.values(methodAmounts).reduce((sum, amount) => sum + amount, 0);

    const methodStats = Object.keys(methodCounts).map(method => {
      const percentage = total > 0 ? ((methodCounts[method] / total) * 100).toFixed(1) : 0;
      const amountPercentage = totalAmount > 0 ? ((methodAmounts[method] / totalAmount) * 100).toFixed(1) : 0;
      
      return {
        name: method,
        count: methodCounts[method],
        amount: methodAmounts[method],
        percentage: parseFloat(percentage),
        amountPercentage: parseFloat(amountPercentage),
        color: getMethodColor(method)
      };
    });

    setPaymentMethodStats(methodStats);
  };

  const generateMonthlyTrends = (data) => {
    const confirmedPayments = data.filter(p => p.status === 'confirme');
    const monthlyData = {};

    confirmedPayments.forEach(p => {
      const month = p.dateValidation ? p.dateValidation.substring(0, 7) : p.dateCreation.substring(0, 7);
      monthlyData[month] = (monthlyData[month] || 0) + p.montant;
    });

    const trends = Object.keys(monthlyData).sort().map(month => ({
      month: month,
      amount: monthlyData[month] / 1000000
    }));

    setMonthlyTrends(trends);
  };

  const getMethodColor = (method) => {
    const colors = {
      'Orange Money': '#ff6b35',
      'MVola': '#e74c3c',
      'Airtel Money': '#f39c12',
      'Virement bancaire': '#3498db',
      'PayPal': '#0070ba',
      'Carte bancaire': '#2ecc71'
    };
    return colors[method] || '#95a5a6';
  };

  const applyFilters = useCallback(() => {
    let filtered = paiements.filter(paiement => {
      const matchesSearch = paiement.contribuable.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           paiement.nif.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           paiement.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           paiement.reference.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesMethod = filterMethod === 'all' || paiement.methodePaiement === filterMethod;
      const matchesPeriod = filterPeriod === 'all' || 
                           (paiement.dateValidation || paiement.dateCreation).includes(filterPeriod);

      if (activeTab === 'confirmed') {
        return paiement.status === 'confirme' && matchesSearch && matchesMethod && matchesPeriod;
      } else if (activeTab === 'pending') {
        return paiement.status === 'en_attente' && matchesSearch && matchesMethod && matchesPeriod;
      } else if (activeTab === 'failed') {
        return paiement.status === 'echec' && matchesSearch && matchesMethod && matchesPeriod;
      }

      return matchesSearch && matchesMethod && matchesPeriod;
    });

    setFilteredPaiements(filtered);
    setCurrentPage(1);
  }, [searchTerm, filterMethod, filterPeriod, paiements, activeTab]);

  const handleBalanceUpdate = () => {
    if (!selectedUser || !balanceAmount || !balanceReason) return;

    const amount = parseFloat(balanceAmount);
    const newBalance = balanceType === 'credit' 
      ? selectedUser.balance + amount 
      : selectedUser.balance - amount;

    // Update user balance
    const updatedUsers = users.map(user => 
      user.id === selectedUser.id 
        ? { ...user, balance: Math.max(0, newBalance) }
        : user
    );
    setUsers(updatedUsers);

    // Add to balance history
    const newHistoryEntry = {
      id: balanceHistory.length + 1,
      userId: selectedUser.id,
      userName: selectedUser.name,
      type: balanceType,
      amount: amount,
      reason: balanceReason,
      date: new Date().toLocaleString('fr-FR'),
      adminUser: 'Admin'
    };
    setBalanceHistory([newHistoryEntry, ...balanceHistory]);

    // Update stats
    calculateStats(paiements, updatedUsers);

    // Reset form
    setSelectedUser(null);
    setBalanceAmount('');
    setBalanceReason('');
    setShowBalanceModal(false);

    alert(`Solde ${balanceType === 'credit' ? 'crÃ©ditÃ©' : 'dÃ©bitÃ©'} avec succÃ¨s!`);
  };

  useEffect(() => {
    loadPaiements();
  }, [loadPaiements]);

  useEffect(() => {
    applyFilters();
  }, [applyFilters]);

  const formatAmount = (amount) => {
    return new Intl.NumberFormat('fr-FR').format(amount) + ' Ar';
  };

  const getStatusBadge = (status, raisonEchec = null) => {
    const statusConfig = {
      confirme: { class: 'success', text: 'ConfirmÃ©', icon: FaCheckCircle },
      en_attente: { class: 'warning', text: 'En attente', icon: FaClock },
      echec: { class: 'danger', text: 'Ã‰chouÃ©', icon: FaTimes }
    };

    const config = statusConfig[status];
    const IconComponent = config.icon;

    return (
      <div className="status-container">
        <span className={`status-badge ${config.class}`}>
          <IconComponent className="status-icon" />
          {config.text}
        </span>
        {status === 'echec' && raisonEchec && (
          <div className="failure-reason">
            <FaExclamationTriangle />
            {raisonEchec}
          </div>
        )}
      </div>
    );
  };

  const getMethodIcon = (method) => {
    const icons = {
      'Orange Money': FaMobileAlt,
      'MVola': FaMobileAlt,
      'Airtel Money': FaMobileAlt,
      'Virement bancaire': FaUniversity,
      'PayPal': FaCreditCard,
      'Carte bancaire': FaCreditCard
    };
    return icons[method] || FaCreditCard;
  };

  const exportData = (format) => {
    console.log(`Exporting ${activeTab} payments in ${format} format`);
  };

  const paginatedData = filteredPaiements.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(filteredPaiements.length / itemsPerPage);

  const tabs = [
    { id: 'confirmed', label: 'Paiements confirmÃ©s', icon: FaCheckCircle, count: stats.confirmed },
    { id: 'pending', label: 'En attente', icon: FaClock, count: stats.pending },
    { id: 'failed', label: 'Paiements Ã©chouÃ©s', icon: FaTimes, count: stats.failed },
    { id: 'methods', label: 'Moyens de paiement', icon: FaChartPie },
    { id: 'balances', label: 'Gestion des soldes', icon: FaWallet }
  ];

  return (
    <div className="payement-admin">
      <div className="payement-header">
        <h1>Administration des Paiements</h1>
        <p>Gestion des paiements fiscaux et soldes clients - RÃ©publique de Madagascar</p>
      </div>

      <div className="stats-overview">
        <div className="stat-card confirmed">
          <div className="stat-icon">
            <FaCheckCircle />
          </div>
          <div className="stat-content">
            <h3>{stats.confirmed}</h3>
            <p>Paiements confirmÃ©s</p>
            <span className="stat-amount">{formatAmount(stats.confirmedAmount)}</span>
          </div>
        </div>

        <div className="stat-card pending">
          <div className="stat-icon">
            <FaClock />
          </div>
          <div className="stat-content">
            <h3>{stats.pending}</h3>
            <p>En attente</p>
            <span className="stat-amount">{formatAmount(stats.pendingAmount)}</span>
          </div>
        </div>

        <div className="stat-card failed">
          <div className="stat-icon">
            <FaTimes />
          </div>
          <div className="stat-content">
            <h3>{stats.failed}</h3>
            <p>Paiements Ã©chouÃ©s</p>
            <span className="stat-amount">-</span>
          </div>
        </div>

        <div className="stat-card balance">
          <div className="stat-icon">
            <FaWallet />
          </div>
          <div className="stat-content">
            <h3>{stats.activeUsers}</h3>
            <p>Clients actifs</p>
            <span className="stat-amount">{formatAmount(stats.totalBalance)}</span>
          </div>
        </div>
      </div>

      <div className="tabs-navigation">
        {tabs.map(tab => {
          const IconComponent = tab.icon;
          return (
            <button
              key={tab.id}
              className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <IconComponent className="tab-icon" />
              {tab.label}
              {tab.count !== undefined && (
                <span className="tab-count">{tab.count}</span>
              )}
            </button>
          );
        })}
      </div>

      <div className="tab-content">
        {(activeTab === 'confirmed' || activeTab === 'pending' || activeTab === 'failed') && (
          <div className="paiements-list-section">
            <div className="list-controls">
              <div className="search-filters">
                <div className="search-box">
                  <FaSearch className="search-icon" />
                  <input
                    type="text"
                    placeholder="Rechercher par contribuable, NIF, rÃ©fÃ©rence..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>

                <div className="filters">
                  <select
                    value={filterMethod}
                    onChange={(e) => setFilterMethod(e.target.value)}
                  >
                    <option value="all">Tous les moyens</option>
                    <option value="Orange Money">Orange Money</option>
                    <option value="MVola">MVola</option>
                    <option value="Airtel Money">Airtel Money</option>
                    <option value="Virement bancaire">Virement bancaire</option>
                    <option value="PayPal">PayPal</option>
                    <option value="Carte bancaire">Carte bancaire</option>
                  </select>

                  <select
                    value={filterPeriod}
                    onChange={(e) => setFilterPeriod(e.target.value)}
                  >
                    <option value="all">Toutes les pÃ©riodes</option>
                    <option value="2024-08">AoÃ»t 2024</option>
                    <option value="2024-07">Juillet 2024</option>
                    <option value="2024-06">Juin 2024</option>
                  </select>
                </div>

                <div className="export-buttons">
                  <button onClick={() => exportData('excel')} className="export-btn excel">
                    <FaFileExcel /> Excel
                  </button>
                  <button onClick={() => exportData('pdf')} className="export-btn pdf">
                    <FaFilePdf /> PDF
                  </button>
                </div>
              </div>
            </div>

            <div className="paiements-table">
              <table>
                <thead>
                  <tr>
                    <th>RÃ©fÃ©rence</th>
                    <th>Contribuable</th>
                    <th>NIF</th>
                    <th>Type</th>
                    <th>Montant</th>
                    <th>Moyen</th>
                    <th>RÃ©f. Transaction</th>
                    <th>Date</th>
                    <th>Statut</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedData.map(paiement => {
                    const MethodIcon = getMethodIcon(paiement.methodePaiement);
                    return (
                      <tr key={paiement.id}>
                        <td className="ref-cell">{paiement.id}</td>
                        <td className="contribuable-cell">{paiement.contribuable}</td>
                        <td>{paiement.nif}</td>
                        <td>
                          <span className={`type-badge ${paiement.typeImpot.toLowerCase()}`}>
                            {paiement.typeImpot}
                          </span>
                        </td>
                        <td className="amount-cell">{formatAmount(paiement.montant)}</td>
                        <td className="method-cell">
                          <div className="method-info">
                            <MethodIcon className="method-icon" />
                            <div className="method-details">
                              <span className="method-name">{paiement.methodePaiement}</span>
                              {MOBILE_MONEY_NUMBERS[paiement.methodePaiement] && (
                                <span className="method-number">{MOBILE_MONEY_NUMBERS[paiement.methodePaiement]}</span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="ref-transaction">{paiement.reference}</td>
                        <td className="date-cell">
                          {paiement.dateValidation || paiement.dateCreation}
                        </td>
                        <td>{getStatusBadge(paiement.status, paiement.raisonEchec)}</td>
                        <td>
                          <div className="action-buttons">
                            <button className="action-btn view" title="Voir dÃ©tails">
                              <FaEye />
                            </button>
                            {paiement.status === 'en_attente' && (
                              <button className="action-btn edit" title="Traiter">
                                <FaEdit />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="pagination">
                <button 
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="pagination-btn"
                >
                  PrÃ©cÃ©dent
                </button>
                
                <span className="pagination-info">
                  Page {currentPage} sur {totalPages}
                </span>
                
                <button 
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="pagination-btn"
                >
                  Suivant
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'methods' && (
          <div className="payment-methods-section">
            <div className="methods-overview">
              <div className="chart-container">
                <h3>RÃ©partition par moyen de paiement</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={paymentMethodStats}
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      dataKey="percentage"
                      label={({ name, percentage }) => `${name}: ${percentage}%`}
                    >
                      {paymentMethodStats.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="methods-stats">
                <h3>Statistiques dÃ©taillÃ©es</h3>
                <div className="methods-list">
                  {paymentMethodStats.map(method => {
                    const MethodIcon = getMethodIcon(method.name);
                    return (
                      <div key={method.name} className="method-stat-card">
                        <div className="method-header">
                          <MethodIcon 
                            className="method-icon" 
                            style={{ color: method.color }} 
                          />
                          <div className="method-info">
                            <span className="method-name">{method.name}</span>
                            {MOBILE_MONEY_NUMBERS[method.name] && (
                              <span className="method-number">{MOBILE_MONEY_NUMBERS[method.name]}</span>
                            )}
                          </div>
                        </div>
                        <div className="method-details">
                          <div className="stat-item">
                            <span className="stat-label">Transactions:</span>
                            <span className="stat-value">{method.count}</span>
                          </div>
                          <div className="stat-item">
                            <span className="stat-label">Montant total:</span>
                            <span className="stat-value">{formatAmount(method.amount)}</span>
                          </div>
                          <div className="stat-item">
                            <span className="stat-label">Part:</span>
                            <span className="stat-value">{method.percentage}%</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="trends-section">
              <h3>Ã‰volution mensuelle des recettes</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={monthlyTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value) => [`${value}M Ar`, 'Montant']} />
                  <Legend />
                  <Line type="monotone" dataKey="amount" stroke="#007bff" strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {activeTab === 'balances' && (
          <div className="balance-management-section">
            <div className="balance-header">
              <h3>Gestion des Soldes Clients</h3>
              <button 
                className="add-balance-btn"
                onClick={() => setShowBalanceModal(true)}
              >
                <FaPlus /> Ajuster un solde
              </button>
            </div>

            <div className="balance-overview">
              <div className="balance-stats">
                <div className="balance-stat-card">
                  <FaUser className="stat-icon" />
                  <div className="stat-info">
                    <h4>{stats.activeUsers}</h4>
                    <p>Clients actifs</p>
                  </div>
                </div>
                <div className="balance-stat-card">
                  <FaWallet className="stat-icon" />
                  <div className="stat-info">
                    <h4>{formatAmount(stats.totalBalance)}</h4>
                    <p>Solde total</p>
                  </div>
                </div>
              </div>

              <div className="users-balance-list">
                <h4>Soldes des clients</h4>
                <div className="balance-table">
                  <table>
                    <thead>
                      <tr>
                        <th>Client</th>
                        <th>NIF</th>
                        <th>Email</th>
                        <th>Solde actuel</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map(user => (
                        <tr key={user.id}>
                          <td className="user-cell">
                            <FaUser className="user-icon" />
                            {user.name}
                          </td>
                          <td>{user.nif}</td>
                          <td>{user.email}</td>
                          <td className={`balance-cell ${user.balance < 1000000 ? 'low' : ''}`}>
                            {formatAmount(user.balance)}
                          </td>
                          <td>
                            <button 
                              className="balance-action-btn"
                              onClick={() => {
                                setSelectedUser(user);
                                setShowBalanceModal(true);
                              }}
                            >
                              <FaEdit /> Ajuster
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="balance-history">
                <h4><FaHistory /> Historique des ajustements</h4>
                <div className="history-list">
                  {balanceHistory.map(entry => (
                    <div key={entry.id} className={`history-item ${entry.type}`}>
                      <div className="history-icon">
                        {entry.type === 'credit' ? <FaPlus /> : <FaMinus />}
                      </div>
                      <div className="history-content">
                        <div className="history-user">{entry.userName}</div>
                        <div className="history-amount">
                          {entry.type === 'credit' ? '+' : '-'}{formatAmount(entry.amount)}
                        </div>
                        <div className="history-reason">{entry.reason}</div>
                        <div className="history-meta">
                          Par {entry.adminUser} â€¢ {entry.date}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {showBalanceModal && (
              <div className="modal-overlay">
                <div className="balance-modal">
                  <div className="modal-header">
                    <h3>Ajuster le solde</h3>
                    <button 
                      className="close-btn"
                      onClick={() => {
                        setShowBalanceModal(false);
                        setSelectedUser(null);
                        setBalanceAmount('');
                        setBalanceReason('');
                      }}
                    >
                      <FaTimes />
                    </button>
                  </div>

                  <div className="modal-body">
                    <div className="form-group">
                      <label>SÃ©lectionner un client</label>
                      <select 
                        value={selectedUser?.id || ''}
                        onChange={(e) => {
                          const user = users.find(u => u.id === parseInt(e.target.value));
                          setSelectedUser(user);
                        }}
                      >
                        <option value="">-- Choisir un client --</option>
                        {users.map(user => (
                          <option key={user.id} value={user.id}>
                            {user.name} ({user.nif}) - Solde: {formatAmount(user.balance)}
                          </option>
                        ))}
                      </select>
                    </div>

                    {selectedUser && (
                      <>
                        <div className="current-balance">
                          <strong>Solde actuel: {formatAmount(selectedUser.balance)}</strong>
                        </div>

                        <div className="form-group">
                          <label>Type d'ajustement</label>
                          <div className="balance-type-selector">
                            <button
                              className={`type-btn ${balanceType === 'credit' ? 'active' : ''}`}
                              onClick={() => setBalanceType('credit')}
                            >
                              <FaPlus /> CrÃ©dit
                            </button>
                            <button
                              className={`type-btn ${balanceType === 'debit' ? 'active' : ''}`}
                              onClick={() => setBalanceType('debit')}
                            >
                              <FaMinus /> DÃ©bit
                            </button>
                          </div>
                        </div>

                        <div className="form-group">
                          <label>Montant (Ar)</label>
                          <input
                            type="number"
                            value={balanceAmount}
                            onChange={(e) => setBalanceAmount(e.target.value)}
                            placeholder="Montant Ã  ajuster"
                            min="1"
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

                        {balanceAmount && (
                          <div className="balance-preview">
                            <strong>
                              Nouveau solde: {formatAmount(
                                balanceType === 'credit' 
                                  ? selectedUser.balance + parseFloat(balanceAmount)
                                  : Math.max(0, selectedUser.balance - parseFloat(balanceAmount))
                              )}
                            </strong>
                          </div>
                        )}
                      </>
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
                      }}
                    >
                      Annuler
                    </button>
                    <button 
                      className="confirm-btn"
                      onClick={handleBalanceUpdate}
                      disabled={!selectedUser || !balanceAmount || !balanceReason}
                    >
                      Confirmer l'ajustement
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PayementAdmin;