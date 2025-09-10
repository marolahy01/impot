import React, { useState, useEffect } from 'react';
import { FaUsers, FaSearch, FaEye, FaEdit, FaUserPlus, FaCreditCard, FaUserTimes, FaSpinner, FaSave, FaTimes } from 'react-icons/fa';
import axios from 'axios';
import './UtilisateursAdmin.css';

const UtilisateursAdmin = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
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
      const response = await axios.get(`${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/users`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      // Normalize data to ensure statut and other fields have defaults
      const users = response.data.data
        .filter(user => !user.isAdmin)
        .map(user => ({
          ...user,
          nif: user.nif || '',
          nom: user.nom || '',
          prenoms: user.prenoms || '',
          email: user.email || '',
          telephone: user.telephone || '',
          statut: user.statut || 'Inconnu',
          balance: user.balance || 0
        }));
      setContribuables(users);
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
        password: modalType === 'create' ? 'default123' : undefined
      };
      if (modalType === 'create') {
        await axios.post(`${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/auth/user/register`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
        alert('Utilisateur créé avec succès');
      } else if (modalType === 'edit') {
        await axios.put(`${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/users/${selectedUser.id}`, payload, {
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
      await axios.delete(`${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/users/${userId}`, {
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
      const payload = { 
        userId: selectedUser.id, 
        amount, 
        action: balanceUpdate.action, 
        agent: 'admin' 
      };
      await axios.post(`${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/payments/balance`, payload, {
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

  const handleOpenModal = (type, user = null) => {
    setModalType(type);
    setSelectedUser(user);
    if (type === 'create') {
      setFormData({
        nif: '',
        nom: '',
        prenom: '',
        email: '',
        telephone: '',
        statut: 'Actif',
        balance: 0
      });
    } else if (user) {
      setFormData({
        nif: user.nif || '',
        nom: user.nom || '',
        prenom: user.prenoms || '',
        email: user.email || '',
        telephone: user.telephone || '',
        statut: user.statut || 'Inconnu',
        balance: user.balance || 0
      });
    }
    setBalanceUpdate({ amount: '', action: 'add' });
    setErrors({});
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setModalType('');
    setSelectedUser(null);
    setErrors({});
  };

  const filteredContribuables = contribuables.filter(user =>
    (user.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
     user.prenoms?.toLowerCase().includes(searchTerm.toLowerCase()) ||
     user.nif?.includes(searchTerm) ||
     user.email?.toLowerCase().includes(searchTerm.toLowerCase())) &&
    (statusFilter ? user.statut === statusFilter : true)
  );

  const renderContribuablesTab = () => {
    return (
      <div className="contribuables-tab">
        <div className="section-header">
          <h2><FaUsers /> Contribuables</h2>
          <p>Gestion des contribuables</p>
          <button className="btn-add-user" onClick={() => handleOpenModal('create')}>
            <FaUserPlus /> Ajouter Contribuable
          </button>
        </div>
        <div className="filters-container">
          <div className="search-box">
            <FaSearch className="search-icon" />
            <input
              className="search-input"
              type="text"
              placeholder="Rechercher par nom, NIF, email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="filter-group">
            <select className="filter-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="">Tous Statuts</option>
              <option value="Actif">Actif</option>
              <option value="Suspendu">Suspendu</option>
              <option value="Bloqué">Bloqué</option>
              <option value="Inconnu">Inconnu</option>
            </select>
          </div>
        </div>
        {loading ? (
          <div className="loading">
            <FaSpinner className="spinner" /> Chargement...
          </div>
        ) : filteredContribuables.length === 0 ? (
          <div className="no-data">Aucun contribuable trouvé</div>
        ) : (
          <div className="table-container">
            <table className="data-table">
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
                    <td>{user.nif || '-'}</td>
                    <td>{user.nom || '-'}</td>
                    <td>{user.prenoms || '-'}</td>
                    <td>{user.email || '-'}</td>
                    <td>{user.telephone || '-'}</td>
                    <td>
                      <span className={`status-badge ${user.statut ? user.statut.toLowerCase() : 'inconnu'}`}>
                        {user.statut || 'Inconnu'}
                      </span>
                    </td>
                    <td>{user.balance?.toFixed(2) || '0.00'}</td>
                    <td className="action-buttons">
                      <button className="action-btn view" onClick={() => handleOpenModal('view', user)}>
                        <FaEye />
                      </button>
                      <button className="action-btn edit" onClick={() => handleOpenModal('edit', user)}>
                        <FaEdit />
                      </button>
                      <button className="action-btn balance" onClick={() => handleOpenModal('balance', user)}>
                        <FaCreditCard />
                      </button>
                      <button className="action-btn delete" onClick={() => handleDeleteUser(user.id)}>
                        <FaUserTimes />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  };

  const renderModal = () => {
    if (!showModal) return null;
    return (
      <div className="modal-overlay">
        <div className="modal-content">
          <div className="modal-header">
            <h2>
              {modalType === 'view' && 'Détails du Contribuable'}
              {modalType === 'edit' && 'Modifier Contribuable'}
              {modalType === 'create' && 'Ajouter Contribuable'}
              {modalType === 'balance' && 'Mettre à jour le Solde'}
            </h2>
            <button className="close-btn" onClick={handleCloseModal}>
              <FaTimes />
            </button>
          </div>
          <div className="modal-body">
            {modalType === 'balance' ? (
              <div className="form-grid">
                <div className="form-group">
                  <label>Montant</label>
                  <input
                    type="number"
                    value={balanceUpdate.amount}
                    onChange={(e) => setBalanceUpdate({ ...balanceUpdate, amount: e.target.value })}
                    placeholder="Entrez le montant"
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
              <div className="form-grid">
                <div className="form-group">
                  <label>NIF</label>
                  <input
                    type="text"
                    value={formData.nif}
                    onChange={(e) => setFormData({ ...formData, nif: e.target.value })}
                    disabled={modalType === 'view' || modalType === 'edit'}
                    placeholder="12 chiffres"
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
                    placeholder="Nom"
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
                    placeholder="Prénom"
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
                    placeholder="email@exemple.com"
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
                    placeholder="+261..."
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
                    <option value="Inconnu">Inconnu</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Solde (MGA)</label>
                  <input type="text" value={formData.balance.toFixed(2)} disabled />
                </div>
              </div>
            )}
          </div>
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
          <FaUsers /> Gestion des Contribuables
        </h1>
        <p className="page-description">
          Administration des comptes contribuables
        </p>
      </div>
      <div className="tab-content">
        {renderContribuablesTab()}
      </div>
      {renderModal()}
    </div>
  );
};

export default UtilisateursAdmin;