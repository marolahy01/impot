import React, { useState, useEffect } from 'react';
import { FaUsers, FaUserTie, FaShieldAlt, FaSearch, FaEye, FaEdit, FaUserPlus, FaCreditCard, FaUserTimes, FaSpinner, FaSave } from 'react-icons/fa';
import axios from 'axios';
import './UtilisateursAdmin.css';

const UtilisateursAdmin = () => {
  const [activeTab, setActiveTab] = useState('contribuables');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [contribuables, setContribuables] = useState([]);
  const [formData, setFormData] = useState({
    nif: '',
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
    statut: 'Actif',
    balance: 0
  });
  const [balanceUpdate, setBalanceUpdate] = useState({ amount: '', action: 'add' });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchContribuables();
  }, []);

  const fetchContribuables = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/auth/users`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setContribuables(response.data.data.filter(user => !user.isAdmin));
    } catch (error) {
      console.error('Erreur lors du chargement des contribuables:', error);
      alert(error.response?.data?.message || 'Erreur lors du chargement des contribuables');
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.nif || !/^\d{12}$/.test(formData.nif)) {
      newErrors.nif = 'NIF doit être 12 chiffres';
    }
    if (!formData.nom) newErrors.nom = 'Nom requis';
    if (!formData.prenom) newErrors.prenom = 'Prénom requis';
    if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Email invalide';
    }
    if (!formData.telephone || !/^\+?[\d\s-]{10,}$/.test(formData.telephone)) {
      newErrors.telephone = 'Téléphone invalide';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveUser = async () => {
    if (!validateForm()) return;
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const payload = {
        nif: formData.nif,
        nom: formData.nom,
        prenoms: formData.prenom,
        email: formData.email,
        telephone: formData.telephone,
        statut: formData.statut,
        password: modalType === 'create' ? 'default123' : undefined // Default password for new users
      };
      if (modalType === 'create') {
        await axios.post(`${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/auth/user/register`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
        alert('Utilisateur créé avec succès');
      } else if (modalType === 'edit') {
        await axios.put(`${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/auth/users/${selectedUser.id}`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
        alert('Utilisateur mis à jour avec succès');
      }
      fetchContribuables();
      handleCloseModal();
    } catch (error) {
      alert(error.response?.data?.message || 'Erreur lors de l\'enregistrement de l\'utilisateur');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Voulez-vous vraiment supprimer cet utilisateur ?')) return;
    try {
      setLoading(true);
      await axios.delete(`${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/auth/users/${userId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      alert('Utilisateur supprimé avec succès');
      fetchContribuables();
    } catch (error) {
      alert(error.response?.data?.message || 'Erreur lors de la suppression de l\'utilisateur');
    } finally {
      setLoading(false);
    }
  };

  const handleBalanceUpdate = async () => {
    try {
      setLoading(true);
      const amount = parseFloat(balanceUpdate.amount);
      if (isNaN(amount) || amount <= 0) {
        setErrors({ balanceUpdate: 'Montant invalide' });
        return;
      }
      const payload = { amount, action: balanceUpdate.action };
      await axios.post(`${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/auth/users/${selectedUser.id}/balance`, payload, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      alert('Solde mis à jour avec succès');
      fetchContribuables();
      handleCloseModal();
    } catch (error) {
      setErrors({ balanceUpdate: error.response?.data?.message || 'Erreur lors de la mise à jour du solde' });
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleStatusFilter = (e) => {
    setStatusFilter(e.target.value);
  };

  const handleRoleFilter = (e) => {
    setRoleFilter(e.target.value);
  };

  const handleOpenModal = (type, user = null) => {
    setModalType(type);
    setSelectedUser(user);
    if (user && type !== 'balance') {
      setFormData({
        nif: user.nif || '',
        nom: user.nom || '',
        prenom: user.prenoms || '',
        email: user.email || '',
        telephone: user.telephone || '',
        statut: user.statut || 'Actif',
        balance: user.balance || 0
      });
    } else if (type === 'balance') {
      setBalanceUpdate({ amount: '', action: 'add' });
    }
    setErrors({});
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setModalType('');
    setSelectedUser(null);
    setFormData({ nif: '', nom: '', prenom: '', email: '', telephone: '', statut: 'Actif', balance: 0 });
    setBalanceUpdate({ amount: '', action: 'add' });
    setErrors({});
  };

  const filteredContribuables = contribuables.filter(user => {
    const matchesSearch = !searchTerm || 
      user.nif?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.prenoms?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !statusFilter || user.statut === statusFilter;
    const matchesRole = !roleFilter || (roleFilter === 'client' && !user.isAdmin) || (roleFilter === 'admin' && user.isAdmin);
    return matchesSearch && matchesStatus && matchesRole;
  });

  const renderContribuablesTab = () => (
    <div className="tab-pane">
      <div className="controls">
        <div className="search-bar">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Rechercher par NIF, nom, prénom ou email"
            value={searchTerm}
            onChange={handleSearch}
          />
        </div>
        <div className="filters">
          <select value={statusFilter} onChange={handleStatusFilter}>
            <option value="">Tous statuts</option>
            <option value="Actif">Actif</option>
            <option value="Suspendu">Suspendu</option>
            <option value="Bloqué">Bloqué</option>
          </select>
          <select value={roleFilter} onChange={handleRoleFilter}>
            <option value="">Tous rôles</option>
            <option value="client">Contribuables</option>
            <option value="admin">Administrateurs</option>
          </select>
          <button className="add-user-btn" onClick={() => handleOpenModal('create')}>
            <FaUserPlus /> Ajouter un contribuable
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loading">Chargement...</div>
      ) : (
        <div className="table-container">
          <table className="users-table">
            <thead>
              <tr>
                <th>NIF</th>
                <th>Nom</th>
                <th>Prénom</th>
                <th>Email</th>
                <th>Téléphone</th>
                <th>Statut</th>
                <th>Solde (MGA)</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredContribuables.map(user => (
                <tr key={user.id}>
                  <td>{user.nif}</td>
                  <td>{user.nom}</td>
                  <td>{user.prenoms}</td>
                  <td>{user.email}</td>
                  <td>{user.telephone}</td>
                  <td>
                    <span className={`status-badge ${user.statut?.toLowerCase()}`}>
                      {user.statut}
                    </span>
                  </td>
                  <td>{user.balance?.toFixed(2)} MGA</td>
                  <td>
                    <div className="action-buttons">
                      <button className="action-btn view" title="Voir" onClick={() => handleOpenModal('view', user)}>
                        <FaEye />
                      </button>
                      <button className="action-btn edit" title="Modifier" onClick={() => handleOpenModal('edit', user)}>
                        <FaEdit />
                      </button>
                      <button className="action-btn balance" title="Gérer solde" onClick={() => handleOpenModal('balance', user)}>
                        <FaCreditCard />
                      </button>
                      <button className="action-btn delete" title="Supprimer" onClick={() => handleDeleteUser(user.id)}>
                        <FaUserTimes />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  const renderModal = () => {
    if (!showModal) return null;
    return (
      <div className="modal-overlay">
        <div className="modal">
          <h2>
            {modalType === 'view' ? 'Détails du contribuable' :
             modalType === 'edit' ? 'Modifier le contribuable' :
             modalType === 'create' ? 'Nouveau contribuable' :
             'Gérer le solde'}
          </h2>
          {modalType === 'balance' ? (
            <div className="modal-content">
              <div className="form-group">
                <label>Montant (MGA)</label>
                <input
                  type="number"
                  value={balanceUpdate.amount}
                  onChange={(e) => setBalanceUpdate({ ...balanceUpdate, amount: e.target.value })}
                  placeholder="0.00"
                />
                {errors.balanceUpdate && <span className="error">{errors.balanceUpdate}</span>}
              </div>
              <div className="form-group">
                <label>Action</label>
                <select value={balanceUpdate.action} onChange={(e) => setBalanceUpdate({ ...balanceUpdate, action: e.target.value })}>
                  <option value="add">Ajouter</option>
                  <option value="subtract">Soustraire</option>
                </select>
              </div>
            </div>
          ) : (
            <div className="modal-content">
              <div className="form-group">
                <label>NIF</label>
                <input
                  type="text"
                  value={formData.nif}
                  onChange={(e) => setFormData({ ...formData, nif: e.target.value })}
                  disabled={modalType === 'view' || modalType === 'edit'}
                />
                {errors.nif && <span className="error">{errors.nif}</span>}
              </div>
              <div className="form-group">
                <label>Nom</label>
                <input
                  type="text"
                  value={formData.nom}
                  onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                  disabled={modalType === 'view'}
                />
                {errors.nom && <span className="error">{errors.nom}</span>}
              </div>
              <div className="form-group">
                <label>Prénom</label>
                <input
                  type="text"
                  value={formData.prenom}
                  onChange={(e) => setFormData({ ...formData, prenom: e.target.value })}
                  disabled={modalType === 'view'}
                />
                {errors.prenom && <span className="error">{errors.prenom}</span>}
              </div>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  disabled={modalType === 'view'}
                />
                {errors.email && <span className="error">{errors.email}</span>}
              </div>
              <div className="form-group">
                <label>Téléphone</label>
                <input
                  type="text"
                  value={formData.telephone}
                  onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                  disabled={modalType === 'view'}
                />
                {errors.telephone && <span className="error">{errors.telephone}</span>}
              </div>
              <div className="form-group">
                <label>Statut</label>
                <select
                  value={formData.statut}
                  onChange={(e) => setFormData({ ...formData, statut: e.target.value })}
                  disabled={modalType === 'view'}
                >
                  <option value="Actif">Actif</option>
                  <option value="Suspendu">Suspendu</option>
                  <option value="Bloqué">Bloqué</option>
                </select>
              </div>
              <div className="form-group">
                <label>Solde (MGA)</label>
                <input type="text" value={formData.balance.toFixed(2)} disabled />
              </div>
            </div>
          )}
          <div className="modal-footer">
            <button className="btn-cancel" onClick={handleCloseModal}>
              Annuler
            </button>
            {modalType !== 'view' && (
              <button className="btn-save" onClick={modalType === 'balance' ? handleBalanceUpdate : handleSaveUser} disabled={loading}>
                {loading ? <FaSpinner className="spinner" /> : <FaSave />}
                {loading ? 'Enregistrement...' : 'Enregistrer'}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="utilisateurs-admin">
      <div className="page-header">
        <h1 className="page-title">
          👥 Utilisateurs - Vue Administrateur
        </h1>
        <p className="page-description">
          Gestion des contribuables et utilisateurs internes
        </p>
      </div>
      <div className="tabs-container">
        <button className={`tab-button ${activeTab === 'contribuables' ? 'active' : ''}`} onClick={() => setActiveTab('contribuables')}>
          <FaUsers /> <span>Contribuables</span>
        </button>
        <button className={`tab-button ${activeTab === 'internes' ? 'active' : ''}`} onClick={() => setActiveTab('internes')}>
          <FaUserTie /> <span>Utilisateurs Internes</span>
        </button>
        <button className={`tab-button ${activeTab === 'roles' ? 'active' : ''}`} onClick={() => setActiveTab('roles')}>
          <FaShieldAlt /> <span>Rôles & Permissions</span>
        </button>
      </div>
      <div className="tab-content">
        {activeTab === 'contribuables' && renderContribuablesTab()}
      </div>
      {renderModal()}
    </div>
  );
};

export default UtilisateursAdmin;