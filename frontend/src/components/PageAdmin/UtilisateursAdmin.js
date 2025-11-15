import React, { useState, useEffect } from 'react';
import { FaUsers, FaSearch, FaEye, FaEdit, FaUserPlus, FaCreditCard, FaTrashAlt, FaSpinner, FaSave, FaTimes, FaSync, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';
import axios from 'axios';

const UtilisateursAdmin = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [contribuables, setContribuables] = useState([]);
  const [notification, setNotification] = useState({ show: false, type: '', message: '' });
  
  const [formData, setFormData] = useState({
    nif: '', nom: '', prenoms: '', email: '', telephone: '', statut: 'Actif', balance: 0
  });
  
  const [balanceUpdate, setBalanceUpdate] = useState({ 
    amount: '', action: 'add', password: '' 
  });
  
  const [errors, setErrors] = useState({});

  const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';
  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchContribuables();
  }, []);

  const showNotification = (type, message) => {
    setNotification({ show: true, type, message });
    setTimeout(() => setNotification({ show: false, type: '', message: '' }), 5000);
  };

  const fetchContribuables = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/api/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const users = response.data.data
        ?.filter(user => !user.isAdmin)
        .map(user => ({
          ...user,
          nif: user.nif || 'N/A',
          nom: user.nom || 'N/A',
          prenoms: user.prenoms || 'N/A',
          email: user.email || 'N/A',
          telephone: user.telephone || 'N/A',
          statut: user.statut || 'Inconnu',
          balance: user.balance || 0
        })) || [];
      
      setContribuables(users);
    } catch (error) {
      console.error('Erreur chargement:', error);
      showNotification('error', error.response?.data?.message || 'Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.nif || !/^\d{10}$/.test(formData.nif)) {
      newErrors.nif = 'NIF doit contenir 10 chiffres';
    }
    if (!formData.nom || formData.nom.trim().length < 2) {
      newErrors.nom = 'Nom requis (min 2 caractères)';
    }
    if (!formData.prenoms || formData.prenoms.trim().length < 2) {
      newErrors.prenoms = 'Prénom requis (min 2 caractères)';
    }
    if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Email invalide';
    }
    if (!formData.telephone || !/^\+?[\d\s-]{10,}$/.test(formData.telephone.replace(/\s/g, ''))) {
      newErrors.telephone = 'Téléphone invalide';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveUser = async () => {
    if (!validateForm()) return;
    
    try {
      setActionLoading(true);
      const payload = {
        nif: formData.nif,
        nom: formData.nom.trim(),
        prenoms: formData.prenoms.trim(),
        email: formData.email,
        telephone: formData.telephone,
        statut: formData.statut
      };

      if (modalType === 'create') {
        payload.password = 'Default123!';
        await axios.post(
          `${API_BASE_URL}/api/auth/register-user`, 
          payload, 
          { headers: { Authorization: `Bearer ${token}` } }
        );
        showNotification('success', '✓ Utilisateur créé avec succès');
      } else if (modalType === 'edit') {
        await axios.patch(
          `${API_BASE_URL}/api/users/${selectedUser.id}`, 
          payload, 
          { headers: { Authorization: `Bearer ${token}` } }
        );
        showNotification('success', '✓ Utilisateur mis à jour');
      }
      
      fetchContribuables();
      handleCloseModal();
    } catch (error) {
      console.error('Erreur sauvegarde:', error);
      showNotification('error', error.response?.data?.message || 'Erreur lors de l\'enregistrement');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('⚠️ Voulez-vous vraiment supprimer cet utilisateur ?')) return;
    
    try {
      setActionLoading(true);
      await axios.delete(
        `${API_BASE_URL}/api/users/${userId}`, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
      showNotification('success', '✓ Utilisateur supprimé');
      fetchContribuables();
    } catch (error) {
      showNotification('error', error.response?.data?.message || 'Erreur lors de la suppression');
    } finally {
      setActionLoading(false);
    }
  };

  const handleBalanceUpdate = async () => {
    try {
      setActionLoading(true);
      const amount = parseFloat(balanceUpdate.amount);
      
      if (isNaN(amount) || amount <= 0) {
        setErrors({ balanceUpdate: 'Montant invalide' });
        return;
      }

      if (!balanceUpdate.password) {
        setErrors({ balanceUpdate: 'Mot de passe requis' });
        return;
      }

      const payload = { 
        amount, 
        action: balanceUpdate.action,
        password: balanceUpdate.password
      };
      
      await axios.post(
        `${API_BASE_URL}/api/users/${selectedUser.id}/balance`, 
        payload, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      showNotification('success', '✓ Solde mis à jour');
      fetchContribuables();
      handleCloseModal();
    } catch (error) {
      showNotification('error', error.response?.data?.message || 'Erreur mise à jour solde');
    } finally {
      setActionLoading(false);
    }
  };

  const handleOpenModal = (type, user = null) => {
    setModalType(type);
    setSelectedUser(user);
    
    if (type === 'create') {
      setFormData({ nif: '', nom: '', prenoms: '', email: '', telephone: '', statut: 'Actif', balance: 0 });
    } else if (user) {
      setFormData({
        nif: user.nif || '', nom: user.nom || '', prenoms: user.prenoms || '',
        email: user.email || '', telephone: user.telephone || '',
        statut: user.statut || 'Actif', balance: user.balance || 0
      });
    }
    
    setBalanceUpdate({ amount: '', action: 'add', password: '' });
    setErrors({});
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setModalType('');
    setSelectedUser(null);
    setErrors({});
  };

  const filteredContribuables = contribuables.filter(user => {
    const searchLower = searchTerm.toLowerCase();
    return (
      (user.nom?.toLowerCase().includes(searchLower) ||
       user.prenoms?.toLowerCase().includes(searchLower) ||
       user.nif?.includes(searchTerm) ||
       user.email?.toLowerCase().includes(searchLower)) &&
      (statusFilter ? user.statut === statusFilter : true)
    );
  });

  const getStatusColor = (statut) => {
    const map = {
      'Actif': '#10b981', 'Suspendu': '#f59e0b', 
      'Bloqué': '#ef4444', 'Inconnu': '#64748b'
    };
    return map[statut] || '#64748b';
  };

  const styles = {
    container: {
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '20px',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    },
    notification: {
      position: 'fixed',
      top: '20px',
      right: '20px',
      padding: '16px 24px',
      borderRadius: '12px',
      boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      zIndex: 9999,
      fontWeight: '600',
      fontSize: '14px',
      animation: 'slideIn 0.3s ease'
    },
    notificationSuccess: {
      background: '#10b981',
      color: '#fff'
    },
    notificationError: {
      background: '#ef4444',
      color: '#fff'
    },
    sectionHeader: {
      background: 'rgba(255, 255, 255, 0.1)',
      backdropFilter: 'blur(20px)',
      border: '1px solid rgba(255, 255, 255, 0.2)',
      borderRadius: '20px',
      padding: '30px',
      marginBottom: '30px',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
    },
    headerContent: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: '20px'
    },
    headerTitle: {
      display: 'flex',
      alignItems: 'center',
      gap: '15px',
      color: '#fff'
    },
    iconWrapper: {
      width: '60px',
      height: '60px',
      background: 'linear-gradient(135deg, #667eea, #764ba2)',
      borderRadius: '15px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '24px'
    },
    title: {
      margin: '0',
      fontSize: '28px',
      fontWeight: '700'
    },
    subtitle: {
      margin: '0',
      fontSize: '16px',
      opacity: 0.8
    },
    headerActions: {
      display: 'flex',
      gap: '15px',
      alignItems: 'center'
    },
    buttonBase: {
      padding: '12px 24px',
      border: 'none',
      borderRadius: '12px',
      fontWeight: '600',
      fontSize: '14px',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    btnRefresh: {
      background: 'rgba(255, 255, 255, 0.2)',
      color: '#fff',
      border: '1px solid rgba(255, 255, 255, 0.3)'
    },
    btnAdd: {
      background: 'linear-gradient(135deg, #10b981, #667eea)',
      color: '#fff',
      boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)'
    },
    filtersContainer: {
      display: 'flex',
      gap: '20px',
      marginBottom: '30px',
      flexWrap: 'wrap'
    },
    searchBox: {
      position: 'relative',
      flex: 1,
      minWidth: '250px'
    },
    searchInput: {
      width: '100%',
      padding: '15px 20px 15px 50px',
      background: 'rgba(255, 255, 255, 0.1)',
      border: '1px solid rgba(255, 255, 255, 0.2)',
      borderRadius: '12px',
      color: '#fff',
      fontSize: '14px',
      backdropFilter: 'blur(10px)',
      transition: 'all 0.3s ease'
    },
    searchIcon: {
      position: 'absolute',
      left: '20px',
      top: '50%',
      transform: 'translateY(-50%)',
      color: 'rgba(255, 255, 255, 0.6)'
    },
    tableContainer: {
      background: 'rgba(255, 255, 255, 0.95)',
      borderRadius: '20px',
      padding: '30px',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
      backdropFilter: 'blur(20px)',
      overflowX: 'auto'
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse'
    },
    tableHeader: {
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: '#fff',
      padding: '20px',
      textAlign: 'left',
      fontWeight: '600',
      fontSize: '14px',
      textTransform: 'uppercase',
      letterSpacing: '0.5px'
    },
    tableCell: {
      padding: '20px',
      borderBottom: '1px solid rgba(0, 0, 0, 0.05)',
      color: '#333',
      fontSize: '14px'
    },
    statusBadge: {
      padding: '8px 16px',
      borderRadius: '20px',
      fontSize: '12px',
      fontWeight: '600',
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
      display: 'inline-block',
      border: '2px solid'
    },
    actionButtons: {
      display: 'flex',
      gap: '10px',
      justifyContent: 'center'
    },
    actionBtn: {
      width: '42px',
      height: '42px',
      border: 'none',
      borderRadius: '12px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      fontSize: '16px',
      color: '#fff',
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
    },
    modalOverlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.7)',
      backdropFilter: 'blur(10px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '20px'
    },
    modalContent: {
      background: '#fff',
      borderRadius: '20px',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
      width: '100%',
      maxWidth: '600px',
      maxHeight: '90vh',
      overflowY: 'auto'
    },
    modalHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '30px',
      borderBottom: '1px solid rgba(0, 0, 0, 0.1)'
    },
    modalTitle: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      margin: 0,
      fontSize: '24px',
      fontWeight: '700',
      color: '#333'
    },
    closeBtn: {
      background: 'none',
      border: 'none',
      fontSize: '20px',
      cursor: 'pointer',
      padding: '8px',
      borderRadius: '8px',
      transition: 'all 0.3s ease',
      color: '#666'
    },
    modalBody: {
      padding: '30px'
    },
    formGrid: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '20px'
    },
    formGroup: {
      display: 'flex',
      flexDirection: 'column'
    },
    formGroupFull: {
      gridColumn: '1 / -1'
    },
    label: {
      marginBottom: '8px',
      fontWeight: '600',
      color: '#333',
      fontSize: '14px'
    },
    input: {
      padding: '15px',
      border: '2px solid #e2e8f0',
      borderRadius: '12px',
      fontSize: '14px',
      transition: 'all 0.3s ease',
      background: '#fff'
    },
    inputError: {
      borderColor: '#ef4444',
      boxShadow: '0 0 0 3px rgba(239, 68, 68, 0.1)'
    },
    errorMessage: {
      color: '#ef4444',
      fontSize: '12px',
      marginTop: '5px',
      fontWeight: '500'
    },
    modalFooter: {
      display: 'flex',
      gap: '15px',
      justifyContent: 'flex-end',
      padding: '30px',
      borderTop: '1px solid rgba(0, 0, 0, 0.1)'
    },
    btnCancel: {
      background: 'rgba(0, 0, 0, 0.05)',
      color: '#333',
      border: '1px solid rgba(0, 0, 0, 0.1)'
    },
    btnSave: {
      background: 'linear-gradient(135deg, #10b981, #059669)',
      color: '#fff',
      boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)'
    },
    loadingState: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '60px 20px',
      textAlign: 'center',
      background: 'rgba(255, 255, 255, 0.95)',
      borderRadius: '20px',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
      color: '#333'
    }
  };

  return (
    <div style={styles.container}>
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        button:hover:not(:disabled) {
          transform: translateY(-2px);
          filter: brightness(1.1);
        }
        button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        input:focus, select:focus {
          outline: none;
          border-color: #667eea !important;
          box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1) !important;
        }
        tr:hover {
          background: rgba(102, 126, 234, 0.05);
        }
        .action-btn-view:hover { background: #2563eb !important; transform: translateY(-2px) scale(1.05); }
        .action-btn-edit:hover { background: #5b21b6 !important; transform: translateY(-2px) scale(1.05); }
        .action-btn-balance:hover { background: #6d28d9 !important; transform: translateY(-2px) scale(1.05); }
        .action-btn-delete:hover { background: #dc2626 !important; transform: translateY(-2px) scale(1.05); }
      `}</style>

      {notification.show && (
        <div style={{
          ...styles.notification,
          ...(notification.type === 'success' ? styles.notificationSuccess : styles.notificationError)
        }}>
          {notification.type === 'success' ? <FaCheckCircle /> : <FaExclamationTriangle />}
          <span>{notification.message}</span>
        </div>
      )}

      <div style={styles.sectionHeader}>
        <div style={styles.headerContent}>
          <div style={styles.headerTitle}>
            <div style={styles.iconWrapper}>
              <FaUsers />
            </div>
            <div>
              <h2 style={styles.title}>Gestion des Contribuables</h2>
              <p style={styles.subtitle}>Administration des comptes contribuables</p>
            </div>
          </div>
          <div style={styles.headerActions}>
            <button 
              style={{...styles.buttonBase, ...styles.btnRefresh}}
              onClick={fetchContribuables}
              disabled={loading}
              title="Actualiser"
            >
              <FaSync style={{animation: loading ? 'spin 1s linear infinite' : ''}} />
            </button>
            <button 
              style={{...styles.buttonBase, ...styles.btnAdd}}
              onClick={() => handleOpenModal('create')}
            >
              <FaUserPlus /> Nouveau Contribuable
            </button>
          </div>
        </div>
      </div>

      <div style={styles.filtersContainer}>
        <div style={styles.searchBox}>
          <FaSearch style={styles.searchIcon} />
          <input
            style={styles.searchInput}
            type="text"
            placeholder="Rechercher par nom, prénom, NIF, email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div style={styles.searchBox}>
          <select 
            style={{...styles.searchInput, paddingLeft: '20px'}}
            value={statusFilter} 
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">Tous les statuts</option>
            <option value="Actif">Actif</option>
            <option value="Suspendu">Suspendu</option>
            <option value="Bloqué">Bloqué</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div style={styles.loadingState}>
          <FaSpinner style={{fontSize: '48px', animation: 'spin 1s linear infinite', marginBottom: '20px'}} />
          <span>Chargement des contribuables...</span>
        </div>
      ) : filteredContribuables.length === 0 ? (
        <div style={styles.loadingState}>
          <FaUsers style={{fontSize: '64px', marginBottom: '20px', opacity: 0.5}} />
          <h3>Aucun contribuable trouvé</h3>
          <p>Aucun résultat ne correspond à vos critères.</p>
        </div>
      ) : (
        <div style={styles.tableContainer}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.tableHeader}>NIF</th>
                <th style={styles.tableHeader}>Nom</th>
                <th style={styles.tableHeader}>Prénom</th>
                <th style={styles.tableHeader}>Email</th>
                <th style={styles.tableHeader}>Téléphone</th>
                <th style={styles.tableHeader}>Statut</th>
                <th style={styles.tableHeader}>Solde (MGA)</th>
                <th style={styles.tableHeader}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredContribuables.map(user => (
                <tr key={user.id}>
                  <td style={styles.tableCell}>{user.nif}</td>
                  <td style={styles.tableCell}>{user.nom}</td>
                  <td style={styles.tableCell}>{user.prenoms}</td>
                  <td style={styles.tableCell}>{user.email}</td>
                  <td style={styles.tableCell}>{user.telephone}</td>
                  <td style={styles.tableCell}>
                    <span style={{
                      ...styles.statusBadge,
                      color: getStatusColor(user.statut),
                      borderColor: getStatusColor(user.statut),
                      background: `${getStatusColor(user.statut)}10`
                    }}>
                      {user.statut}
                    </span>
                  </td>
                  <td style={{...styles.tableCell, fontWeight: '600', color: user.balance > 0 ? '#10b981' : '#999'}}>
                    {user.balance?.toLocaleString('fr-MG', { minimumFractionDigits: 2 })} MGA
                  </td>
                  <td style={styles.tableCell}>
                    <div style={styles.actionButtons}>
                      <button 
                        className="action-btn-view"
                        style={{...styles.actionBtn, background: '#3b82f6'}}
                        onClick={() => handleOpenModal('view', user)} 
                        title="Voir"
                      >
                        <FaEye />
                      </button>
                      <button 
                        className="action-btn-edit"
                        style={{...styles.actionBtn, background: '#7c3aed'}}
                        onClick={() => handleOpenModal('edit', user)} 
                        title="Modifier"
                      >
                        <FaEdit />
                      </button>
                      <button 
                        className="action-btn-balance"
                        style={{...styles.actionBtn, background: '#8b5cf6'}}
                        onClick={() => handleOpenModal('balance', user)} 
                        title="Gérer solde"
                      >
                        <FaCreditCard />
                      </button>
                      <button 
                        className="action-btn-delete"
                        style={{...styles.actionBtn, background: '#ef4444'}}
                        onClick={() => handleDeleteUser(user.id)} 
                        title="Supprimer"
                        disabled={actionLoading}
                      >
                        <FaTrashAlt />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div style={styles.modalOverlay} onClick={handleCloseModal}>
          <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>
                {modalType === 'view' && <><FaEye /> Détails du Contribuable</>}
                {modalType === 'edit' && <><FaEdit /> Modifier le Contribuable</>}
                {modalType === 'create' && <><FaUserPlus /> Nouveau Contribuable</>}
                {modalType === 'balance' && <><FaCreditCard /> Gestion du Solde</>}
              </h2>
              <button style={styles.closeBtn} onClick={handleCloseModal}>
                <FaTimes />
              </button>
            </div>

            <div style={styles.modalBody}>
              {modalType === 'balance' ? (
                <div style={{...styles.formGrid, gridTemplateColumns: '1fr'}}>
                  <div style={{...styles.formGroup, ...styles.formGroupFull}}>
                    <label style={styles.label}>Contribuable</label>
                    <input
                      style={{...styles.input, background: '#f8fafc'}}
                      type="text"
                      value={`${selectedUser?.nom || ''} ${selectedUser?.prenoms || ''}`}
                      disabled
                    />
                  </div>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>Action</label>
                    <select 
                      style={styles.input}
                      value={balanceUpdate.action} 
                      onChange={(e) => setBalanceUpdate({ ...balanceUpdate, action: e.target.value })}
                    >
                      <option value="add">➕ Ajouter</option>
                      <option value="subtract">➖ Soustraire</option>
                    </select>
                  </div>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>Montant (MGA) *</label>
                    <input
                      style={{...styles.input, ...(errors.balanceUpdate ? styles.inputError : {})}}
                      type="number"
                      value={balanceUpdate.amount}
                      onChange={(e) => setBalanceUpdate({ ...balanceUpdate, amount: e.target.value })}
                      placeholder="0.00"
                      min="0"
                      step="0.01"
                    />
                    {errors.balanceUpdate && <span style={styles.errorMessage}>{errors.balanceUpdate}</span>}
                  </div>
                  <div style={{...styles.formGroup, ...styles.formGroupFull}}>
                    <label style={styles.label}>Mot de passe admin *</label>
                    <input
                      style={styles.input}
                      type="password"
                      value={balanceUpdate.password}
                      onChange={(e) => setBalanceUpdate({ ...balanceUpdate, password: e.target.value })}
                      placeholder="Votre mot de passe"
                    />
                  </div>
                  <div style={{...styles.formGroup, ...styles.formGroupFull}}>
                    <label style={styles.label}>Solde actuel</label>
                    <input
                      style={{...styles.input, background: 'linear-gradient(135deg, #f0f9ff, #e0f2fe)', borderColor: '#bae6fd', color: '#667eea', fontWeight: '600'}}
                      type="text"
                      value={`${selectedUser?.balance?.toLocaleString('fr-MG', { minimumFractionDigits: 2 }) || '0.00'} MGA`}
                      disabled
                    />
                  </div>
                </div>
              ) : (
                <div style={styles.formGrid}>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>NIF *</label>
                    <input
                      style={{...styles.input, ...(errors.nif ? styles.inputError : {})}}
                      type="text"
                      value={formData.nif}
                      onChange={(e) => setFormData({ ...formData, nif: e.target.value.replace(/\D/g, '') })}
                      disabled={modalType === 'view' || modalType === 'edit'}
                      placeholder="1234567890"
                      maxLength="10"
                    />
                    {errors.nif && <span style={styles.errorMessage}>{errors.nif}</span>}
                  </div>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>Nom *</label>
                    <input
                      style={{...styles.input, ...(errors.nom ? styles.inputError : {})}}
                      type="text"
                      value={formData.nom}
                      onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                      disabled={modalType === 'view'}
                    />
                    {errors.nom && <span style={styles.errorMessage}>{errors.nom}</span>}
                  </div>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>Prénom(s) *</label>
                    <input
                      style={{...styles.input, ...(errors.prenoms ? styles.inputError : {})}}
                      type="text"
                      value={formData.prenoms}
                      onChange={(e) => setFormData({ ...formData, prenoms: e.target.value })}
                      disabled={modalType === 'view'}
                    />
                    {errors.prenoms && <span style={styles.errorMessage}>{errors.prenoms}</span>}
                  </div>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>Email *</label>
                    <input
                      style={{...styles.input, ...(errors.email ? styles.inputError : {})}}
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      disabled={modalType === 'view'}
                    />
                    {errors.email && <span style={styles.errorMessage}>{errors.email}</span>}
                  </div>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>Téléphone *</label>
                    <input
                      style={{...styles.input, ...(errors.telephone ? styles.inputError : {})}}
                      type="text"
                      value={formData.telephone}
                      onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                      disabled={modalType === 'view'}
                    />
                    {errors.telephone && <span style={styles.errorMessage}>{errors.telephone}</span>}
                  </div>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>Statut</label>
                    <select
                      style={styles.input}
                      value={formData.statut}
                      onChange={(e) => setFormData({ ...formData, statut: e.target.value })}
                      disabled={modalType === 'view'}
                    >
                      <option value="Actif">Actif</option>
                      <option value="Suspendu">Suspendu</option>
                      <option value="Bloqué">Bloqué</option>
                    </select>
                  </div>
                  <div style={{...styles.formGroup, ...styles.formGroupFull}}>
                    <label style={styles.label}>Solde actuel (MGA)</label>
                    <input 
                      style={{...styles.input, background: 'linear-gradient(135deg, #f0f9ff, #e0f2fe)', borderColor: '#bae6fd', color: '#667eea', fontWeight: '600'}}
                      type="text" 
                      value={`${formData.balance?.toLocaleString('fr-MG', { minimumFractionDigits: 2 }) || '0.00'} MGA`} 
                      disabled 
                    />
                  </div>
                </div>
              )}
            </div>

            <div style={styles.modalFooter}>
              <button 
                style={{...styles.buttonBase, ...styles.btnCancel}}
                onClick={handleCloseModal}
              >
                <FaTimes /> {modalType === 'view' ? 'Fermer' : 'Annuler'}
              </button>
              {modalType !== 'view' && (
                <button 
                  style={{...styles.buttonBase, ...styles.btnSave}}
                  onClick={modalType === 'balance' ? handleBalanceUpdate : handleSaveUser} 
                  disabled={actionLoading}
                >
                  {actionLoading ? (
                    <>
                      <FaSpinner style={{animation: 'spin 1s linear infinite'}} />
                      Traitement...
                    </>
                  ) : (
                    <>
                      <FaSave />
                      {modalType === 'balance' ? 'Mettre à jour' : 'Enregistrer'}
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UtilisateursAdmin;