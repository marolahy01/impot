import React, { useState, useEffect } from 'react';
import { 
  FaUsers, 
  FaUserTie, 
  FaShieldAlt, 
  FaSearch, 
  FaEye, 
  FaEdit, 
  FaUserPlus,
  FaUserCheck,
  FaUserTimes,
  FaBan,
  FaUnlock,
  FaHistory,
  FaPhone,
  FaEnvelope,
  FaFileAlt,
  FaCreditCard,
  FaUserShield,
  FaKey,
  FaCheck,
  FaTimes,
  FaSpinner,
  FaSave
} from 'react-icons/fa';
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

  useEffect(() => {
    const fetchContribuables = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/auth/users`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
        setContribuables(response.data.data.filter(user => !user.isAdmin));
      } catch (error) {
        console.error('Erreur lors du chargement des contribuables:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchContribuables();
  }, []);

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
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedUser(null);
    setFormData({
      nif: '',
      nom: '',
      prenom: '',
      email: '',
      telephone: '',
      statut: 'Actif',
      balance: 0
    });
    setBalanceUpdate({ amount: '', action: 'add' });
  };

  const handleSaveUser = async () => {
    setLoading(true);
    try {
      if (modalType === 'add') {
        await axios.post(`${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/auth/user/register`, {
          ...formData,
          password: 'defaultPassword123', // Should be handled securely
          region: 'Unknown',
          district: 'Unknown'
        }, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
      } else if (modalType === 'edit') {
        await axios.put(`${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/auth/users/${selectedUser.id}`, formData, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
      } else if (modalType === 'balance') {
        await axios.post(`${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/payments/balance`, {
          userId: selectedUser.id,
          amount: parseFloat(balanceUpdate.amount),
          action: balanceUpdate.action,
          agent: 'Admin'
        }, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
      }
      handleCloseModal();
      // Refresh contribuables
      const response = await axios.get(`${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/auth/users`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setContribuables(response.data.data.filter(user => !user.isAdmin));
    } catch (error) {
      console.error('Erreur lors de l\'enregistrement:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredContribuables = contribuables.filter(user => 
    (user.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
     user.nif.includes(searchTerm)) &&
    (statusFilter ? user.statut === statusFilter : true) &&
    (roleFilter ? user.role === roleFilter : true)
  );

  const renderContribuablesTab = () => (
    <div className="contribuables-tab">
      <div className="tab-header">
        <h2>Contribuables</h2>
        <div className="tab-controls">
          <div className="search-bar">
            <FaSearch />
            <input
              type="text"
              placeholder="Rechercher par nom ou NIF..."
              value={searchTerm}
              onChange={handleSearch}
            />
          </div>
          <select value={statusFilter} onChange={handleStatusFilter}>
            <option value="">Tous les statuts</option>
            <option value="Actif">Actif</option>
            <option value="Suspendu">Suspendu</option>
            <option value="Bloqué">Bloqué</option>
          </select>
          <button className="add-user-btn" onClick={() => handleOpenModal('add')}>
            <FaUserPlus /> Ajouter un contribuable
          </button>
        </div>
      </div>
      <div className="table-container">
        {loading ? (
          <p>Chargement...</p>
        ) : (
          <table className="users-table">
            <thead>
              <tr>
                <th>NIF</th>
                <th>Nom</th>
                <th>Prénom</th>
                <th>Email</th>
                <th>Téléphone</th>
                <th>Solde (MGA)</th>
                <th>Statut</th>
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
                  <td>{user.balance.toFixed(2)}</td>
                  <td className={`status-${user.statut.toLowerCase()}`}>{user.statut}</td>
                  <td className="actions">
                    <button className="action-btn view" onClick={() => handleOpenModal('view', user)}>
                      <FaEye />
                    </button>
                    <button className="action-btn edit" onClick={() => handleOpenModal('edit', user)}>
                      <FaEdit />
                    </button>
                    <button className="action-btn balance" onClick={() => handleOpenModal('balance', user)}>
                      <FaCreditCard />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );

  const renderModal = () => {
    if (!showModal) return null;

    return (
      <div className="modal-overlay">
        <div className="modal-content">
          <h2>
            {modalType === 'add' && 'Ajouter un contribuable'}
            {modalType === 'edit' && 'Modifier le contribuable'}
            {modalType === 'view' && 'Détails du contribuable'}
            {modalType === 'balance' && 'Gérer le solde'}
          </h2>

          {modalType === 'balance' ? (
            <div className="modal-body">
              <div className="form-group">
                <label>Montant (MGA)</label>
                <input
                  type="number"
                  value={balanceUpdate.amount}
                  onChange={(e) => setBalanceUpdate({ ...balanceUpdate, amount: e.target.value })}
                  placeholder="Entrez le montant"
                />
              </div>
              <div className="form-group">
                <label>Action</label>
                <select
                  value={balanceUpdate.action}
                  onChange={(e) => setBalanceUpdate({ ...balanceUpdate, action: e.target.value })}
                >
                  <option value="add">Ajouter</option>
                  <option value="subtract">Retirer</option>
                </select>
              </div>
            </div>
          ) : (
            <div className="modal-body">
              <div className="form-group">
                <label>NIF</label>
                <input
                  type="text"
                  value={formData.nif}
                  onChange={(e) => setFormData({ ...formData, nif: e.target.value })}
                  disabled={modalType === 'view'}
                />
              </div>
              <div className="form-group">
                <label>Nom</label>
                <input
                  type="text"
                  value={formData.nom}
                  onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                  disabled={modalType === 'view'}
                />
              </div>
              <div className="form-group">
                <label>Prénom</label>
                <input
                  type="text"
                  value={formData.prenom}
                  onChange={(e) => setFormData({ ...formData, prenom: e.target.value })}
                  disabled={modalType === 'view'}
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  disabled={modalType === 'view'}
                />
              </div>
              <div className="form-group">
                <label>Téléphone</label>
                <input
                  type="text"
                  value={formData.telephone}
                  onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                  disabled={modalType === 'view'}
                />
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
                <input
                  type="text"
                  value={formData.balance.toFixed(2)}
                  disabled
                />
              </div>
            </div>
          )}

          <div className="modal-footer">
            <button className="btn-cancel" onClick={handleCloseModal}>
              Annuler
            </button>
            {modalType !== 'view' && (
              <button 
                className="btn-save" 
                onClick={handleSaveUser}
                disabled={loading}
              >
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
        <button 
          className={`tab-button ${activeTab === 'contribuables' ? 'active' : ''}`}
          onClick={() => setActiveTab('contribuables')}
        >
          <FaUsers />
          <span>Contribuables</span>
        </button>
        <button 
          className={`tab-button ${activeTab === 'internes' ? 'active' : ''}`}
          onClick={() => setActiveTab('internes')}
        >
          <FaUserTie />
          <span>Utilisateurs Internes</span>
        </button>
        <button 
          className={`tab-button ${activeTab === 'roles' ? 'active' : ''}`}
          onClick={() => setActiveTab('roles')}
        >
          <FaShieldAlt />
          <span>Rôles & Permissions</span>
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