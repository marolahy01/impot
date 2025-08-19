import React, { useState, useEffect } from 'react';
import { 
  FaCheckCircle, 
  FaClock, 
  FaTimes, 
  FaCreditCard,
  FaMobileAlt,
  FaUniversity,
  FaMoneyBillWave,
  FaSearch,
  FaFilter,
  FaDownload,
  FaEye,
  FaEdit,
  FaExclamationTriangle,
  FaFilePdf,
  FaFileExcel,
  FaChartPie,
  FaCalendarAlt
} from 'react-icons/fa';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import './PayementAdmin.css';

const PayementAdmin = () => {
  const [activeTab, setActiveTab] = useState('confirmed');
  const [paiements, setPaiements] = useState([]);
  const [filteredPaiements, setFilteredPaiements] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterMethod, setFilterMethod] = useState('all');
  const [filterPeriod, setFilterPeriod] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  const [stats, setStats] = useState({
    confirmed: 0,
    pending: 0,
    failed: 0,
    totalAmount: 0,
    confirmedAmount: 0,
    pendingAmount: 0
  });

  const [paymentMethodStats, setPaymentMethodStats] = useState([]);
  const [monthlyTrends, setMonthlyTrends] = useState([]);

  useEffect(() => {
    loadPaiements();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [searchTerm, filterStatus, filterMethod, filterPeriod, paiements, activeTab]);

  const loadPaiements = () => {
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
        declarationId: 'DEC-2024-001'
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
        declarationId: 'DEC-2024-002'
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
        declarationId: 'DEC-2024-003'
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
        declarationId: 'DEC-2024-004'
      },
      {
        id: 'PAY-2024-005',
        contribuable: 'ANDRIANA Paul',
        nif: 'NIF789012345',
        montant: 1200000,
        typeImpot: 'IR',
        methodePaiement: 'Espèces',
        reference: 'ESP240814001',
        dateCreation: '2024-08-14 10:30',
        dateValidation: '2024-08-14 10:35',
        status: 'confirme',
        declarationId: 'DEC-2024-005'
      },
      {
        id: 'PAY-2024-006',
        contribuable: 'COMPANY XYZ',
        nif: 'NIF111222333',
        montant: 3500000,
        typeImpot: 'TVA',
        methodePaiement: 'Orange Money',
        reference: 'OM240816001',
        dateCreation: '2024-08-16 13:15',
        dateValidation: null,
        status: 'en_attente',
        declarationId: 'DEC-2024-006'
      }
    ];

    setPaiements(mockPaiements);
    calculateStats(mockPaiements);
    generatePaymentMethodStats(mockPaiements);
    generateMonthlyTrends(mockPaiements);
  };

  const calculateStats = (data) => {
    const stats = {
      confirmed: data.filter(p => p.status === 'confirme').length,
      pending: data.filter(p => p.status === 'en_attente').length,
      failed: data.filter(p => p.status === 'echec').length,
      totalAmount: data.reduce((sum, p) => sum + p.montant, 0),
      confirmedAmount: data.filter(p => p.status === 'confirme').reduce((sum, p) => sum + p.montant, 0),
      pendingAmount: data.filter(p => p.status === 'en_attente').reduce((sum, p) => sum + p.montant, 0)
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
      const percentage = ((methodCounts[method] / total) * 100).toFixed(1);
      const amountPercentage = ((methodAmounts[method] / totalAmount) * 100).toFixed(1);
      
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
      amount: monthlyData[month] / 1000000 // Convertir en millions
    }));

    setMonthlyTrends(trends);
  };

  const getMethodColor = (method) => {
    const colors = {
      'Orange Money': '#ff6b35',
      'MVola': '#e74c3c',
      'Airtel Money': '#f39c12',
      'Virement bancaire': '#3498db',
      'Espèces': '#2ecc71'
    };
    return colors[method] || '#95a5a6';
  };

  const applyFilters = () => {
    let filtered = paiements.filter(paiement => {
      const matchesSearch = paiement.contribuable.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           paiement.nif.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           paiement.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           paiement.reference.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = filterStatus === 'all' || paiement.status === filterStatus;
      const matchesMethod = filterMethod === 'all' || paiement.methodePaiement === filterMethod;
      const matchesPeriod = filterPeriod === 'all' || 
                           (paiement.dateValidation || paiement.dateCreation).includes(filterPeriod);

      // Filtrer par onglet actif
      if (activeTab === 'confirmed') {
        return paiement.status === 'confirme' && matchesSearch && matchesStatus && matchesMethod && matchesPeriod;
      } else if (activeTab === 'pending') {
        return paiement.status === 'en_attente' && matchesSearch && matchesStatus && matchesMethod && matchesPeriod;
      } else if (activeTab === 'failed') {
        return paiement.status === 'echec' && matchesSearch && matchesStatus && matchesMethod && matchesPeriod;
      }

      return matchesSearch && matchesStatus && matchesMethod && matchesPeriod;
    });

    setFilteredPaiements(filtered);
    setCurrentPage(1);
  };

  const formatAmount = (amount) => {
    return new Intl.NumberFormat('fr-FR').format(amount) + ' Ar';
  };

  const getStatusBadge = (status, raisonEchec = null) => {
    const statusConfig = {
      confirme: { class: 'success', text: 'Confirmé', icon: FaCheckCircle },
      en_attente: { class: 'warning', text: 'En attente', icon: FaClock },
      echec: { class: 'danger', text: 'Échoué', icon: FaTimes }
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
      'Espèces': FaMoneyBillWave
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
    { id: 'confirmed', label: 'Paiements confirmés', icon: FaCheckCircle, count: stats.confirmed },
    { id: 'pending', label: 'En attente', icon: FaClock, count: stats.pending },
    { id: 'failed', label: 'Paiements échoués', icon: FaTimes, count: stats.failed },
    { id: 'methods', label: 'Moyens de paiement', icon: FaChartPie }
  ];

  return (
    <div className="payement-admin">
      <div className="payement-header">
        <h1>Gestion des Paiements Fiscaux</h1>
        <p>Suivi et contrôle des paiements - République de Madagascar</p>
      </div>

      <div className="stats-overview">
        <div className="stat-card confirmed">
          <div className="stat-icon">
            <FaCheckCircle />
          </div>
          <div className="stat-content">
            <h3>{stats.confirmed}</h3>
            <p>Paiements confirmés</p>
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
            <p>Paiements échoués</p>
            <span className="stat-amount">-</span>
          </div>
        </div>

        <div className="stat-card total">
          <div className="stat-icon">
            <FaCreditCard />
          </div>
          <div className="stat-content">
            <h3>{stats.confirmed + stats.pending + stats.failed}</h3>
            <p>Total paiements</p>
            <span className="stat-amount">{formatAmount(stats.totalAmount)}</span>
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
                    placeholder="Rechercher par contribuable, NIF, référence..."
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
                    <option value="Espèces">Espèces</option>
                  </select>

                  <select
                    value={filterPeriod}
                    onChange={(e) => setFilterPeriod(e.target.value)}
                  >
                    <option value="all">Toutes les périodes</option>
                    <option value="2024-08">Août 2024</option>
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
                    <th>Référence</th>
                    <th>Contribuable</th>
                    <th>NIF</th>
                    <th>Type</th>
                    <th>Montant</th>
                    <th>Moyen</th>
                    <th>Réf. Transaction</th>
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
                            {paiement.methodePaiement}
                          </div>
                        </td>
                        <td className="ref-transaction">{paiement.reference}</td>
                        <td className="date-cell">
                          {paiement.dateValidation || paiement.dateCreation}
                        </td>
                        <td>{getStatusBadge(paiement.status, paiement.raisonEchec)}</td>
                        <td>
                          <div className="action-buttons">
                            <button className="action-btn view" title="Voir détails">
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
                  Précédent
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
                <h3>Répartition par moyen de paiement</h3>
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
                <h3>Statistiques détaillées</h3>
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
                          <span className="method-name">{method.name}</span>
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
              <h3>Évolution mensuelle des recettes</h3>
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
      </div>
    </div>
  );
};

export default PayementAdmin;