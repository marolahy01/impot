import React, { useState, useEffect } from 'react';
import { FiSearch, FiDownload, FiEye, FiFilter } from 'react-icons/fi';
import { BsFileEarmarkPdf, BsFiletypeCsv } from 'react-icons/bs';
import './History.css';

const History = () => {
  const [activeTab, setActiveTab] = useState('declarations');
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    period: '',
    taxType: '',
    status: ''
  });
  const [showFilters, setShowFilters] = useState(false);

  // Données mockées pour les déclarations
  const [declarations] = useState([
    {
      id: 1,
      type: 'TVA',
      period: '2024-Q4',
      amount: 50000,
      status: 'validée',
      date: '2024-12-15',
      reference: 'TVA-2024-001'
    },
    {
      id: 2,
      type: 'IRPP',
      period: '2024',
      amount: 120000,
      status: 'en_attente',
      date: '2024-12-10',
      reference: 'IRPP-2024-001'
    },
    {
      id: 3,
      type: 'IS',
      period: '2024-Q3',
      amount: 200000,
      status: 'rejetée',
      date: '2024-11-20',
      reference: 'IS-2024-003'
    }
  ]);

  // Données mockées pour les paiements
  const [payments] = useState([
    {
      id: 1,
      amount: 50000,
      mode: 'mobile_money',
      reference: 'PAY-001-2024',
      date: '2024-12-16',
      status: 'confirmé',
      taxType: 'TVA'
    },
    {
      id: 2,
      amount: 120000,
      mode: 'virement',
      reference: 'PAY-002-2024',
      date: '2024-12-12',
      status: 'en_attente',
      taxType: 'IRPP'
    },
    {
      id: 3,
      amount: 75000,
      mode: 'mobile_money',
      reference: 'PAY-003-2024',
      date: '2024-12-05',
      status: 'échoué',
      taxType: 'TVA'
    }
  ]);

  const getStatusClass = (status) => {
    switch (status) {
      case 'validée':
      case 'confirmé':
        return 'status-success';
      case 'en_attente':
        return 'status-pending';
      case 'rejetée':
      case 'échoué':
        return 'status-error';
      default:
        return 'status-default';
    }
  };

  const handleExport = (format) => {
    console.log(`Exporting ${activeTab} in ${format} format`);
    // Logique d'export à implémenter
  };

  const handleViewDetails = (item) => {
    console.log('View details:', item);
    // Ouvrir modal ou naviguer vers page de détails
  };

  const handleDownloadPDF = (item) => {
    console.log('Download PDF:', item);
    // Logique de téléchargement PDF
  };

  const filteredData = () => {
    const data = activeTab === 'declarations' ? declarations : payments;
    return data.filter(item => {
      const matchesSearch = item.reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           item.type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           item.taxType?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesPeriod = !filters.period || item.period?.includes(filters.period);
      const matchesTaxType = !filters.taxType || 
                            item.type?.toLowerCase() === filters.taxType.toLowerCase() ||
                            item.taxType?.toLowerCase() === filters.taxType.toLowerCase();
      const matchesStatus = !filters.status || item.status === filters.status;

      return matchesSearch && matchesPeriod && matchesTaxType && matchesStatus;
    });
  };

  return (
    <div className="history-container">
      <div className="history-header">
        <h2>Historique</h2>
        <div className="export-buttons">
          <button 
            className="export-btn csv-btn"
            onClick={() => handleExport('csv')}
          >
            <BsFiletypeCsv />
            Export CSV
          </button>
          <button 
            className="export-btn pdf-btn"
            onClick={() => handleExport('pdf')}
          >
            <BsFileEarmarkPdf />
            Export PDF
          </button>
        </div>
      </div>

      <div className="history-tabs">
        <button 
          className={`tab-btn ${activeTab === 'declarations' ? 'active' : ''}`}
          onClick={() => setActiveTab('declarations')}
        >
          Déclarations
        </button>
        <button 
          className={`tab-btn ${activeTab === 'payments' ? 'active' : ''}`}
          onClick={() => setActiveTab('payments')}
        >
          Paiements
        </button>
      </div>

      <div className="history-controls">
        <div className="search-bar">
          <FiSearch className="search-icon" />
          <input
            type="text"
            placeholder="Rechercher par référence ou type..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button 
          className="filter-btn"
          onClick={() => setShowFilters(!showFilters)}
        >
          <FiFilter />
          Filtres
        </button>
      </div>

      {showFilters && (
        <div className="filters-panel">
          <div className="filter-group">
            <label>Période:</label>
            <select 
              value={filters.period}
              onChange={(e) => setFilters({...filters, period: e.target.value})}
            >
              <option value="">Toutes</option>
              <option value="2024">2024</option>
              <option value="2023">2023</option>
              <option value="Q4">Q4</option>
              <option value="Q3">Q3</option>
            </select>
          </div>
          <div className="filter-group">
            <label>Type d'impôt:</label>
            <select 
              value={filters.taxType}
              onChange={(e) => setFilters({...filters, taxType: e.target.value})}
            >
              <option value="">Tous</option>
              <option value="TVA">TVA</option>
              <option value="IRPP">IRPP</option>
              <option value="IS">IS</option>
            </select>
          </div>
          <div className="filter-group">
            <label>Statut:</label>
            <select 
              value={filters.status}
              onChange={(e) => setFilters({...filters, status: e.target.value})}
            >
              <option value="">Tous</option>
              <option value="validée">Validée</option>
              <option value="en_attente">En attente</option>
              <option value="rejetée">Rejetée</option>
              {activeTab === 'payments' && (
                <>
                  <option value="confirmé">Confirmé</option>
                  <option value="échoué">Échoué</option>
                </>
              )}
            </select>
          </div>
          <button 
            className="clear-filters-btn"
            onClick={() => setFilters({period: '', taxType: '', status: ''})}
          >
            Effacer filtres
          </button>
        </div>
      )}

      <div className="history-content">
        {activeTab === 'declarations' ? (
          <div className="declarations-list">
            {filteredData().map(declaration => (
              <div key={declaration.id} className="history-item">
                <div className="item-info">
                  <div className="item-header">
                    <h4>{declaration.type}</h4>
                    <span className={`status ${getStatusClass(declaration.status)}`}>
                      {declaration.status.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="item-details">
                    <p><strong>Période:</strong> {declaration.period}</p>
                    <p><strong>Montant:</strong> {declaration.amount.toLocaleString()} Ar</p>
                    <p><strong>Référence:</strong> {declaration.reference}</p>
                    <p><strong>Date:</strong> {new Date(declaration.date).toLocaleDateString('fr-FR')}</p>
                  </div>
                </div>
                <div className="item-actions">
                  <button 
                    className="action-btn view-btn"
                    onClick={() => handleViewDetails(declaration)}
                  >
                    <FiEye />
                    Détails
                  </button>
                  <button 
                    className="action-btn download-btn"
                    onClick={() => handleDownloadPDF(declaration)}
                  >
                    <FiDownload />
                    PDF
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="payments-list">
            {filteredData().map(payment => (
              <div key={payment.id} className="history-item">
                <div className="item-info">
                  <div className="item-header">
                    <h4>{payment.taxType}</h4>
                    <span className={`status ${getStatusClass(payment.status)}`}>
                      {payment.status.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="item-details">
                    <p><strong>Montant:</strong> {payment.amount.toLocaleString()} Ar</p>
                    <p><strong>Mode:</strong> {payment.mode.replace('_', ' ')}</p>
                    <p><strong>Référence:</strong> {payment.reference}</p>
                    <p><strong>Date:</strong> {new Date(payment.date).toLocaleDateString('fr-FR')}</p>
                  </div>
                </div>
                <div className="item-actions">
                  <button 
                    className="action-btn view-btn"
                    onClick={() => handleViewDetails(payment)}
                  >
                    <FiEye />
                    Détails
                  </button>
                  <button 
                    className="action-btn download-btn"
                    onClick={() => handleDownloadPDF(payment)}
                  >
                    <FiDownload />
                    Reçu
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {filteredData().length === 0 && (
        <div className="no-data">
          <p>Aucun élément trouvé pour les critères sélectionnés.</p>
        </div>
      )}
    </div>
  );
};

export default History;