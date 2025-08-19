import React, { useState } from 'react';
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
import './UtilisateursAdmin.css';

const UtilisateursAdmin = () => {
  const [activeTab, setActiveTab] = useState('contribuables');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState(''); // 'add', 'edit', 'view', 'permissions'
  const [selectedUser, setSelectedUser] = useState(null);
  const [loading, setLoading] = useState(false);

  // Données mockées - Contribuables
  const [contribuables, setContribuables] = useState([
    {
      id: '1',
      nif: '123456789',
      nom: 'Jean RAKOTO',
      prenom: 'Jean',
      email: 'jean.rakoto@email.mg',
      telephone: '+261 32 12 345 67',
      statut: 'Actif',
      derniereConnexion: '2024-08-18 14:30:00',
      dateInscription: '2023-05-15',
      nombreDeclarations: 12,
      nombrePaiements: 10,
      montantTotal: 15000000
    },
    {
      id: '2',
      nif: '987654321',
      nom: 'Marie ANDRIANA',
      prenom: 'Marie',
      email: 'marie.andriana@email.mg',
      telephone: '+261 33 98 765 43',
      statut: 'Suspendu',
      derniereConnexion: '2024-08-10 09:15:00',
      dateInscription: '2023-03-20',
      nombreDeclarations: 8,
      nombrePaiements: 6,
      montantTotal: 8500000
    },
    {
      id: '3',
      nif: '456789123',
      nom: 'SARL TECH SOLUTIONS',
      prenom: '',
      email: 'contact@techsolutions.mg',
      telephone: '+261 20 22 123 45',
      statut: 'Bloqué',
      derniereConnexion: '2024-07-25 16:45:00',
      dateInscription: '2022-11-10',
      nombreDeclarations: 24,
      nombrePaiements: 20,
      montantTotal: 45000000
    }
  ]);

  // Données mockées - Utilisateurs internes
  const [utilisateursInternes, setUtilisateursInternes] = useState([
    {
      id: '1',
      nom: 'Hery RANDRIA',
      prenom: 'Hery',
      email: 'hery.randria@dgi.mg',
      telephone: '+261 32 11 111 11',
      role: 'Agent DRO',
      statut: 'Actif',
      dateCreation: '2023-01-15',
      derniereConnexion: '2024-08-18 15:20:00',
      nombreActions: 156,
      permissions: ['consulter_declarations', 'valider_declarations', 'gerer_paiements', 'support']
    },
    {
      id: '2',
      nom: 'Soa RAKOTOBE',
      prenom: 'Soa',
      email: 'soa.rakotobe@dgi.mg',
      telephone: '+261 33 22 222 22',
      role: 'Administrateur',
      statut: 'Actif',
      dateCreation: '2022-08-10',
      derniereConnexion: '2024-08-18 16:45:00',
      nombreActions: 324,
      permissions: ['toutes_permissions']
    },
    {
      id: '3',
      nom: 'Ravo ANDRIAMASIMANANA',
      prenom: 'Ravo',
      email: 'ravo.andria@dgi.mg',
      telephone: '+261 34 33 333 33',
      role: 'Agent DRO',
      statut: 'Inactif',
      dateCreation: '2023-06-20',
      derniereConnexion: '2024-08-01 10:30:00',
      nombreActions: 89,
      permissions: ['consulter_declarations', 'support']
    }
  ]);

  // Définition des rôles et permissions
  const rolesPermissions = [
    {
      id: '1',
      nom: 'Agent DRO',
      description: 'Agent responsable du suivi des déclarations et paiements',
      permissions: [
        'consulter_declarations',
        'valider_declarations',
        'gerer_paiements',
        'support',
        'consulter_historique'
      ],
      couleur: '#3b82f6'
    },
    {
      id: '2',
      nom: 'Administrateur',
      description: 'Accès complet au système',
      permissions: ['toutes_permissions'],
      couleur: '#ef4444'
    },
    {
      id: '3',
      nom: 'Superviseur',
      description: 'Supervision des agents et validation avancée',
      permissions: [
        'consulter_declarations',
        'valider_declarations',
        'gerer_paiements',
        'support',
        'consulter_historique',
        'gerer_agents',
        'rapports_avances'
      ],
      couleur: '#10b981'
    }
  ];

  const [permissionsDisponibles] = useState([
    { id: 'consulter_declarations', nom: 'Consulter les déclarations' },
    { id: 'valider_declarations', nom: 'Valider les déclarations' },
    { id: 'gerer_paiements', nom: 'Gérer les paiements' },
    { id: 'support', nom: 'Support client' },
    { id: 'consulter_historique', nom: 'Consulter l\'historique' },
    { id: 'gerer_agents', nom: 'Gérer les agents' },
    { id: 'rapports_avances', nom: 'Rapports avancés' },
    { id: 'gerer_notifications', nom: 'Gérer les notifications' },
    { id: 'parametres_systeme', nom: 'Paramètres système' },
    { id: 'toutes_permissions', nom: 'Toutes les permissions' }
  ]);

  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
    role: '',
    permissions: [],
    statut: 'Actif'
  });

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
      'Actif': 'badge-success',
      'Suspendu': 'badge-warning',
      'Bloqué': 'badge-danger',
      'Inactif': 'badge-secondary'
    };
    
    return (
      <span className={`status-badge ${statusClasses[statut] || 'badge-default'}`}>
        {statut}
      </span>
    );
  };

  const getRoleBadge = (role) => {
    const roleColors = {
      'Agent DRO': '#3b82f6',
      'Administrateur': '#ef4444',
      'Superviseur': '#10b981'
    };
    
    return (
      <span 
        className="role-badge" 
        style={{ backgroundColor: roleColors[role] || '#64748b' }}
      >
        {role}
      </span>
    );
  };

  const filterContribuables = () => {
    return contribuables.filter(contrib => {
      const matchesSearch = searchTerm === '' || 
        contrib.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contrib.nif.includes(searchTerm) ||
        contrib.email.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === '' || contrib.statut === statusFilter;
      
      return matchesSearch && matchesStatus;
    });
  };

  const filterUtilisateursInternes = () => {
    return utilisateursInternes.filter(user => {
      const matchesSearch = searchTerm === '' || 
        user.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === '' || user.statut === statusFilter;
      const matchesRole = roleFilter === '' || user.role === roleFilter;
      
      return matchesSearch && matchesStatus && matchesRole;
    });
  };

  const handleOpenModal = (type, user = null) => {
    setModalType(type);
    setSelectedUser(user);
    if (user) {
      setFormData({
        nom: user.nom || '',
        prenom: user.prenom || '',
        email: user.email || '',
        telephone: user.telephone || '',
        role: user.role || '',
        permissions: user.permissions || [],
        statut: user.statut || 'Actif'
      });
    } else {
      setFormData({
        nom: '',
        prenom: '',
        email: '',
        telephone: '',
        role: '',
        permissions: [],
        statut: 'Actif'
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedUser(null);
    setModalType('');
    setFormData({
      nom: '',
      prenom: '',
      email: '',
      telephone: '',
      role: '',
      permissions: [],
      statut: 'Actif'
    });
  };

  const handleSaveUser = async () => {
    setLoading(true);
    
    // Simulation de sauvegarde
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    if (modalType === 'add') {
      const newUser = {
        id: String(utilisateursInternes.length + 1),
        ...formData,
        dateCreation: new Date().toISOString().split('T')[0],
        derniereConnexion: '',
        nombreActions: 0
      };
      setUtilisateursInternes(prev => [...prev, newUser]);
    } else if (modalType === 'edit') {
      setUtilisateursInternes(prev => prev.map(user => 
        user.id === selectedUser.id ? { ...user, ...formData } : user
      ));
    }
    
    setLoading(false);
    handleCloseModal();
  };

  const toggleUserStatus = (userId, currentStatus) => {
    const newStatus = currentStatus === 'Actif' ? 'Inactif' : 'Actif';
    setUtilisateursInternes(prev => prev.map(user => 
      user.id === userId ? { ...user, statut: newStatus } : user
    ));
  };

  const toggleContribuableStatus = (userId, currentStatus) => {
    let newStatus;
    if (currentStatus === 'Actif') newStatus = 'Suspendu';
    else if (currentStatus === 'Suspendu') newStatus = 'Bloqué';
    else newStatus = 'Actif';
    
    setContribuables(prev => prev.map(contrib => 
      contrib.id === userId ? { ...contrib, statut: newStatus } : contrib
    ));
  };

  const renderContribuablesTab = () => (
    <div className="contribuables-section">
      <div className="section-header">
        <h2><FaUsers /> Liste des Contribuables</h2>
        <p>Visualisation et suivi de tous les contribuables</p>
      </div>

      {/* Filtres */}
      <div className="filters-container">
        <div className="search-box">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Rechercher par nom, NIF ou email..."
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
            <option value="Actif">Actif</option>
            <option value="Suspendu">Suspendu</option>
            <option value="Bloqué">Bloqué</option>
          </select>
        </div>
      </div>

      {/* Statistiques rapides */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon stat-primary">
            <FaUserCheck />
          </div>
          <div className="stat-content">
            <div className="stat-number">{contribuables.filter(c => c.statut === 'Actif').length}</div>
            <div className="stat-label">Contribuables Actifs</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon stat-warning">
            <FaUserTimes />
          </div>
          <div className="stat-content">
            <div className="stat-number">{contribuables.filter(c => c.statut === 'Suspendu').length}</div>
            <div className="stat-label">Comptes Suspendus</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon stat-danger">
            <FaBan />
          </div>
          <div className="stat-content">
            <div className="stat-number">{contribuables.filter(c => c.statut === 'Bloqué').length}</div>
            <div className="stat-label">Comptes Bloqués</div>
          </div>
        </div>
      </div>

      {/* Tableau */}
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>NIF</th>
              <th>Nom/Raison Sociale</th>
              <th>Contact</th>
              <th>Statut</th>
              <th>Dernière Connexion</th>
              <th>Déclarations</th>
              <th>Paiements</th>
              <th>Montant Total</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filterContribuables().map(contrib => (
              <tr key={contrib.id}>
                <td className="font-mono font-semibold">{contrib.nif}</td>
                <td>
                  <div className="user-info">
                    <div className="user-name">{contrib.nom}</div>
                    {contrib.prenom && <div className="user-detail">{contrib.prenom}</div>}
                  </div>
                </td>
                <td>
                  <div className="contact-info">
                    <div className="contact-item">
                      <FaEnvelope /> {contrib.email}
                    </div>
                    <div className="contact-item">
                      <FaPhone /> {contrib.telephone}
                    </div>
                  </div>
                </td>
                <td>{getStatusBadge(contrib.statut)}</td>
                <td>{formatDateTime(contrib.derniereConnexion)}</td>
                <td className="text-center">
                  <span className="metric-badge metric-info">
                    <FaFileAlt /> {contrib.nombreDeclarations}
                  </span>
                </td>
                <td className="text-center">
                  <span className="metric-badge metric-success">
                    <FaCreditCard /> {contrib.nombrePaiements}
                  </span>
                </td>
                <td className="text-right font-semibold text-green-600">
                  {formatCurrency(contrib.montantTotal)}
                </td>
                <td>
                  <div className="action-buttons">
                    <button 
                      className="btn-action btn-view" 
                      title="Voir les détails"
                      onClick={() => handleOpenModal('view', contrib)}
                    >
                      <FaEye />
                    </button>
                    <button 
                      className="btn-action btn-edit" 
                      title="Modifier le statut"
                      onClick={() => toggleContribuableStatus(contrib.id, contrib.statut)}
                    >
                      {contrib.statut === 'Actif' ? <FaBan /> : <FaUnlock />}
                    </button>
                    <button 
                      className="btn-action btn-history" 
                      title="Historique"
                    >
                      <FaHistory />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderUtilisateursInternesTab = () => (
    <div className="utilisateurs-internes-section">
      <div className="section-header">
        <h2><FaUserTie /> Gestion des Profils Internes</h2>
        <p>Gestion des utilisateurs administratifs</p>
        <button 
          className="btn-add-user"
          onClick={() => handleOpenModal('add')}
        >
          <FaUserPlus /> Ajouter un utilisateur
        </button>
      </div>

      {/* Filtres */}
      <div className="filters-container">
        <div className="search-box">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Rechercher par nom ou email..."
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
            <option value="Actif">Actif</option>
            <option value="Inactif">Inactif</option>
          </select>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="filter-select"
          >
            <option value="">Tous les rôles</option>
            {rolesPermissions.map(role => (
              <option key={role.id} value={role.nom}>{role.nom}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Tableau */}
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Nom Complet</th>
              <th>Contact</th>
              <th>Rôle</th>
              <th>Statut</th>
              <th>Date Création</th>
              <th>Dernière Connexion</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filterUtilisateursInternes().map(user => (
              <tr key={user.id}>
                <td>
                  <div className="user-info">
                    <div className="user-name">{user.nom} {user.prenom}</div>
                    <div className="user-detail">ID: {user.id}</div>
                  </div>
                </td>
                <td>
                  <div className="contact-info">
                    <div className="contact-item">
                      <FaEnvelope /> {user.email}
                    </div>
                    <div className="contact-item">
                      <FaPhone /> {user.telephone}
                    </div>
                  </div>
                </td>
                <td>{getRoleBadge(user.role)}</td>
                <td>{getStatusBadge(user.statut)}</td>
                <td>{new Date(user.dateCreation).toLocaleDateString('fr-FR')}</td>
                <td>{user.derniereConnexion ? formatDateTime(user.derniereConnexion) : 'Jamais'}</td>
                <td>
                  <div className="action-buttons">
                    <button 
                      className="btn-action btn-view" 
                      title="Voir les détails"
                      onClick={() => handleOpenModal('view', user)}
                    >
                      <FaEye />
                    </button>
                    <button 
                      className="btn-action btn-edit" 
                      title="Modifier"
                      onClick={() => handleOpenModal('edit', user)}
                    >
                      <FaEdit />
                    </button>
                    <button 
                      className={`btn-action ${user.statut === 'Actif' ? 'btn-disable' : 'btn-enable'}`}
                      title={user.statut === 'Actif' ? 'Désactiver' : 'Activer'}
                      onClick={() => toggleUserStatus(user.id, user.statut)}
                    >
                      {user.statut === 'Actif' ? <FaUserTimes /> : <FaUserCheck />}
                    </button>
                    <button 
                      className="btn-action btn-permissions" 
                      title="Gérer les permissions"
                      onClick={() => handleOpenModal('permissions', user)}
                    >
                      <FaKey />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderRolesPermissionsTab = () => (
    <div className="roles-permissions-section">
      <div className="section-header">
        <h2><FaShieldAlt /> Rôles & Permissions</h2>
        <p>Définition des droits et contrôle d'accès</p>
      </div>

      <div className="roles-grid">
        {rolesPermissions.map(role => (
          <div key={role.id} className="role-card">
            <div className="role-header">
              <div className="role-title" style={{ color: role.couleur }}>
                <FaUserShield /> {role.nom}
              </div>
              <button className="btn-edit-role">
                <FaEdit />
              </button>
            </div>
            <p className="role-description">{role.description}</p>
            <div className="permissions-list">
              <h4>Permissions :</h4>
              {role.permissions.includes('toutes_permissions') ? (
                <span className="permission-item all-permissions">
                  <FaCheck /> Toutes les permissions
                </span>
              ) : (
                role.permissions.map(permId => {
                  const perm = permissionsDisponibles.find(p => p.id === permId);
                  return perm ? (
                    <span key={permId} className="permission-item">
                      <FaCheck /> {perm.nom}
                    </span>
                  ) : null;
                })
              )}
            </div>
            <div className="role-stats">
              Utilisateurs avec ce rôle : {utilisateursInternes.filter(u => u.role === role.nom).length}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderModal = () => {
    if (!showModal) return null;

    return (
      <div className="modal-overlay" onClick={handleCloseModal}>
        <div className="modal-content" onClick={e => e.stopPropagation()}>
          <div className="modal-header">
            <h3>
              {modalType === 'add' && 'Ajouter un utilisateur'}
              {modalType === 'edit' && 'Modifier l\'utilisateur'}
              {modalType === 'view' && 'Détails de l\'utilisateur'}
              {modalType === 'permissions' && 'Gérer les permissions'}
            </h3>
            <button className="btn-close" onClick={handleCloseModal}>
              <FaTimes />
            </button>
          </div>
          
          <div className="modal-body">
            {modalType === 'view' ? (
              <div className="user-details">
                {selectedUser && (
                  <>
                    <div className="detail-row">
                      <strong>Nom :</strong> {selectedUser.nom} {selectedUser.prenom}
                    </div>
                    <div className="detail-row">
                      <strong>Email :</strong> {selectedUser.email}
                    </div>
                    <div className="detail-row">
                      <strong>Téléphone :</strong> {selectedUser.telephone}
                    </div>
                    {selectedUser.role && (
                      <div className="detail-row">
                        <strong>Rôle :</strong> {getRoleBadge(selectedUser.role)}
                      </div>
                    )}
                    <div className="detail-row">
                      <strong>Statut :</strong> {getStatusBadge(selectedUser.statut)}
                    </div>
                    {selectedUser.nif && (
                      <div className="detail-row">
                        <strong>NIF :</strong> {selectedUser.nif}
                      </div>
                    )}
                  </>
                )}
              </div>
            ) : (
              <div className="form-grid">
                <div className="form-group">
                  <label>Nom</label>
                  <input
                    type="text"
                    value={formData.nom}
                    onChange={(e) => setFormData({...formData, nom: e.target.value})}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label>Prénom</label>
                  <input
                    type="text"
                    value={formData.prenom}
                    onChange={(e) => setFormData({...formData, prenom: e.target.value})}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label>Téléphone</label>
                  <input
                    type="tel"
                    value={formData.telephone}
                    onChange={(e) => setFormData({...formData, telephone: e.target.value})}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label>Rôle</label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({...formData, role: e.target.value})}
                    className="form-select"
                  >
                    <option value="">Sélectionner un rôle</option>
                    {rolesPermissions.map(role => (
                      <option key={role.id} value={role.nom}>{role.nom}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Statut</label>
                  <select
                    value={formData.statut}
                    onChange={(e) => setFormData({...formData, statut: e.target.value})}
                    className="form-select"
                  >
                    <option value="Actif">Actif</option>
                    <option value="Inactif">Inactif</option>
                  </select>
                </div>
              </div>
            )}
          </div>
          
          {modalType !== 'view' && (
            <div className="modal-footer">
              <button className="btn-cancel" onClick={handleCloseModal}>
                Annuler
              </button>
              <button 
                className="btn-save" 
                onClick={handleSaveUser}
                disabled={loading}
              >
                {loading ? <FaSpinner className="spinner" /> : <FaSave />}
                {loading ? 'Enregistrement...' : 'Enregistrer'}
              </button>
            </div>
          )}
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

      {/* Onglets de navigation */}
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

      {/* Contenu des onglets */}
      <div className="tab-content">
        {activeTab === 'contribuables' && renderContribuablesTab()}
        {activeTab === 'internes' && renderUtilisateursInternesTab()}
        {activeTab === 'roles' && renderRolesPermissionsTab()}
      </div>

      {/* Modal */}
      {renderModal()}
    </div>
  );
};

export default UtilisateursAdmin;