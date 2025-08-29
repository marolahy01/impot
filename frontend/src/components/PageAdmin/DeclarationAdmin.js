import React, { useState, useEffect, useCallback } from 'react';
import { 
  FaPlus, 
  FaFileAlt, 
  FaCheckCircle, 
  FaClock, 
  FaSearch, 
  FaEye,
  FaEdit,
  FaFilePdf,
  FaFileExcel,
  FaUser,
  FaTimes
} from 'react-icons/fa';
import './DeclarationAdmin.css';

const DeclarationAdmin = () => {
  const [activeTab, setActiveTab] = useState('list');
  const [declarations, setDeclarations] = useState([]);
  const [filteredDeclarations, setFilteredDeclarations] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [filterPeriod, setFilterPeriod] = useState('all');
  const [showNewDeclarationModal, setShowNewDeclarationModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  const [newDeclaration, setNewDeclaration] = useState({
    contribuable: '',
    nif: '',
    typeImpot: '',
    periode: '',
    montant: '',
    description: ''
  });

  const [stats, setStats] = useState({
    total: 0,
    validated: 0,
    pending: 0,
    rejected: 0,
    totalAmount: 0,
    validatedAmount: 0
  });

  const loadDeclarations = useCallback(() => {
    const mockDeclarations = [
      {
        id: 'DEC-2024-001',
        contribuable: 'RAKOTO Jean',
        nif: 'NIF001234567',
        typeImpot: 'TVA',
        periode: '2024-08',
        montant: 2500000,
        datesoumission: '2024-08-15',
        status: 'validee',
        agent: 'Admin01'
      },
      {
        id: 'DEC-2024-002',
        contribuable: 'SARL FIHAVANANA',
        nif: 'NIF987654321',
        typeImpot: 'IS',
        periode: '2024-Q2',
        montant: 15000000,
        datesoumission: '2024-08-12',
        status: 'en_attente',
        agent: 'Admin02'
      },
      {
        id: 'DEC-2024-003',
        contribuable: 'RABE Marie',
        nif: 'NIF456789012',
        typeImpot: 'IRSA',
        periode: '2024-08',
        montant: 800000,
        datesoumission: '2024-08-18',
        status: 'validee',
        agent: 'Admin01'
      },
      {
        id: 'DEC-2024-004',
        contribuable: 'ETS MALAGASY',
        nif: 'NIF123456789',
        typeImpot: 'TVA',
        periode: '2024-08',
        montant: 5200000,
        datesoumission: '2024-08-10',
        status: 'rejetee',
        agent: 'Admin03'
      },
      {
        id: 'DEC-2024-005',
        contribuable: 'ANDRIANA Paul',
        nif: 'NIF789012345',
        typeImpot: 'IR',
        periode: '2024',
        montant: 1200000,
        datesoumission: '2024-08-14',
        status: 'en_attente',
        agent: 'Admin02'
      }
    ];

    setDeclarations(mockDeclarations);
    calculateStats(mockDeclarations);
  }, []);

  const calculateStats = (data) => {
    const stats = {
      total: data.length,
      validated: data.filter(d => d.status === 'validee').length,
      pending: data.filter(d => d.status === 'en_attente').length,
      rejected: data.filter(d => d.status === 'rejetee').length,
      totalAmount: data.reduce((sum, d) => sum + d.montant, 0),
      validatedAmount: data.filter(d => d.status === 'validee').reduce((sum, d) => sum + d.montant, 0)
    };
    setStats(stats);
  };

  const applyFilters = useCallback(() => {
    let filtered = declarations.filter(declaration => {
      const matchesSearch = declaration.contribuable.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           declaration.nif.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           declaration.id.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = filterStatus === 'all' || declaration.status === filterStatus;
      const matchesType = filterType === 'all' || declaration.typeImpot === filterType;
      const matchesPeriod = filterPeriod === 'all' || declaration.periode.includes(filterPeriod);

      return matchesSearch && matchesStatus && matchesType && matchesPeriod;
    });

    setFilteredDeclarations(filtered);
    setCurrentPage(1);
  }, [searchTerm, filterStatus, filterType, filterPeriod, declarations]);

  useEffect(() => {
    loadDeclarations();
  }, [loadDeclarations]);

  useEffect(() => {
    applyFilters();
  }, [applyFilters]);

  const handleNewDeclaration = (e) => {
    e.preventDefault();
    const declaration = {
      id: `DEC-2024-${String(declarations.length + 1).padStart(3, '0')}`,
      contribuable: newDeclaration.contribuable,
      nif: newDeclaration.nif,
      typeImpot: newDeclaration.typeImpot,
      periode: newDeclaration.periode,
      montant: parseInt(newDeclaration.montant),
      datesoumission: new Date().toISOString().split('T')[0],
      status: 'en_attente',
      agent: 'Admin_Current'
    };

    const updatedDeclarations = [declaration, ...declarations];
    setDeclarations(updatedDeclarations);
    calculateStats(updatedDeclarations);
    setShowNewDeclarationModal(false);
    setNewDeclaration({
      contribuable: '',
      nif: '',
      typeImpot: '',
      periode: '',
      montant: '',
      description: ''
    });
  };

  const handleStatusChange = (declarationId, newStatus) => {
    const updatedDeclarations = declarations.map(d => 
      d.id === declarationId ? { ...d, status: newStatus } : d
    );
    setDeclarations(updatedDeclarations);
    calculateStats(updatedDeclarations);
  };

  const exportData = (format) => {
    console.log(`Exporting data in ${format} format`);
  };

  const formatAmount = (amount) => {
    return new Intl.NumberFormat('fr-FR').format(amount) + ' Ar';
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      validee: { class: 'success', text: 'Validée', icon: FaCheckCircle },
      en_attente: { class: 'warning', text: 'En attente', icon: FaClock },
      rejetee: { class: 'danger', text: 'Rejetée', icon: FaTimes }
    };

    const config = statusConfig[status];
    const IconComponent = config.icon;

    return (
      <span className={`status-badge ${config.class}`}>
        <IconComponent className="status-icon" />
        {config.text}
      </span>
    );
  };

  const paginatedData = filteredDeclarations.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(filteredDeclarations.length / itemsPerPage);

  const tabs = [
    { id: 'new', label: 'Nouvelle déclaration', icon: FaPlus },
    { id: 'list', label: 'Liste des déclarations', icon: FaFileAlt },
    { id: 'validated', label: 'Déclarations validées', icon: FaCheckCircle },
    { id: 'pending', label: 'En attente', icon: FaClock }
  ];

  return (
    <div className="declaration-admin">
      <div className="declaration-header">
        <h1>Gestion des Déclarations Fiscales</h1>
        <p>Administration des déclarations - République de Madagascar</p>
      </div>

      <div className="stats-overview">
        <div className="stat-card total">
          <div className="stat-icon">
            <FaFileAlt />
          </div>
          <div className="stat-content">
            <h3>{stats.total}</h3>
            <p>Total déclarations</p>
            <span className="stat-amount">{formatAmount(stats.totalAmount)}</span>
          </div>
        </div>

        <div className="stat-card validated">
          <div className="stat-icon">
            <FaCheckCircle />
          </div>
          <div className="stat-content">
            <h3>{stats.validated}</h3>
            <p>Validées</p>
            <span className="stat-amount">{formatAmount(stats.validatedAmount)}</span>
          </div>
        </div>

        <div className="stat-card pending">
          <div className="stat-icon">
            <FaClock />
          </div>
          <div className="stat-content">
            <h3>{stats.pending}</h3>
            <p>En attente</p>
            <span className="stat-amount">{formatAmount(stats.totalAmount - stats.validatedAmount)}</span>
          </div>
        </div>

        <div className="stat-card rejected">
          <div className="stat-icon">
            <FaTimes />
          </div>
          <div className="stat-content">
            <h3>{stats.rejected}</h3>
            <p>Rejetées</p>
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
            </button>
          );
        })}
      </div>

      <div className="tab-content">
        {activeTab === 'new' && (
          <>
            <button 
              className="open-modal-btn"
              onClick={() => setShowNewDeclarationModal(true)}
            >
              <FaPlus /> Ouvrir le formulaire de déclaration
            </button>
            
            {showNewDeclarationModal && (
              <div className="modal-overlay">
                <div className="modal-content">
                  <div className="modal-header">
                    <h3>Créer une nouvelle déclaration</h3>
                    <button 
                      className="close-modal-btn"
                      onClick={() => setShowNewDeclarationModal(false)}
                    >
                      <FaTimes />
                    </button>
                  </div>
                  <div className="section-header">
                    <p>Saisie manuelle d'une déclaration fiscale</p>
                  </div>
                  
                  <form onSubmit={handleNewDeclaration} className="declaration-form">
                    <div className="form-grid">
                      <div className="form-group">
                        <label>Contribuable</label>
                        <input
                          type="text"
                          value={newDeclaration.contribuable}
                          onChange={(e) => setNewDeclaration({...newDeclaration, contribuable: e.target.value})}
                          placeholder="Nom du contribuable"
                          required
                        />
                      </div>

                      <div className="form-group">
                        <label>NIF (Numéro d'Identification Fiscale)</label>
                        <input
                          type="text"
                          value={newDeclaration.nif}
                          onChange={(e) => setNewDeclaration({...newDeclaration, nif: e.target.value})}
                          placeholder="NIF123456789"
                          required
                        />
                      </div>

                      <div className="form-group">
                        <label>Type d'impôt</label>
                        <select
                          value={newDeclaration.typeImpot}
                          onChange={(e) => setNewDeclaration({...newDeclaration, typeImpot: e.target.value})}
                          required
                        >
                          <option value="">Sélectionner le type</option>
                          <option value="TVA">TVA - Taxe sur la Valeur Ajoutée</option>
                          <option value="IRSA">IRSA - Impôt sur les Revenus Salariaux</option>
                          <option value="IS">IS - Impôt sur les Sociétés</option>
                          <option value="IR">IR - Impôt sur le Revenu</option>
                          <option value="IBS">IBS - Impôt sur les Bénéfices des Sociétés</option>
                        </select>
                      </div>

                      <div className="form-group">
                        <label>Période</label>
                        <input
                          type="text"
                          value={newDeclaration.periode}
                          onChange={(e) => setNewDeclaration({...newDeclaration, periode: e.target.value})}
                          placeholder="2024-08 ou 2024-Q2"
                          required
                        />
                      </div>

                      <div className="form-group">
                        <label>Montant déclaré (Ar)</label>
                        <input
                          type="number"
                          value={newDeclaration.montant}
                          onChange={(e) => setNewDeclaration({...newDeclaration, montant: e.target.value})}
                          placeholder="Montant en Ariary"
                          required
                        />
                      </div>

                      <div className="form-group full-width">
                        <label>Description (optionnel)</label>
                        <textarea
                          value={newDeclaration.description}
                          onChange={(e) => setNewDeclaration({...newDeclaration, description: e.target.value})}
                          placeholder="Notes ou observations"
                          rows="3"
                        />
                      </div>
                    </div>

                    <div className="form-actions">
                      <button type="submit" className="submit-btn">
                        <FaPlus /> Créer la déclaration
                      </button>
                      <button 
                        type="button" 
                        className="cancel-btn"
                        onClick={() => setShowNewDeclarationModal(false)}
                      >
                        Annuler
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </>
        )}

        {(activeTab === 'list' || activeTab === 'validated' || activeTab === 'pending') && (
          <div className="declarations-list-section">
            <div className="list-controls">
              <div className="search-filters">
                <div className="search-box">
                  <FaSearch className="search-icon" />
                  <input
                    type="text"
                    placeholder="Rechercher par contribuable, NIF ou référence..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>

                <div className="filters">
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                  >
                    <option value="all">Tous les statuts</option>
                    <option value="validee">Validées</option>
                    <option value="en_attente">En attente</option>
                    <option value="rejetee">Rejetées</option>
                  </select>

                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                  >
                    <option value="all">Tous les types</option>
                    <option value="TVA">TVA</option>
                    <option value="IRSA">IRSA</option>
                    <option value="IS">IS</option>
                    <option value="IR">IR</option>
                  </select>

                  <select
                    value={filterPeriod}
                    onChange={(e) => setFilterPeriod(e.target.value)}
                  >
                    <option value="all">Toutes les périodes</option>
                    <option value="2024-08">Août 2024</option>
                    <option value="2024-Q2">Q2 2024</option>
                    <option value="2024">Année 2024</option>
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

            <div className="declarations-table">
              <table>
                <thead>
                  <tr>
                    <th>Référence</th>
                    <th>Contribuable</th>
                    <th>NIF</th>
                    <th>Type</th>
                    <th>Période</th>
                    <th>Montant</th>
                    <th>Date</th>
                    <th>Statut</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedData.map(declaration => (
                    <tr key={declaration.id}>
                      <td className="ref-cell">{declaration.id}</td>
                      <td className="contribuable-cell">
                        <div className="contribuable-info">
                          <FaUser className="user-icon" />
                          {declaration.contribuable}
                        </div>
                      </td>
                      <td>{declaration.nif}</td>
                      <td>
                        <span className={`type-badge ${declaration.typeImpot.toLowerCase()}`}>
                          {declaration.typeImpot}
                        </span>
                      </td>
                      <td>{declaration.periode}</td>
                      <td className="amount-cell">{formatAmount(declaration.montant)}</td>
                      <td>{declaration.datesoumission}</td>
                      <td>{getStatusBadge(declaration.status)}</td>
                      <td>
                        <div className="action-buttons">
                          <button className="action-btn view" title="Voir">
                            <FaEye />
                          </button>
                          <button className="action-btn edit" title="Modifier">
                            <FaEdit />
                          </button>
                          {declaration.status === 'en_attente' && (
                            <>
                              <button 
                                className="action-btn validate" 
                                title="Valider"
                                onClick={() => handleStatusChange(declaration.id, 'validee')}
                              >
                                <FaCheckCircle />
                              </button>
                              <button 
                                className="action-btn reject" 
                                title="Rejeter"
                                onClick={() => handleStatusChange(declaration.id, 'rejetee')}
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
      </div>
    </div>
  );
};

export default DeclarationAdmin;