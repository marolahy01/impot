import React, { useState, useEffect } from 'react';
import { 
  FaBell, 
  FaPaperPlane, 
  FaHistory, 
  FaUsers, 
  FaUser, 
  FaEnvelope, 
  FaSms, 
  FaMobileAlt,
  FaSearch,
  FaFilter,
  FaCalendarAlt,
  FaClock,
  FaExclamationTriangle,
  FaBullhorn,
  FaEye,
  FaRedo,
  FaTrash,
  FaEdit,
  FaSave,
  FaTimes,
  FaCheck,
  FaSpinner
} from 'react-icons/fa';
import './NotificationsAdmin.css';

const NotificationsAdmin = () => {
  const [activeTab, setActiveTab] = useState('envoyer');
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [canalFilter, setCanalFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  // État pour l'envoi de notifications
  const [notificationForm, setNotificationForm] = useState({
    destinataires: 'groupe', // 'groupe' ou 'individuel'
    groupe: 'tous', // 'tous', 'actifs', 'inactifs', 'specific'
    individuel: '',
    typeNotification: 'rappel', // 'rappel' ou 'alerte'
    canal: 'email', // 'email', 'sms', 'push'
    objet: '',
    contenu: '',
    envoi: 'immediat', // 'immediat' ou 'programme'
    dateEnvoi: '',
    heureEnvoi: ''
  });

  // Données mockées pour les contribuables
  const [contribuables] = useState([
    { nif: '123456789', nom: 'SARL TECH SOLUTIONS' },
    { nif: '987654321', nom: 'Jean RAKOTO' },
    { nif: '456789123', nom: 'SA COMMERCE PLUS' },
    { nif: '789123456', nom: 'Marie ANDRIANA' },
    { nif: '321654987', nom: 'SARL INNOVATION' }
  ]);

  // Historique des notifications
  const [historique, setHistorique] = useState([
    {
      id: 'NOTIF001',
      destinataires: 'Tous les contribuables actifs',
      typeNotification: 'Rappel',
      canal: 'Email',
      objet: 'Rappel - Échéance TVA du 20 Août',
      contenu: 'N\'oubliez pas de déposer votre déclaration TVA avant le 20 août 2024.',
      dateEnvoi: '2024-08-17 08:00:00',
      statut: 'Envoyé',
      nombreDestinataires: 1250,
      nombreEnvoyes: 1248,
      nombreEchecs: 2
    },
    {
      id: 'NOTIF002',
      destinataires: 'Jean RAKOTO (987654321)',
      typeNotification: 'Alerte',
      canal: 'SMS',
      objet: 'Maintenance système',
      contenu: 'Maintenance programmée ce soir de 22h à 2h. Système indisponible.',
      dateEnvoi: '2024-08-16 16:00:00',
      statut: 'Envoyé',
      nombreDestinataires: 1,
      nombreEnvoyes: 1,
      nombreEchecs: 0
    },
    {
      id: 'NOTIF003',
      destinataires: 'Contribuables inactifs',
      typeNotification: 'Rappel',
      canal: 'Push',
      objet: 'Réactivation de compte',
      contenu: 'Votre compte est inactif depuis plus de 6 mois. Veuillez vous reconnecter.',
      dateEnvoi: '2024-08-15 10:00:00',
      statut: 'En échec',
      nombreDestinataires: 340,
      nombreEnvoyes: 285,
      nombreEchecs: 55
    }
  ]);

  const handleFormChange = (field, value) => {
    setNotificationForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleEnvoyerNotification = async () => {
    setLoading(true);
    
    // Simulation d'envoi
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Ajouter à l'historique
    const nouvelleNotification = {
      id: `NOTIF${String(historique.length + 1).padStart(3, '0')}`,
      destinataires: notificationForm.destinataires === 'groupe' 
        ? getGroupeLabel(notificationForm.groupe)
        : getContribuableLabel(notificationForm.individuel),
      typeNotification: notificationForm.typeNotification === 'rappel' ? 'Rappel' : 'Alerte',
      canal: getCanalLabel(notificationForm.canal),
      objet: notificationForm.objet,
      contenu: notificationForm.contenu,
      dateEnvoi: notificationForm.envoi === 'immediat' 
        ? new Date().toISOString().slice(0, 19).replace('T', ' ')
        : `${notificationForm.dateEnvoi} ${notificationForm.heureEnvoi}:00`,
      statut: 'Envoyé',
      nombreDestinataires: Math.floor(Math.random() * 1000) + 100,
      nombreEnvoyes: Math.floor(Math.random() * 950) + 95,
      nombreEchecs: Math.floor(Math.random() * 50)
    };

    setHistorique(prev => [nouvelleNotification, ...prev]);
    
    // Réinitialiser le formulaire
    setNotificationForm({
      destinataires: 'groupe',
      groupe: 'tous',
      individuel: '',
      typeNotification: 'rappel',
      canal: 'email',
      objet: '',
      contenu: '',
      envoi: 'immediat',
      dateEnvoi: '',
      heureEnvoi: ''
    });
    
    setLoading(false);
    alert('Notification envoyée avec succès !');
  };

  const getGroupeLabel = (groupe) => {
    const labels = {
      'tous': 'Tous les contribuables',
      'actifs': 'Contribuables actifs',
      'inactifs': 'Contribuables inactifs',
      'specific': 'Groupe spécifique'
    };
    return labels[groupe] || groupe;
  };

  const getContribuableLabel = (nif) => {
    const contrib = contribuables.find(c => c.nif === nif);
    return contrib ? `${contrib.nom} (${contrib.nif})` : nif;
  };

  const getCanalLabel = (canal) => {
    const labels = {
      'email': 'Email',
      'sms': 'SMS',
      'push': 'Push'
    };
    return labels[canal] || canal;
  };

  const getStatusBadge = (statut) => {
    return (
      <span className={`status-badge ${statut === 'Envoyé' ? 'badge-success' : 'badge-danger'}`}>
        {statut === 'Envoyé' ? <FaCheck /> : <FaExclamationTriangle />}
        {statut}
      </span>
    );
  };

  const getCanalIcon = (canal) => {
    const icons = {
      'Email': <FaEnvelope />,
      'SMS': <FaSms />,
      'Push': <FaMobileAlt />
    };
    return icons[canal] || <FaBell />;
  };

  const getTypeIcon = (type) => {
    return type === 'Rappel' ? <FaClock /> : <FaExclamationTriangle />;
  };

  const filterHistorique = () => {
    return historique.filter(notif => {
      const matchesSearch = searchTerm === '' || 
        notif.destinataires.toLowerCase().includes(searchTerm.toLowerCase()) ||
        notif.objet.toLowerCase().includes(searchTerm.toLowerCase()) ||
        notif.contenu.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === '' || notif.statut === statusFilter;
      const matchesType = typeFilter === '' || notif.typeNotification === typeFilter;
      const matchesCanal = canalFilter === '' || notif.canal === canalFilter;
      
      return matchesSearch && matchesStatus && matchesType && matchesCanal;
    });
  };

  const relancerNotification = (id) => {
    setHistorique(prev => prev.map(notif => 
      notif.id === id 
        ? { ...notif, statut: 'Envoyé', dateEnvoi: new Date().toISOString().slice(0, 19).replace('T', ' ') }
        : notif
    ));
  };

  const renderEnvoyerTab = () => (
    <div className="envoyer-section">
      <div className="section-header">
        <h2><FaPaperPlane /> Envoyer une Notification</h2>
        <p>Communiquez directement avec les contribuables</p>
      </div>
      
      <div className="notification-form">
        <div className="form-grid">
          {/* Destinataires */}
          <div className="form-group span-2">
            <label className="form-label">
              <FaUsers /> Destinataires
            </label>
            <div className="radio-group">
              <label className="radio-label">
                <input
                  type="radio"
                  name="destinataires"
                  value="groupe"
                  checked={notificationForm.destinataires === 'groupe'}
                  onChange={(e) => handleFormChange('destinataires', e.target.value)}
                />
                <FaUsers /> Groupe de contribuables
              </label>
              <label className="radio-label">
                <input
                  type="radio"
                  name="destinataires"
                  value="individuel"
                  checked={notificationForm.destinataires === 'individuel'}
                  onChange={(e) => handleFormChange('destinataires', e.target.value)}
                />
                <FaUser /> Contribuable individuel
              </label>
            </div>
          </div>

          {/* Sélection du groupe */}
          {notificationForm.destinataires === 'groupe' && (
            <div className="form-group">
              <label className="form-label">Groupe cible</label>
              <select
                value={notificationForm.groupe}
                onChange={(e) => handleFormChange('groupe', e.target.value)}
                className="form-select"
                required
              >
                <option value="tous">Tous les contribuables</option>
                <option value="actifs">Contribuables actifs</option>
                <option value="inactifs">Contribuables inactifs</option>
                <option value="specific">Groupe spécifique</option>
              </select>
            </div>
          )}

          {/* Sélection individuelle */}
          {notificationForm.destinataires === 'individuel' && (
            <div className="form-group">
              <label className="form-label">Contribuable</label>
              <select
                value={notificationForm.individuel}
                onChange={(e) => handleFormChange('individuel', e.target.value)}
                className="form-select"
                required
              >
                <option value="">Sélectionner un contribuable</option>
                {contribuables.map(contrib => (
                  <option key={contrib.nif} value={contrib.nif}>
                    {contrib.nom} ({contrib.nif})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Type de notification */}
          <div className="form-group">
            <label className="form-label">Type de notification</label>
            <select
              value={notificationForm.typeNotification}
              onChange={(e) => handleFormChange('typeNotification', e.target.value)}
              className="form-select"
              required
            >
              <option value="rappel">🔔 Rappel d'échéance</option>
              <option value="alerte">⚠️ Alerte / Information</option>
            </select>
          </div>

          {/* Canal */}
          <div className="form-group">
            <label className="form-label">Canal de communication</label>
            <select
              value={notificationForm.canal}
              onChange={(e) => handleFormChange('canal', e.target.value)}
              className="form-select"
              required
            >
              <option value="email">📧 Email</option>
              <option value="sms">📱 SMS</option>
              <option value="push">🔔 Notification Push</option>
            </select>
          </div>

          {/* Objet */}
          <div className="form-group span-2">
            <label className="form-label">Objet du message</label>
            <input
              type="text"
              value={notificationForm.objet}
              onChange={(e) => handleFormChange('objet', e.target.value)}
              className="form-input"
              placeholder="Ex: Rappel - Échéance TVA du 20 Août"
              required
            />
          </div>

          {/* Contenu */}
          <div className="form-group span-2">
            <label className="form-label">Contenu du message</label>
            <textarea
              value={notificationForm.contenu}
              onChange={(e) => handleFormChange('contenu', e.target.value)}
              className="form-textarea"
              rows={4}
              placeholder="Rédigez votre message ici..."
              required
            />
          </div>

          {/* Mode d'envoi */}
          <div className="form-group span-2">
            <label className="form-label">Mode d'envoi</label>
            <div className="radio-group">
              <label className="radio-label">
                <input
                  type="radio"
                  name="envoi"
                  value="immediat"
                  checked={notificationForm.envoi === 'immediat'}
                  onChange={(e) => handleFormChange('envoi', e.target.value)}
                />
                <FaPaperPlane /> Envoi immédiat
              </label>
              <label className="radio-label">
                <input
                  type="radio"
                  name="envoi"
                  value="programme"
                  checked={notificationForm.envoi === 'programme'}
                  onChange={(e) => handleFormChange('envoi', e.target.value)}
                />
                <FaClock /> Envoi programmé
              </label>
            </div>
          </div>

          {/* Date et heure programmée */}
          {notificationForm.envoi === 'programme' && (
            <>
              <div className="form-group">
                <label className="form-label">Date d'envoi</label>
                <input
                  type="date"
                  value={notificationForm.dateEnvoi}
                  onChange={(e) => handleFormChange('dateEnvoi', e.target.value)}
                  className="form-input"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Heure d'envoi</label>
                <input
                  type="time"
                  value={notificationForm.heureEnvoi}
                  onChange={(e) => handleFormChange('heureEnvoi', e.target.value)}
                  className="form-input"
                  required
                />
              </div>
            </>
          )}
        </div>

        <div className="form-actions">
          <button 
            type="button" 
            className="btn-send"
            disabled={loading}
            onClick={handleEnvoyerNotification}
          >
            {loading ? (
              <>
                <FaSpinner className="spinner" /> Envoi en cours...
              </>
            ) : (
              <>
                <FaPaperPlane /> Envoyer la notification
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );

  const renderHistoriqueTab = () => (
    <div className="historique-section">
      <div className="section-header">
        <h2><FaHistory /> Historique des Notifications</h2>
        <p>Suivi de toutes les communications envoyées</p>
      </div>

      {/* Filtres */}
      <div className="filters-container">
        <div className="search-box">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Rechercher une notification..."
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
            <option value="Envoyé">Envoyé</option>
            <option value="En échec">En échec</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="filter-select"
          >
            <option value="">Tous les types</option>
            <option value="Rappel">Rappel</option>
            <option value="Alerte">Alerte</option>
          </select>

          <select
            value={canalFilter}
            onChange={(e) => setCanalFilter(e.target.value)}
            className="filter-select"
          >
            <option value="">Tous les canaux</option>
            <option value="Email">Email</option>
            <option value="SMS">SMS</option>
            <option value="Push">Push</option>
          </select>

          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="filter-date"
          />
        </div>
      </div>

      {/* Tableau de l'historique */}
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Type</th>
              <th>Canal</th>
              <th>Destinataires</th>
              <th>Objet</th>
              <th>Date d'envoi</th>
              <th>Envoyés</th>
              <th>Échecs</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filterHistorique().map(notif => (
              <tr key={notif.id}>
                <td>
                  <div className="type-cell">
                    {getTypeIcon(notif.typeNotification)}
                    <span className="type-badge">{notif.typeNotification}</span>
                  </div>
                </td>
                <td>
                  <div className="canal-cell">
                    {getCanalIcon(notif.canal)}
                    <span className="canal-badge">{notif.canal}</span>
                  </div>
                </td>
                <td className="destinataires-cell">{notif.destinataires}</td>
                <td className="objet-cell">{notif.objet}</td>
                <td>{new Date(notif.dateEnvoi).toLocaleString('fr-FR')}</td>
                <td className="text-center font-semibold text-green-600">
                  {notif.nombreEnvoyes}/{notif.nombreDestinataires}
                </td>
                <td className="text-center font-semibold text-red-600">
                  {notif.nombreEchecs}
                </td>
                <td>{getStatusBadge(notif.statut)}</td>
                <td>
                  <div className="action-buttons">
                    <button className="btn-action btn-view" title="Voir les détails">
                      <FaEye />
                    </button>
                    {notif.statut === 'En échec' && (
                      <button 
                        className="btn-action btn-retry" 
                        title="Relancer"
                        onClick={() => relancerNotification(notif.id)}
                      >
                        <FaRedo />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="notifications-admin">
      <div className="page-header">
        <h1 className="page-title">
          🔔 Notifications Admin → Utilisateurs
        </h1>
        <p className="page-description">
          Gestion des communications vers les contribuables
        </p>
      </div>

      {/* Onglets de navigation */}
      <div className="tabs-container">
        <button 
          className={`tab-button ${activeTab === 'envoyer' ? 'active' : ''}`}
          onClick={() => setActiveTab('envoyer')}
        >
          <FaPaperPlane />
          <span>Envoyer Notification</span>
        </button>
        <button 
          className={`tab-button ${activeTab === 'historique' ? 'active' : ''}`}
          onClick={() => setActiveTab('historique')}
        >
          <FaHistory />
          <span>Historique</span>
        </button>
      </div>

      {/* Contenu des onglets */}
      <div className="tab-content">
        {activeTab === 'envoyer' && renderEnvoyerTab()}
        {activeTab === 'historique' && renderHistoriqueTab()}
      </div>
    </div>
  );
};

export default NotificationsAdmin;