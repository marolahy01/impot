import React, { useState } from 'react';
import { FaFileAlt, FaMoneyBillWave, FaBell, FaSearch, FaDownload, FaEye} from 'react-icons/fa';
import './HistoriqueAdmin.css';

const HistoriqueAdmin = () => {
  const [activeTab, setActiveTab] = useState('declarations');
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  // Données mockées pour les déclarations
  const [declarations] = useState([
    {
      id: 'DECL001',
      numeroDeclaration: 'TVA-2024-001',
      contribuable: 'SARL TECH SOLUTIONS',
      nif: '123456789',
      typeImpot: 'TVA',
      montant: 2500000,
      statut: 'Validée',
      dateSubmission: '2024-08-15 14:30:00'
    },
    {
      id: 'DECL002',
      numeroDeclaration: 'IRSA-2024-002',
      contribuable: 'Jean RAKOTO',
      nif: '987654321',
      typeImpot: 'IRSA',
      montant: 850000,
      statut: 'En attente',
      dateSubmission: '2024-08-14 09:15:00'
    },
    {
      id: 'DECL003',
      numeroDeclaration: 'IS-2024-003',
      contribuable: 'SA COMMERCE PLUS',
      nif: '456789123',
      typeImpot: 'IS',
      montant: 3200000,
      statut: 'Rejetée',
      dateSubmission: '2024-08-13 16:45:00'
    }
  ]);

  // Données mockées pour les paiements
  const [paiements] = useState([
    {
      id: 'PAY001',
      referencePaiement: 'TVA-PAY-001',
      contribuable: 'SARL TECH SOLUTIONS',
      nif: '123456789',
      montant: 2500000,
      typeImpot: 'TVA',
      moyenPaiement: 'Mobile Money',
      statut: 'Confirmé',
      datePaiement: '2024-08-16 10:20:00'
    },
    {
      id: 'PAY002',
      referencePaiement: 'IRSA-PAY-002',
      contribuable: 'Marie ANDRIANA',
      nif: '789123456',
      montant: 650000,
      typeImpot: 'IRSA',
      moyenPaiement: 'Banque',
      statut: 'En attente',
      datePaiement: '2024-08-15 15:30:00'
    },
    {
      id: 'PAY003',
      referencePaiement: 'IS-PAY-003',
      contribuable: 'SARL INNOVATION',
      nif: '321654987',
      montant: 1800000,
      typeImpot: 'IS',
      moyenPaiement: 'Espèces',
      statut: 'Échoué',
      datePaiement: '2024-08-14 11:45:00'
    }
  ]);

  // Données mockées pour les notifications
  const [notifications] = useState([
    {
      id: 'NOTIF001',
      typeNotification: 'Email',
      contribuable: 'Jean RAKOTO',
      nif: '987654321',
      contenu: 'Rappel: Déclaration IRSA en attente de validation',
      dateEnvoi: '2024-08-17 08:00:00',
      statut: 'Envoyé'
    },
    {
      id: 'NOTIF002',
      typeNotification: 'SMS',
      contribuable: 'SARL TECH SOLUTIONS',
      nif: '123456789',
      contenu: 'Confirmation: Paiement TVA reçu',
      dateEnvoi: '2024-08-16 10:25:00',
      statut: 'Envoyé'
    },
    {
      id: 'NOTIF003',
      typeNotification: 'Push',
      contribuable: 'Marie ANDRIANA',
      nif: '789123456',
      contenu: 'Alerte: Échéance paiement dans 3 jours',
      dateEnvoi: '2024-08-15 09:00:00',
      statut: 'En échec'
    }
  ]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'MGA',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString('fr-FR');
  };

  const getStatusBadge = (statut) => {
    const statusClasses = {
      'Validée': 'badge-success',
      'En attente': 'badge-warning',
      'Rejetée': 'badge-danger',
      'Confirmé': 'badge-success',
      'Échoué': 'badge-danger',
      'Envoyé': 'badge-success',
      'En échec': 'badge-danger'
    };
    
    return (
      <span className={`status-badge ${statusClasses[statut] || 'badge-default'}`}>
        {statut}
      </span>
    );
  };

  const filterData = (data, type) => {
    return data.filter(item => {
      const matchesSearch = searchTerm === '' || 
        item.contribuable.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.nif.includes(searchTerm) ||
        (type === 'declarations' && item.numeroDeclaration.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (type === 'paiements' && item.referencePaiement.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const matchesStatus = statusFilter === '' || item.statut === statusFilter;
      
      const matchesType = typeFilter === '' || 
        (type === 'declarations' && item.typeImpot === typeFilter) ||
        (type === 'paiements' && item.typeImpot === typeFilter) ||
        (type === 'notifications' && item.typeNotification === typeFilter);

      return matchesSearch && matchesStatus && matchesType;
    });
  };

  const renderDeclarations = () => {
    const filteredDeclarations = filterData(declarations, 'declarations');
    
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
                <td className="font-mono">{decl.numeroDeclaration}</td>
                <td className="font-semibold">{decl.contribuable}</td>
                <td className="font-mono">{decl.nif}</td>
                <td>
                  <span className="type-badge">{decl.typeImpot}</span>
                </td>
                <td className="text-right font-semibold">{formatCurrency(decl.montant)}</td>
                <td>{getStatusBadge(decl.statut)}</td>
                <td>{formatDateTime(decl.dateSubmission)}</td>
                <td>
                  <div className="action-buttons">
                    <button className="btn-action btn-view" title="Voir les détails">
                      <FaEye />
                    </button>
                    <button className="btn-action btn-download" title="Télécharger">
                      <FaDownload />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const renderPaiements = () => {
    const filteredPaiements = filterData(paiements, 'paiements');
    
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
              <th>Moyen de Paiement</th>
              <th>Statut</th>
              <th>Date de Paiement</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredPaiements.map(payment => (
              <tr key={payment.id}>
                <td className="font-mono">{payment.referencePaiement}</td>
                <td className="font-semibold">{payment.contribuable}</td>
                <td className="font-mono">{payment.nif}</td>
                <td className="text-right font-semibold">{formatCurrency(payment.montant)}</td>
                <td>
                  <span className="type-badge">{payment.typeImpot}</span>
                </td>
                <td>
                  <span className="payment-method">{payment.moyenPaiement}</span>
                </td>
                <td>{getStatusBadge(payment.statut)}</td>
                <td>{formatDateTime(payment.datePaiement)}</td>
                <td>
                  <div className="action-buttons">
                    <button className="btn-action btn-view" title="Voir les détails">
                      <FaEye />
                    </button>
                    <button className="btn-action btn-download" title="Exporter">
                      <FaDownload />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const renderNotifications = () => {
    const filteredNotifications = filterData(notifications, 'notifications');
    
    return (
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Type</th>
              <th>Contribuable</th>
              <th>NIF</th>
              <th>Contenu</th>
              <th>Date d'Envoi</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredNotifications.map(notif => (
              <tr key={notif.id}>
                <td>
                  <span className="notification-type">{notif.typeNotification}</span>
                </td>
                <td className="font-semibold">{notif.contribuable}</td>
                <td className="font-mono">{notif.nif}</td>
                <td className="content-cell">{notif.contenu}</td>
                <td>{formatDateTime(notif.dateEnvoi)}</td>
                <td>{getStatusBadge(notif.statut)}</td>
                <td>
                  <div className="action-buttons">
                    <button className="btn-action btn-view" title="Voir les détails">
                      <FaEye />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const getFilterOptions = () => {
    if (activeTab === 'declarations') {
      return {
        statusOptions: ['Validée', 'En attente', 'Rejetée'],
        typeOptions: ['TVA', 'IRSA', 'IS', 'IR']
      };
    } else if (activeTab === 'paiements') {
      return {
        statusOptions: ['Confirmé', 'En attente', 'Échoué'],
        typeOptions: ['TVA', 'IRSA', 'IS', 'IR']
      };
    } else {
      return {
        statusOptions: ['Envoyé', 'En échec'],
        typeOptions: ['Email', 'SMS', 'Push']
      };
    }
  };

  return (
    <div className="historique-admin">
      <div className="page-header">
        <h1 className="page-title">
          📜 Historique - Vue Administrateur
        </h1>
        <p className="page-description">
          Gestion et suivi des déclarations, paiements et notifications
        </p>
      </div>

      {/* Onglets de navigation */}
      <div className="tabs-container">
        <button 
          className={`tab-button ${activeTab === 'declarations' ? 'active' : ''}`}
          onClick={() => setActiveTab('declarations')}
        >
          <FaFileAlt />
          <span>Déclarations</span>
        </button>
        <button 
          className={`tab-button ${activeTab === 'paiements' ? 'active' : ''}`}
          onClick={() => setActiveTab('paiements')}
        >
          <FaMoneyBillWave />
          <span>Paiements</span>
        </button>
        <button 
          className={`tab-button ${activeTab === 'notifications' ? 'active' : ''}`}
          onClick={() => setActiveTab('notifications')}
        >
          <FaBell />
          <span>Notifications</span>
        </button>
      </div>

      {/* Filtres et recherche */}
      <div className="filters-container">
        <div className="search-box">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Rechercher..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="filter-group">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="filter-select"
          >
            <option value="">Tous les statuts</option>
            {getFilterOptions().statusOptions.map(option => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="filter-select"
          >
            <option value="">Tous les types</option>
            {getFilterOptions().typeOptions.map(option => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>

          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="filter-date"
          />

          <button className="btn-export">
            <FaDownload />
            Exporter
          </button>
        </div>
      </div>

      {/* Contenu des onglets */}
      <div className="tab-content">
        {activeTab === 'declarations' && (
          <div className="declarations-section">
            <div className="section-header">
              <h2>📂 Historique des Déclarations</h2>
              <p>Suivi de toutes les déclarations soumises par les contribuables</p>
            </div>
            {renderDeclarations()}
          </div>
        )}

        {activeTab === 'paiements' && (
          <div className="paiements-section">
            <div className="section-header">
              <h2>💵 Historique des Paiements</h2>
              <p>Suivi de tous les paiements effectués ou en attente</p>
            </div>
            {renderPaiements()}
          </div>
        )}

        {activeTab === 'notifications' && (
          <div className="notifications-section">
            <div className="section-header">
              <h2>🔔 Historique des Notifications</h2>
              <p>Suivi de tous les messages envoyés aux contribuables</p>
            </div>
            {renderNotifications()}
          </div>
        )}
      </div>
    </div>
  );
};

export default HistoriqueAdmin;