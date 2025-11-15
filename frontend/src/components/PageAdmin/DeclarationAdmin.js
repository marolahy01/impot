import React, { useState, useEffect, useCallback } from 'react';
import { Search, Eye, CheckCircle, X, FileDown, Clock, AlertTriangle, Filter, ChevronLeft, ChevronRight, TrendingUp, DollarSign, FileText, Activity, RefreshCw } from 'lucide-react';

const DeclarationAdmin = () => {
  // États principaux
  const [declarations, setDeclarations] = useState([]);
  const [filteredDeclarations, setFilteredDeclarations] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [filterPeriod, setFilterPeriod] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [loading, setLoading] = useState(false);
  const [selectedDeclaration, setSelectedDeclaration] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [notification, setNotification] = useState({ show: false, type: '', message: '' });
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Configuration API
  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

  // Fonction pour obtenir le token d'authentification
  const getAuthToken = () => {
    return localStorage.getItem('token');
  };

  // Fonction pour afficher les notifications
  const showNotification = useCallback((type, message) => {
    setNotification({ show: true, type, message });
    setTimeout(() => {
      setNotification({ show: false, type: '', message: '' });
    }, 4000);
  }, []);

  // Charger les déclarations depuis le backend
  const loadDeclarations = useCallback(async () => {
    setLoading(true);
    try {
      const token = getAuthToken();
      if (!token) {
        showNotification('error', 'Session expirée. Veuillez vous reconnecter.');
        return;
      }

      const params = new URLSearchParams({
        status: filterStatus,
        typeImpot: filterType,
        periode: filterPeriod,
        search: searchTerm
      });

      const response = await fetch(`${API_URL}/api/declarations/admin/list?${params}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Erreur lors du chargement des déclarations');
      }

      const data = await response.json();
      
      if (data.success && data.data) {
        const sortedDeclarations = data.data.sort((a, b) => 
          new Date(b.dateSoumission) - new Date(a.dateSoumission)
        );
        setDeclarations(sortedDeclarations);
        setFilteredDeclarations(sortedDeclarations);
      } else {
        showNotification('error', data.message || 'Erreur lors du chargement');
      }
    } catch (error) {
      console.error('Erreur:', error);
      showNotification('error', 'Erreur de connexion au serveur');
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, [filterStatus, filterType, filterPeriod, searchTerm, API_URL, showNotification]);

  // Charger les déclarations au montage et lors des changements de filtres
  useEffect(() => {
    loadDeclarations();
  }, [loadDeclarations]);

  // Rafraîchir les données
  const handleRefresh = () => {
    setIsRefreshing(true);
    loadDeclarations();
  };

  // Calculer les statistiques
  const calculateStats = () => {
    return {
      total: declarations.length,
      validated: declarations.filter(d => d.status === 'validee').length,
      pending: declarations.filter(d => d.status === 'en_attente').length,
      rejected: declarations.filter(d => d.status === 'rejetee').length,
      totalAmount: declarations.reduce((sum, d) => sum + (d.montant || 0), 0),
      validatedAmount: declarations.filter(d => d.status === 'validee')
        .reduce((sum, d) => sum + (d.montant || 0), 0)
    };
  };

  const stats = calculateStats();

  // Valider une déclaration
  const handleValidate = async (declaration) => {
    if (!window.confirm(`Êtes-vous sûr de vouloir valider la déclaration N°${declaration.id} ?`)) {
      return;
    }

    try {
      const token = getAuthToken();
      const response = await fetch(`${API_URL}/api/declarations/admin/update-status/${declaration.id}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          status: 'validee',
          reason: ''
        })
      });

      const data = await response.json();

      if (data.success) {
        showNotification('success', '✓ Déclaration validée avec succès');
        loadDeclarations();
      } else {
        showNotification('error', data.message || 'Erreur lors de la validation');
      }
    } catch (error) {
      console.error('Erreur:', error);
      showNotification('error', 'Erreur lors de la validation');
    }
  };

  // Ouvrir le modal de rejet
  const handleReject = (declaration) => {
    setSelectedDeclaration(declaration);
    setShowRejectModal(true);
  };

  // Confirmer le rejet
  const confirmReject = async () => {
    if (!rejectReason.trim()) {
      showNotification('error', 'Veuillez indiquer la raison du rejet');
      return;
    }

    try {
      const token = getAuthToken();
      const response = await fetch(`${API_URL}/api/declarations/admin/update-status/${selectedDeclaration.id}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          status: 'rejetee',
          reason: rejectReason
        })
      });

      const data = await response.json();

      if (data.success) {
        showNotification('success', '✓ Déclaration rejetée');
        setShowRejectModal(false);
        setRejectReason('');
        loadDeclarations();
      } else {
        showNotification('error', data.message || 'Erreur lors du rejet');
      }
    } catch (error) {
      console.error('Erreur:', error);
      showNotification('error', 'Erreur lors du rejet');
    }
  };

  // Voir les détails
  const handleViewDetails = (declaration) => {
    setSelectedDeclaration(declaration);
    setShowDetailsModal(true);
  };

  // Exporter les données
  const exportData = async () => {
    try {
      const token = getAuthToken();
      const params = new URLSearchParams({
        format: 'pdf',
        status: filterStatus,
        typeImpot: filterType,
        periode: filterPeriod,
        search: searchTerm
      });

      const response = await fetch(`${API_URL}/api/declarations/admin/export?${params}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        showNotification('success', '📊 Export démarré avec succès');
      } else {
        showNotification('error', 'Erreur lors de l\'export');
      }
    } catch (error) {
      console.error('Erreur:', error);
      showNotification('error', 'Erreur lors de l\'export');
    }
  };

  // Formater les montants
  const formatAmount = (amount) => {
    return new Intl.NumberFormat('fr-MG', { 
      style: 'decimal',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount || 0) + ' Ar';
  };

  // Formater les dates
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return 'Date invalide';
    }
  };

  // Badge de statut
  const getStatusBadge = (status) => {
    const configs = {
      validee: { icon: CheckCircle, text: 'Validée', class: 'status-validated' },
      en_attente: { icon: Clock, text: 'En attente', class: 'status-pending' },
      rejetee: { icon: X, text: 'Rejetée', class: 'status-rejected' },
      brouillon: { icon: FileText, text: 'Brouillon', class: 'status-draft' },
      en_revision: { icon: Activity, text: 'En révision', class: 'status-review' }
    };
    
    const config = configs[status] || configs.en_attente;
    const Icon = config.icon;
    
    return (
      <span className={`status-badge ${config.class}`}>
        <Icon size={14} />
        <span>{config.text}</span>
      </span>
    );
  };

  // Pagination
  const totalPages = Math.ceil(filteredDeclarations.length / itemsPerPage);
  const paginatedDeclarations = filteredDeclarations.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Réinitialiser la page lors du changement de filtres
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterStatus, filterType, filterPeriod]);

  return (
    <div style={styles.container}>
      <style>{cssStyles}</style>

      {/* Notification Toast */}
      {notification.show && (
        <div className={`notification ${notification.type}`}>
          {notification.message}
        </div>
      )}

      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerContent}>
          <div style={styles.titleSection}>
            <FileText size={40} style={styles.titleIcon} />
            <div>
              <h1 style={styles.title}>Gestion des Déclarations</h1>
              <p style={styles.subtitle}>Administration et validation des déclarations fiscales</p>
            </div>
          </div>
          <button 
            onClick={handleRefresh} 
            className="btn-refresh"
            disabled={isRefreshing}
            style={styles.refreshBtn}
          >
            <RefreshCw size={18} className={isRefreshing ? 'spinning' : ''} />
            <span>Actualiser</span>
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div style={styles.statsGrid}>
        <div className="stat-card stat-total">
          <div className="stat-icon-wrapper">
            <FileText size={28} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{stats.total}</div>
            <div className="stat-label">Total Déclarations</div>
          </div>
        </div>

        <div className="stat-card stat-validated">
          <div className="stat-icon-wrapper">
            <CheckCircle size={28} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{stats.validated}</div>
            <div className="stat-label">Validées</div>
          </div>
        </div>

        <div className="stat-card stat-pending">
          <div className="stat-icon-wrapper">
            <Clock size={28} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{stats.pending}</div>
            <div className="stat-label">En Attente</div>
          </div>
        </div>

        <div className="stat-card stat-rejected">
          <div className="stat-icon-wrapper">
            <X size={28} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{stats.rejected}</div>
            <div className="stat-label">Rejetées</div>
          </div>
        </div>

        <div className="stat-card stat-amount">
          <div className="stat-icon-wrapper">
            <TrendingUp size={28} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{formatAmount(stats.totalAmount)}</div>
            <div className="stat-label">Montant Total</div>
          </div>
        </div>

        <div className="stat-card stat-validated-amount">
          <div className="stat-icon-wrapper">
            <DollarSign size={28} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{formatAmount(stats.validatedAmount)}</div>
            <div className="stat-label">Montant Validé</div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div style={styles.controlsCard}>
        <div style={styles.searchWrapper}>
          <Search size={20} style={styles.searchIcon} />
          <input
            type="text"
            placeholder="Rechercher par NIF, contribuable ou ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={styles.searchInput}
          />
        </div>

        <div style={styles.filtersWrapper}>
          <div style={styles.filterGroup}>
            <Filter size={16} style={styles.filterIcon} />
            <select 
              value={filterStatus} 
              onChange={(e) => setFilterStatus(e.target.value)}
              style={styles.select}
            >
              <option value="all">Tous les statuts</option>
              <option value="validee">✓ Validée</option>
              <option value="en_attente">⏳ En attente</option>
              <option value="rejetee">✗ Rejetée</option>
              <option value="brouillon">📄 Brouillon</option>
              <option value="en_revision">🔍 En révision</option>
            </select>
          </div>

          <select 
            value={filterType} 
            onChange={(e) => setFilterType(e.target.value)}
            style={styles.select}
          >
            <option value="all">Tous les types</option>
            <option value="IR">IR - Impôt sur le Revenu</option>
            <option value="IS">IS - Impôt sur les Sociétés</option>
            <option value="TVA">TVA</option>
            <option value="IRSA">IRSA</option>
            <option value="IRCM">IRCM</option>
          </select>

          <select 
            value={filterPeriod} 
            onChange={(e) => setFilterPeriod(e.target.value)}
            style={styles.select}
          >
            <option value="all">Toutes les périodes</option>
            <option value="2025">2025</option>
            <option value="2024">2024</option>
            <option value="2023">2023</option>
          </select>
        </div>

        <button onClick={exportData} className="btn-export">
          <FileDown size={18} />
          <span>Exporter</span>
        </button>
      </div>

      {/* Table */}
      <div style={styles.tableCard}>
        {loading ? (
          <div style={styles.loadingContainer}>
            <div className="spinner"></div>
            <p style={styles.loadingText}>Chargement des données...</p>
          </div>
        ) : filteredDeclarations.length === 0 ? (
          <div style={styles.emptyState}>
            <FileText size={64} style={styles.emptyIcon} />
            <p style={styles.emptyText}>Aucune déclaration trouvée</p>
            <p style={styles.emptySubtext}>Modifiez vos filtres ou ajoutez de nouvelles déclarations</p>
          </div>
        ) : (
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>ID</th>
                  <th style={styles.th}>Contribuable</th>
                  <th style={styles.th}>NIF</th>
                  <th style={styles.th}>Type</th>
                  <th style={styles.th}>Période</th>
                  <th style={styles.th}>Montant</th>
                  <th style={styles.th}>Date</th>
                  <th style={styles.th}>Statut</th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedDeclarations.map(declaration => (
                  <tr key={declaration.id} className="table-row">
                    <td style={styles.td} className="td-id">#{declaration.id}</td>
                    <td style={styles.td} className="td-name">{declaration.contribuable}</td>
                    <td style={styles.td} className="td-nif">{declaration.nif}</td>
                    <td style={styles.td}>
                      <span className="type-badge">{declaration.typeImpot}</span>
                    </td>
                    <td style={styles.td}>{declaration.periode}</td>
                    <td style={styles.td} className="td-amount">{formatAmount(declaration.montant)}</td>
                    <td style={styles.td} className="td-date">{formatDate(declaration.dateSoumission)}</td>
                    <td style={styles.td}>{getStatusBadge(declaration.status)}</td>
                    <td style={styles.td}>
                      <div style={styles.actionButtons}>
                        <button 
                          className="action-btn btn-view"
                          onClick={() => handleViewDetails(declaration)}
                          title="Voir détails"
                        >
                          <Eye size={18} />
                        </button>
                        
                        {declaration.status === 'en_attente' && (
                          <>
                            <button 
                              className="action-btn btn-validate"
                              onClick={() => handleValidate(declaration)}
                              title="Valider"
                            >
                              <CheckCircle size={18} />
                            </button>
                            <button 
                              className="action-btn btn-reject"
                              onClick={() => handleReject(declaration)}
                              title="Rejeter"
                            >
                              <X size={18} />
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
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={styles.pagination}>
          <button 
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="pagination-btn"
          >
            <ChevronLeft size={18} />
            <span>Précédent</span>
          </button>

          <div style={styles.paginationInfo}>
            Page {currentPage} sur {totalPages}
          </div>

          <div style={styles.paginationPages}>
            {[...Array(Math.min(totalPages, 5))].map((_, i) => {
              let pageNum;
              if (totalPages <= 5) {
                pageNum = i + 1;
              } else if (currentPage <= 3) {
                pageNum = i + 1;
              } else if (currentPage >= totalPages - 2) {
                pageNum = totalPages - 4 + i;
              } else {
                pageNum = currentPage - 2 + i;
              }

              return (
                <button
                  key={pageNum}
                  onClick={() => setCurrentPage(pageNum)}
                  className={`pagination-page ${currentPage === pageNum ? 'active' : ''}`}
                >
                  {pageNum}
                </button>
              );
            })}
          </div>

          <button 
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="pagination-btn"
          >
            <span>Suivant</span>
            <ChevronRight size={18} />
          </button>
        </div>
      )}

      {/* Modal Détails */}
      {showDetailsModal && selectedDeclaration && (
        <div className="modal-overlay" onClick={() => setShowDetailsModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Déclaration N°{selectedDeclaration.id}</h2>
              <button className="modal-close" onClick={() => setShowDetailsModal(false)}>
                <X size={24} />
              </button>
            </div>

            <div className="modal-body">
              <div className="detail-row">
                <label>Contribuable</label>
                <p>{selectedDeclaration.contribuable}</p>
              </div>
              <div className="detail-row">
                <label>NIF</label>
                <p className="nif-value">{selectedDeclaration.nif}</p>
              </div>
              <div className="detail-row">
                <label>Type d'impôt</label>
                <p><span className="type-badge">{selectedDeclaration.typeImpot}</span></p>
              </div>
              <div className="detail-row">
                <label>Période</label>
                <p>{selectedDeclaration.periode}</p>
              </div>
              <div className="detail-row">
                <label>Montant</label>
                <p className="amount-value">{formatAmount(selectedDeclaration.montant)}</p>
              </div>
              <div className="detail-row">
                <label>Date de soumission</label>
                <p>{formatDate(selectedDeclaration.dateSoumission)}</p>
              </div>
              <div className="detail-row">
                <label>Statut</label>
                <p>{getStatusBadge(selectedDeclaration.status)}</p>
              </div>
              {selectedDeclaration.description && (
                <div className="detail-row">
                  <label>Description</label>
                  <p>{selectedDeclaration.description}</p>
                </div>
              )}
              {selectedDeclaration.agent && (
                <div className="detail-row">
                  <label>Agent traitant</label>
                  <p>{selectedDeclaration.agent}</p>
                </div>
              )}
              {selectedDeclaration.deadlineDate && (
                <div className="detail-row">
                  <label>Date limite</label>
                  <p>{formatDate(selectedDeclaration.deadlineDate)}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal Rejet */}
      {showRejectModal && selectedDeclaration && (
        <div className="modal-overlay" onClick={() => setShowRejectModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header modal-header-danger">
              <h2>Rejeter la déclaration N°{selectedDeclaration.id}</h2>
              <button className="modal-close" onClick={() => setShowRejectModal(false)}>
                <X size={24} />
              </button>
            </div>

            <div className="modal-body">
              <div className="warning-box">
                <AlertTriangle size={24} />
                <p>Vous êtes sur le point de rejeter cette déclaration. Veuillez indiquer la raison du rejet.</p>
              </div>

              <div className="form-group">
                <label>Raison du rejet *</label>
                <textarea
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Décrivez la raison du rejet (documents manquants, erreurs, etc.)"
                  rows="5"
                />
              </div>

              <div className="modal-actions">
                <button 
                  className="btn-secondary"
                  onClick={() => {
                    setShowRejectModal(false);
                    setRejectReason('');
                  }}
                >
                  Annuler
                </button>
                <button 
                  className="btn-danger"
                  onClick={confirmReject}
                  disabled={!rejectReason.trim()}
                >
                  <X size={18} />
                  <span>Confirmer le rejet</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
    padding: '2rem',
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
  },
  header: {
    marginBottom: '2.5rem'
  },
  headerContent: {
    maxWidth: '1400px',
    margin: '0 auto',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '1rem'
  },
  titleSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.5rem'
  },
  titleIcon: {
    color: '#ffffff',
    filter: 'drop-shadow(0 4px 12px rgba(0, 0, 0, 0.2))',
    animation: 'float 3s ease-in-out infinite'
  },
  title: {
    fontSize: '2.5rem',
    fontWeight: '800',
    color: '#ffffff',
    margin: '0 0 0.5rem 0',
    textShadow: '0 4px 12px rgba(0, 0, 0, 0.2)'
  },
  subtitle: {
    fontSize: '1.125rem',
    color: '#e2e8f0',
    margin: 0,
    fontWeight: '500'
  },
  refreshBtn: {
    padding: '0.875rem 1.75rem',
    background: 'rgba(255, 255, 255, 0.2)',
    color: 'white',
    border: '2px solid rgba(255, 255, 255, 0.3)',
    borderRadius: '12px',
    fontSize: '0.95rem',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    transition: 'all 0.3s ease',
    backdropFilter: 'blur(10px)'
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '1.5rem',
    marginBottom: '2rem',
    maxWidth: '1400px',
    margin: '0 auto 2rem'
  },
  controlsCard: {
    background: 'rgba(255, 255, 255, 0.98)',
    borderRadius: '16px',
    padding: '1.75rem',
    boxShadow: '0 4px 16px rgba(0, 0, 0, 0.12)',
    display: 'flex',
    flexWrap: 'wrap',
    gap: '1.25rem',
    alignItems: 'center',
    marginBottom: '2rem',
    maxWidth: '1400px',
    margin: '0 auto 2rem'
  },
  searchWrapper: {
    flex: '1 1 300px',
    position: 'relative',
    minWidth: '300px'
  },
  searchIcon: {
    position: 'absolute',
    left: '1rem',
    top: '50%',
    transform: 'translateY(-50%)',
    color: '#64748b',
    pointerEvents: 'none'
  },
  searchInput: {
    width: '100%',
    padding: '0.875rem 1rem 0.875rem 3rem',
    border: '2px solid #e5e7eb',
    borderRadius: '12px',
    fontSize: '0.95rem',
    color: '#1a202c',
    background: '#f9fafb',
    transition: 'all 0.3s ease',
    outline: 'none'
  },
  filtersWrapper: {
    display: 'flex',
    gap: '1rem',
    flex: '1 1 auto',
    flexWrap: 'wrap'
  },
  filterGroup: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center'
  },
  filterIcon: {
    position: 'absolute',
    left: '1rem',
    color: '#64748b',
    pointerEvents: 'none',
    zIndex: 1
  },
  select: {
    padding: '0.875rem 1rem',
    paddingLeft: '2.5rem',
    border: '2px solid #e5e7eb',
    borderRadius: '12px',
    fontSize: '0.95rem',
    color: '#1a202c',
    background: '#f9fafb',
    minWidth: '180px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    fontWeight: '500',
    outline: 'none'
  },
  tableCard: {
    background: 'rgba(255, 255, 255, 0.98)',
    borderRadius: '16px',
    overflow: 'hidden',
    boxShadow: '0 4px 16px rgba(0, 0, 0, 0.12)',
    marginBottom: '2rem',
    maxWidth: '1400px',
    margin: '0 auto 2rem'
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '4rem',
    gap: '1.5rem'
  },
  loadingText: {
    color: '#64748b',
    fontSize: '1.125rem',
    fontWeight: '500',
    margin: 0
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '4rem 2rem',
    gap: '1rem'
  },
  emptyIcon: {
    color: '#cbd5e1',
    marginBottom: '1rem'
  },
  emptyText: {
    fontSize: '1.5rem',
    fontWeight: '700',
    color: '#1a202c',
    margin: 0
  },
  emptySubtext: {
    fontSize: '1rem',
    color: '#64748b',
    margin: 0
  },
  tableWrapper: {
    overflowX: 'auto'
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse'
  },
  th: {
    padding: '1.25rem 1.5rem',
    textAlign: 'left',
    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    color: '#ffffff',
    fontWeight: '700',
    fontSize: '0.875rem',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    whiteSpace: 'nowrap'
  },
  td: {
    padding: '1.25rem 1.5rem',
    borderBottom: '1px solid #e5e7eb',
    fontSize: '0.95rem'
  },
  actionButtons: {
    display: 'flex',
    gap: '0.5rem',
    justifyContent: 'flex-start'
  },
  pagination: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '1rem',
    padding: '1.75rem',
    background: 'rgba(255, 255, 255, 0.98)',
    borderRadius: '16px',
    boxShadow: '0 4px 16px rgba(0, 0, 0, 0.12)',
    maxWidth: '1400px',
    margin: '0 auto',
    flexWrap: 'wrap'
  },
  paginationInfo: {
    fontSize: '0.95rem',
    fontWeight: '600',
    color: '#64748b'
  },
  paginationPages: {
    display: 'flex',
    gap: '0.5rem'
  }
};

const cssStyles = `
@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

@keyframes slideInRight {
  from {
    transform: translateX(400px);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideUp {
  from {
    transform: translateY(50px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.spinning {
  animation: spin 1s linear infinite;
}

.notification {
  position: fixed;
  top: 2rem;
  right: 2rem;
  min-width: 320px;
  padding: 1.25rem 1.5rem;
  border-radius: 12px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
  z-index: 10000;
  animation: slideInRight 0.3s ease-out;
  backdrop-filter: blur(10px);
  color: white;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.notification.success {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
}

.notification.error {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
}

.notification.warning {
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
}

.btn-refresh:hover {
  background: rgba(255, 255, 255, 0.3);
  border-color: rgba(255, 255, 255, 0.5);
  transform: translateY(-2px);
}

.btn-refresh:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.stat-card {
  background: rgba(255, 255, 255, 0.98);
  border-radius: 16px;
  padding: 1.75rem;
  display: flex;
  align-items: center;
  gap: 1.5rem;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.stat-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 4px;
}

.stat-card.stat-total::before {
  background: linear-gradient(90deg, #3b82f6, #2563eb);
}

.stat-card.stat-validated::before {
  background: linear-gradient(90deg, #10b981, #059669);
}

.stat-card.stat-pending::before {
  background: linear-gradient(90deg, #f59e0b, #d97706);
}

.stat-card.stat-rejected::before {
  background: linear-gradient(90deg, #ef4444, #dc2626);
}

.stat-card.stat-amount::before {
  background: linear-gradient(90deg, #a855f7, #9333ea);
}

.stat-card.stat-validated-amount::before {
  background: linear-gradient(90deg, #10b981, #059669);
}

.stat-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
}

.stat-icon-wrapper {
  width: 60px;
  height: 60px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: white;
  box-shadow: 0 8px 24px rgba(99, 102, 241, 0.3);
}

.stat-card.stat-validated .stat-icon-wrapper {
  background: linear-gradient(135deg, #10b981, #059669);
  box-shadow: 0 8px 24px rgba(16, 185, 129, 0.3);
}

.stat-card.stat-pending .stat-icon-wrapper {
  background: linear-gradient(135deg, #f59e0b, #d97706);
  box-shadow: 0 8px 24px rgba(245, 158, 11, 0.3);
}

.stat-card.stat-rejected .stat-icon-wrapper {
  background: linear-gradient(135deg, #ef4444, #dc2626);
  box-shadow: 0 8px 24px rgba(239, 68, 68, 0.3);
}

.stat-card.stat-amount .stat-icon-wrapper,
.stat-card.stat-validated-amount .stat-icon-wrapper {
  background: linear-gradient(135deg, #a855f7, #9333ea);
  box-shadow: 0 8px 24px rgba(168, 85, 247, 0.3);
}

.stat-content {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.stat-value {
  font-size: 2rem;
  font-weight: 800;
  color: #1a202c;
  line-height: 1;
}

.stat-label {
  font-size: 0.875rem;
  color: #64748b;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

input:focus,
select:focus,
textarea:focus {
  border-color: #3b82f6 !important;
  background: white !important;
  box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1) !important;
}

.btn-export {
  padding: 0.875rem 1.75rem;
  background: linear-gradient(135deg, #a855f7, #3b82f6);
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  transition: all 0.3s ease;
  box-shadow: 0 4px 16px rgba(168, 85, 247, 0.3);
  white-space: nowrap;
}

.btn-export:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(168, 85, 247, 0.4);
}

.btn-export:active {
  transform: translateY(0);
}

.spinner {
  width: 50px;
  height: 50px;
  border: 4px solid #e5e7eb;
  border-top-color: #3b82f6;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.table-row {
  transition: all 0.2s ease;
}

.table-row:hover {
  background: #f9fafb;
}

.td-id {
  font-weight: 700;
  color: #3b82f6;
}

.td-name {
  font-weight: 600;
  color: #1a202c;
}

.td-nif {
  font-family: 'Courier New', monospace;
  color: #64748b;
  font-weight: 600;
  font-size: 0.9rem;
}

.td-amount {
  font-weight: 700;
  color: #a855f7;
  font-size: 1.05rem;
}

.td-date {
  color: #64748b;
  font-size: 0.875rem;
}

.type-badge {
  display: inline-block;
  padding: 0.4rem 1rem;
  background: linear-gradient(135deg, #3b82f6, #8b5cf6);
  color: white;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  box-shadow: 0 2px 8px rgba(59, 130, 246, 0.3);
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-size: 0.875rem;
  font-weight: 600;
  text-transform: capitalize;
}

.status-validated {
  background: linear-gradient(135deg, #d1fae5, #a7f3d0);
  color: #065f46;
}

.status-pending {
  background: linear-gradient(135deg, #fef3c7, #fde68a);
  color: #92400e;
}

.status-rejected {
  background: linear-gradient(135deg, #fee2e2, #fecaca);
  color: #991b1b;
}

.status-draft {
  background: linear-gradient(135deg, #e5e7eb, #d1d5db);
  color: #374151;
}

.status-review {
  background: linear-gradient(135deg, #ddd6fe, #c4b5fd);
  color: #5b21b6;
}

.action-btn {
  width: 40px;
  height: 40px;
  padding: 0;
  border: none;
  background: transparent;
  cursor: pointer;
  border-radius: 10px;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.action-btn:hover {
  transform: scale(1.1);
}

.action-btn:active {
  transform: scale(1.05);
}

.btn-view {
  color: #3b82f6;
  background: rgba(59, 130, 246, 0.1);
}

.btn-view:hover {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  color: white;
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
}

.btn-validate {
  color: #10b981;
  background: rgba(16, 185, 129, 0.1);
}

.btn-validate:hover {
  background: linear-gradient(135deg, #10b981, #059669);
  color: white;
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4);
}

.btn-reject {
  color: #ef4444;
  background: rgba(239, 68, 68, 0.1);
}

.btn-reject:hover {
  background: linear-gradient(135deg, #ef4444, #dc2626);
  color: white;
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.4);
}

.pagination-btn {
  padding: 0.75rem 1.5rem;
  border: 2px solid #e5e7eb;
  border-radius: 10px;
  background: white;
  color: #1a202c;
  cursor: pointer;
  font-size: 0.95rem;
  font-weight: 600;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.pagination-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: white;
  border-color: transparent;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
}

.pagination-btn:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.pagination-page {
  width: 42px;
  height: 42px;
  border: 2px solid #e5e7eb;
  border-radius: 10px;
  background: white;
  color: #1a202c;
  cursor: pointer;
  font-size: 0.95rem;
  font-weight: 600;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.pagination-page:hover {
  border-color: #6366f1;
  color: #6366f1;
}

.pagination-page.active {
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: white;
  border-color: transparent;
  box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  animation: fadeIn 0.3s ease;
  padding: 1rem;
}

.modal-content {
  background: white;
  border-radius: 20px;
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  animation: slideUp 0.3s ease;
}

.modal-header {
  padding: 2rem;
  border-bottom: 2px solid #e5e7eb;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: white;
  border-radius: 20px 20px 0 0;
}

.modal-header h2 {
  font-size: 1.5rem;
  font-weight: 700;
  margin: 0;
}

.modal-header-danger {
  background: linear-gradient(135deg, #ef4444, #dc2626);
}

.modal-close {
  background: rgba(255, 255, 255, 0.2);
  border: none;
  color: white;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.modal-close:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: rotate(90deg);
}

.modal-body {
  padding: 2rem;
}

.detail-row {
  margin-bottom: 1.75rem;
  padding-bottom: 1.75rem;
  border-bottom: 1px solid #e5e7eb;
}

.detail-row:last-child {
  border-bottom: none;
  margin-bottom: 0;
  padding-bottom: 0;
}

.detail-row label {
  display: block;
  font-size: 0.875rem;
  font-weight: 700;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 0.75rem;
}

.detail-row p {
  font-size: 1.125rem;
  color: #1a202c;
  font-weight: 600;
  margin: 0;
}

.nif-value {
  font-family: 'Courier New', monospace;
  background: #f9fafb;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  display: inline-block;
}

.amount-value {
  color: #a855f7;
  font-size: 1.75rem;
  font-weight: 800;
}

.warning-box {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  padding: 1.25rem;
  background: #fef3c7;
  border-left: 4px solid #f59e0b;
  border-radius: 8px;
  margin-bottom: 1.5rem;
  color: #92400e;
}

.warning-box p {
  margin: 0;
  font-weight: 600;
  flex: 1;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: block;
  font-size: 0.95rem;
  font-weight: 700;
  color: #1a202c;
  margin-bottom: 0.75rem;
}

.form-group textarea {
  width: 100%;
  padding: 1rem;
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  font-size: 1rem;
  color: #1a202c;
  font-family: inherit;
  resize: vertical;
  transition: all 0.3s ease;
  outline: none;
}

.modal-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  padding-top: 1.5rem;
  border-top: 2px solid #e5e7eb;
}

.btn-secondary {
  padding: 0.875rem 1.75rem;
  background: #e5e7eb;
  color: #1a202c;
  border: none;
  border-radius: 10px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-secondary:hover {
  background: #d1d5db;
  transform: translateY(-2px);
}

.btn-danger {
  padding: 0.875rem 1.75rem;
  background: linear-gradient(135deg, #ef4444, #dc2626);
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  transition: all 0.3s ease;
  box-shadow: 0 4px 16px rgba(239, 68, 68, 0.3);
}

.btn-danger:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(239, 68, 68, 0.4);
}

.btn-danger:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

@media (max-width: 1024px) {
  .stat-card {
    padding: 1.5rem;
  }
  
  .stat-icon-wrapper {
    width: 50px;
    height: 50px;
  }
  
  .stat-value {
    font-size: 1.5rem;
  }
}

@media (max-width: 768px) {
  .pagination-btn span {
    display: none;
  }
  
  .stat-label {
    font-size: 0.75rem;
  }
  
  table {
    font-size: 0.85rem;
  }
  
  .modal-content {
    width: 95%;
  }
  
  .action-btn {
    width: 36px;
    height: 36px;
  }
}
`;

export default DeclarationAdmin;