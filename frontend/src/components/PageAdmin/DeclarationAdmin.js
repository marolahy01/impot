import React, { useState, useEffect, useCallback } from 'react';
import { FaSearch, FaEye, FaEdit, FaCheckCircle, FaTimes } from 'react-icons/fa';
import axios from 'axios';
import './DeclarationAdmin.css';

const DeclarationAdmin = () => {
  const [declarations, setDeclarations] = useState([]);
  const [filteredDeclarations, setFilteredDeclarations] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [filterPeriod, setFilterPeriod] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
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
      // Sort declarations by dateSoumission in descending order (most recent first)
      const sortedDeclarations = declarationsData.sort((a, b) => new Date(b.dateSoumission) - new Date(a.dateSoumission));
      setDeclarations(sortedDeclarations);
      setFilteredDeclarations(sortedDeclarations);
      updateStats(sortedDeclarations);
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

  return (
    <div className="declaration-admin">
      <div className="page-header">
        <h1 className="page-title">📋 Déclarations - Vue Administrateur</h1>
        <p className="page-description">Gestion des déclarations fiscales</p>
      </div>
      <div className="tab-pane">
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
                      <button className="action-btn edit" title="Modifier">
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
      </div>
    </div>
  );
};

export default DeclarationAdmin;