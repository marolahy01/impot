import React, { useState, useEffect, useCallback } from 'react';
import { FaPlus, FaFileAlt, FaCheckCircle, FaSearch, FaEye, FaEdit, FaUser, FaTimes, FaSave } from 'react-icons/fa';
import axios from 'axios';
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
  const [errors, setErrors] = useState({});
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

  const loadDeclarations = useCallback(async () => {
    try {
      const response = await axios.get(`${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/declarations/admin/list`, {
        params: { status: filterStatus, typeImpot: filterType, periode: filterPeriod, search: searchTerm },
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      const declarationsData = response.data.data;
      setDeclarations(declarationsData);
      setFilteredDeclarations(declarationsData); // Ensure declarations is used
      updateStats(declarationsData);
    } catch (error) {
      alert(error.response?.data?.message || 'Erreur lors du chargement des déclarations');
    }
  }, [filterStatus, filterType, filterPeriod, searchTerm]);

  useEffect(() => {
    loadDeclarations();
  }, [loadDeclarations]);

  const updateStats = (declarations) => {
    const stats = {
      total: declarations.length,
      validated: declarations.filter(d => d.status === 'validee').length,
      pending: declarations.filter(d => d.status === 'en_attente').length,
      rejected: declarations.filter(d => d.status === 'rejetee').length,
      totalAmount: declarations.reduce((sum, d) => sum + (d.montant || 0), 0),
      validatedAmount: declarations.filter(d => d.status === 'validee').reduce((sum, d) => sum + (d.montant || 0), 0)
    };
    setStats(stats);
  };

  const handleStatusChange = async (id, status) => {
    try {
      await axios.post(`${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/declarations/admin/update-status/${id}`, { status }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      alert(`Déclaration ${status === 'validee' ? 'validée' : 'rejetée'} avec succès`);
      loadDeclarations();
    } catch (error) {
      alert(error.response?.data?.message || 'Erreur lors de la mise à jour du statut');
    }
  };

  const validateNewDeclaration = () => {
    const newErrors = {};
    if (!newDeclaration.nif || !/^\d{12}$/.test(newDeclaration.nif)) {
      newErrors.nif = 'NIF doit être 12 chiffres';
    }
    if (!newDeclaration.contribuable) newErrors.contribuable = 'Contribuable requis';
    if (!newDeclaration.typeImpot) newErrors.typeImpot = 'Type d\'impôt requis';
    if (!newDeclaration.periode) newErrors.periode = 'Période requise';
    if (!newDeclaration.montant || newDeclaration.montant <= 0) newErrors.montant = 'Montant requis et doit être positif';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCreateDeclaration = async () => {
    if (!validateNewDeclaration()) return;
    try {
      await axios.post(`${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/declarations/admin/create`, newDeclaration, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      alert('Déclaration créée avec succès');
      setShowNewDeclarationModal(false);
      setNewDeclaration({ contribuable: '', nif: '', typeImpot: '', periode: '', montant: '', description: '' });
      setErrors({});
      loadDeclarations();
    } catch (error) {
      setErrors({ api: error.response?.data?.message || 'Erreur lors de la création de la déclaration' });
    }
  };

  const formatAmount = (amount) => {
    return new Intl.NumberFormat('fr-MG', { style: 'currency', currency: 'MGA' }).format(amount);
  };

  const getStatusBadge = (status) => {
    const statusClass = {
      validee: 'validated',
      en_attente: 'pending',
      rejetee: 'rejected',
      brouillon: 'draft'
    }[status] || '';
    return <span className={`status-badge ${statusClass}`}>{status}</span>;
  };

  const totalPages = Math.ceil(filteredDeclarations.length / itemsPerPage);
  const paginatedDeclarations = filteredDeclarations.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const renderListTab = () => (
    <div className="tab-pane">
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
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="all">Tous statuts</option>
            <option value="validee">Validée</option>
            <option value="en_attente">En attente</option>
            <option value="rejetee">Rejetée</option>
            <option value="brouillon">Brouillon</option>
          </select>
          <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
            <option value="all">Tous types</option>
            <option value="revenu">Revenu</option>
            <option value="tva">TVA</option>
            <option value="professionnelle">Professionnelle</option>
            <option value="foncier">Foncier</option>
          </select>
          <select value={filterPeriod} onChange={(e) => setFilterPeriod(e.target.value)}>
            <option value="all">Toutes périodes</option>
            <option value="2024">2024</option>
            <option value="2023">2023</option>
          </select>
          <button className="add-declaration-btn" onClick={() => setShowNewDeclarationModal(true)}>
            <FaPlus /> Nouvelle déclaration
          </button>
        </div>
      </div>
      <div className="stats-container">
        <div className="stat-card">
          <span className="stat-value">{stats.total}</span>
          <span className="stat-label">Total Déclarations</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{stats.validated}</span>
          <span className="stat-label">Validées</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{stats.pending}</span>
          <span className="stat-label">En attente</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{stats.rejected}</span>
          <span className="stat-label">Rejetées</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{formatAmount(stats.totalAmount)}</span>
          <span className="stat-label">Montant Total</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{formatAmount(stats.validatedAmount)}</span>
          <span className="stat-label">Montant Validé</span>
        </div>
      </div>
      <div className="table-container">
        <table className="declarations-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Contribuable</th>
              <th>NIF</th>
              <th>Type d'impôt</th>
              <th>Période</th>
              <th>Montant (MGA)</th>
              <th>Date de soumission</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedDeclarations.map(declaration => (
              <tr key={declaration.id}>
                <td>{declaration.id}</td>
                <td>{declaration.contribuable}</td>
                <td>{declaration.nif}</td>
                <td>{declaration.typeImpot}</td>
                <td>{declaration.periode}</td>
                <td className="amount-cell">{formatAmount(declaration.montant)}</td>
                <td>{new Date(declaration.dateSoumission).toLocaleDateString('fr-FR')}</td>
                <td>{getStatusBadge(declaration.status)}</td>
                <td>
                  <div className="action-buttons">
                    <button className="action-btn view" title="Voir">
                      <FaEye />
                    </button>
                    <button className="action-btn edit" title="Modifier" onClick={() => {
                      setNewDeclaration({
                        contribuable: declaration.contribuable,
                        nif: declaration.nif,
                        typeImpot: declaration.typeImpot,
                        periode: declaration.periode,
                        montant: declaration.montant,
                        description: declaration.description
                      });
                      setShowNewDeclarationModal(true);
                    }}>
                      <FaEdit />
                    </button>
                    {declaration.status === 'en_attente' && (
                      <>
                        <button className="action-btn validate" title="Valider" onClick={() => handleStatusChange(declaration.id, 'validee')}>
                          <FaCheckCircle />
                        </button>
                        <button className="action-btn reject" title="Rejeter" onClick={() => handleStatusChange(declaration.id, 'rejetee')}>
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
          <button onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} disabled={currentPage === 1} className="pagination-btn">
            Précédent
          </button>
          <span className="pagination-info">Page {currentPage} sur {totalPages}</span>
          <button onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} disabled={currentPage === totalPages} className="pagination-btn">
            Suivant
          </button>
        </div>
      )}
      {showNewDeclarationModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>{newDeclaration.id ? 'Modifier la déclaration' : 'Nouvelle déclaration'}</h2>
            <div className="modal-content">
              {errors.api && <div className="error-message" style={{ color: 'red', textAlign: 'center' }}>{errors.api}</div>}
              <div className="form-group">
                <label>NIF</label>
                <input
                  type="text"
                  value={newDeclaration.nif}
                  onChange={(e) => setNewDeclaration({ ...newDeclaration, nif: e.target.value })}
                />
                {errors.nif && <span className="error">{errors.nif}</span>}
              </div>
              <div className="form-group">
                <label>Contribuable</label>
                <input
                  type="text"
                  value={newDeclaration.contribuable}
                  onChange={(e) => setNewDeclaration({ ...newDeclaration, contribuable: e.target.value })}
                />
                {errors.contribuable && <span className="error">{errors.contribuable}</span>}
              </div>
              <div className="form-group">
                <label>Type d'impôt</label>
                <select value={newDeclaration.typeImpot} onChange={(e) => setNewDeclaration({ ...newDeclaration, typeImpot: e.target.value })}>
                  <option value="">Sélectionner</option>
                  <option value="revenu">Revenu</option>
                  <option value="tva">TVA</option>
                  <option value="professionnelle">Professionnelle</option>
                  <option value="foncier">Foncier</option>
                </select>
                {errors.typeImpot && <span className="error">{errors.typeImpot}</span>}
              </div>
              <div className="form-group">
                <label>Période</label>
                <input
                  type="text"
                  value={newDeclaration.periode}
                  onChange={(e) => setNewDeclaration({ ...newDeclaration, periode: e.target.value })}
                  placeholder="Ex: 2024"
                />
                {errors.periode && <span className="error">{errors.periode}</span>}
              </div>
              <div className="form-group">
                <label>Montant (MGA)</label>
                <input
                  type="number"
                  value={newDeclaration.montant}
                  onChange={(e) => setNewDeclaration({ ...newDeclaration, montant: e.target.value })}
                  placeholder="0.00"
                />
                {errors.montant && <span className="error">{errors.montant}</span>}
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={newDeclaration.description}
                  onChange={(e) => setNewDeclaration({ ...newDeclaration, description: e.target.value })}
                  placeholder="Description optionnelle"
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-cancel" onClick={() => {
                setShowNewDeclarationModal(false);
                setNewDeclaration({ contribuable: '', nif: '', typeImpot: '', periode: '', montant: '', description: '' });
                setErrors({});
              }}>
                Annuler
              </button>
              <button className="btn-save" onClick={handleCreateDeclaration}>
                <FaSave /> Enregistrer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="declaration-admin">
      <div className="page-header">
        <h1 className="page-title">📋 Déclarations - Vue Administrateur</h1>
        <p className="page-description">Gestion des déclarations fiscales</p>
      </div>
      <div className="tabs-container">
        <button className={`tab-button ${activeTab === 'list' ? 'active' : ''}`} onClick={() => setActiveTab('list')}>
          <FaFileAlt /> Liste
        </button>
        <button className={`tab-button ${activeTab === 'stats' ? 'active' : ''}`} onClick={() => setActiveTab('stats')}>
          <FaUser /> Statistiques
        </button>
      </div>
      <div className="tab-content">
        {activeTab === 'list' && renderListTab()}
      </div>
    </div>
  );
};

export default DeclarationAdmin;