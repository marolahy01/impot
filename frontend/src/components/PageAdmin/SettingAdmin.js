import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { FaCog, FaUser, FaShieldAlt, FaEdit, FaCamera, FaSave, FaKey, FaMobileAlt, FaEye, FaEyeSlash, FaTrash, FaGlobe, FaClock, FaPercent, FaLock } from 'react-icons/fa';
import './SettingAdmin.css';

const SettingAdmin = () => {
  const [activeTab, setActiveTab] = useState('system');
  const [isEditing, setIsEditing] = useState(false);
  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false
  });
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  
  const fileInputRef = useRef(null);

  const [systemSettings, setSystemSettings] = useState({
    timezone: 'Indian/Antananarivo',
    dateFormat: 'DD/MM/YYYY',
    timeFormat: '24h',
    language: 'fr',
    currency: 'MGA',
    taxRates: {
      tva: 20,
      irsa: 5,
      is: 25,
      ir: 15
    },
    deadlines: {
      tva: 20,
      irsa: 15,
      is: 31,
      ir: 31
    },
    integrations: {
      mvola: true,
      orangeMoney: true,
      airtelMoney: false,
      bni: true,
      bmoi: true,
      boa: false
    },
    notifications: {
      reminder: 3,
      overdue: 7,
      method: 'both'
    }
  });

  const [adminProfile, setAdminProfile] = useState({
    firstName: 'Jean',
    lastName: 'RAZAFINDRAKOTO',
    email: 'j.razafindrakoto@dgi.gov.mg',
    phone: '+261 34 12 345 67',
    position: 'Administrateur Principal',
    department: 'Direction Générale des Impôts',
    avatar: '/api/placeholder/150/150',
    preferences: {
      language: 'fr',
      theme: 'light',
      notifications: true
    }
  });

  const [passwordData, setPasswordData] = useState({
    current: '',
    new: '',
    confirm: ''
  });

  const [activeSessions, setActiveSessions] = useState([
    {
      id: 1,
      device: 'Windows 10 - Chrome',
      ip: '192.168.1.100',
      location: 'Antananarivo, Madagascar',
      lastActive: '2025-01-19 14:30',
      current: true
    },
    {
      id: 2,
      device: 'Android - Firefox',
      ip: '41.74.168.25',
      location: 'Toamasina, Madagascar',
      lastActive: '2025-01-18 09:15',
      current: false
    },
    {
      id: 3,
      device: 'iPhone - Safari',
      ip: '196.188.255.10',
      location: 'Fianarantsoa, Madagascar',
      lastActive: '2025-01-17 16:45',
      current: false
    }
  ]);

  const securityLogs = [
    {
      id: 1,
      type: 'success',
      action: 'Connexion réussie',
      ip: '192.168.1.100',
      device: 'Windows 10 - Chrome',
      timestamp: '2025-01-19 14:30:22'
    },
    {
      id: 2,
      type: 'warning',
      action: 'Tentative de connexion échouée',
      ip: '41.74.168.25',
      device: 'Unknown Device',
      timestamp: '2025-01-19 08:15:10'
    },
    {
      id: 3,
      type: 'info',
      action: 'Mot de passe modifié',
      ip: '192.168.1.100',
      device: 'Windows 10 - Chrome',
      timestamp: '2025-01-18 11:20:45'
    },
    {
      id: 4,
      type: 'error',
      action: 'Tentative d\'accès non autorisé',
      ip: '102.16.75.8',
      device: 'Unknown Device',
      timestamp: '2025-01-17 22:30:15'
    }
  ];

  const handleProfileEdit = () => {
    setIsEditing(!isEditing);
  };

  const handleProfileSave = () => {
    setIsEditing(false);
  };

  const handleAvatarChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setAdminProfile(prev => ({
          ...prev,
          avatar: e.target.result
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSystemSettingChange = (category, key, value) => {
    setSystemSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [key]: value
      }
    }));
  };

  const handlePasswordChange = () => {
    if (passwordData.new !== passwordData.confirm) {
      alert('Les nouveaux mots de passe ne correspondent pas');
      return;
    }
    if (passwordData.new.length < 8) {
      alert('Le mot de passe doit contenir au moins 8 caractères');
      return;
    }
    // Enhanced password validation
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passwordRegex.test(passwordData.new)) {
      alert('Le mot de passe doit contenir au moins une majuscule, une minuscule, un chiffre et un caractère spécial');
      return;
    }
    alert('Mot de passe modifié avec succès');
    setPasswordData({ current: '', new: '', confirm: '' });
  };

  const handleTwoFactorToggle = () => {
    setTwoFactorEnabled(!twoFactorEnabled);
  };

  const terminateSession = (sessionId) => {
    setActiveSessions(prev => prev.filter(session => session.id !== sessionId));
  };

  const togglePasswordVisibility = (field) => {
    setShowPassword(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  return (
    <div className="setting-admin-container">
      <div className="setting-header">
        <h1>⚙️ Paramètres Administration</h1>
        <p>Configuration système, profil et sécurité</p>
      </div>

      <div className="setting-tabs">
        <button 
          className={activeTab === 'system' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('system')}
        >
          <FaCog /> Paramètres Système
        </button>
        <button 
          className={activeTab === 'profile' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('profile')}
        >
          <FaUser /> Profil Admin
        </button>
        <button 
          className={activeTab === 'security' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('security')}
        >
          <FaShieldAlt /> Sécurité & Auth
        </button>
      </div>

      {activeTab === 'system' && (
        <motion.div 
          className="tab-content"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="system-sections">
            <div className="system-section">
              <h2><FaGlobe /> Configuration Générale</h2>
              <div className="setting-grid">
                <div className="setting-item">
                  <label><FaClock /> Fuseau horaire</label>
                  <select 
                    value={systemSettings.timezone}
                    onChange={(e) => setSystemSettings(prev => ({ ...prev, timezone: e.target.value }))}
                  >
                    <option value="Indian/Antananarivo">Indian/Antananarivo (GMT+3)</option>
                    <option value="UTC">UTC (GMT+0)</option>
                    <option value="Europe/Paris">Europe/Paris (GMT+1)</option>
                  </select>
                </div>
                <div className="setting-item">
                  <label>Format de date</label>
                  <select 
                    value={systemSettings.dateFormat}
                    onChange={(e) => setSystemSettings(prev => ({ ...prev, dateFormat: e.target.value }))}
                  >
                    <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                    <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                    <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                  </select>
                </div>
                <div className="setting-item">
                  <label>Format d'heure</label>
                  <select 
                    value={systemSettings.timeFormat}
                    onChange={(e) => setSystemSettings(prev => ({ ...prev, timeFormat: e.target.value }))}
                  >
                    <option value="24h">24 heures</option>
                    <option value="12h">12 heures (AM/PM)</option>
                  </select>
                </div>
                <div className="setting-item">
                  <label>Langue par défaut</label>
                  <select 
                    value={systemSettings.language}
                    onChange={(e) => setSystemSettings(prev => ({ ...prev, language: e.target.value }))}
                  >
                    <option value="fr">Français</option>
                    <option value="mg">Malagasy</option>
                    <option value="en">English</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="system-section">
              <h2><FaPercent /> Taux Fiscaux</h2>
              <div className="tax-rates">
                <div className="tax-rate-item">
                  <label>TVA (%)</label>
                  <input 
                    type="number"
                    value={systemSettings.taxRates.tva}
                    onChange={(e) => handleSystemSettingChange('taxRates', 'tva', parseFloat(e.target.value))}
                    min="0"
                    max="100"
                  />
                </div>
                <div className="tax-rate-item">
                  <label>IRSA (%)</label>
                  <input 
                    type="number"
                    value={systemSettings.taxRates.irsa}
                    onChange={(e) => handleSystemSettingChange('taxRates', 'irsa', parseFloat(e.target.value))}
                    min="0"
                    max="100"
                  />
                </div>
                <div className="tax-rate-item">
                  <label>IS (%)</label>
                  <input 
                    type="number"
                    value={systemSettings.taxRates.is}
                    onChange={(e) => handleSystemSettingChange('taxRates', 'is', parseFloat(e.target.value))}
                    min="0"
                    max="100"
                  />
                </div>
                <div className="tax-rate-item">
                  <label>IR (%)</label>
                  <input 
                    type="number"
                    value={systemSettings.taxRates.ir}
                    onChange={(e) => handleSystemSettingChange('taxRates', 'ir', parseFloat(e.target.value))}
                    min="0"
                    max="100"
                  />
                </div>
              </div>
            </div>

            <div className="system-section">
              <h2><FaLock /> Intégrations Partenaires</h2>
              <div className="integrations-grid">
                <div className="integration-item">
                  <div className="integration-info">
                    <span className="integration-name">MVola</span>
                    <span className="integration-type">Mobile Money</span>
                  </div>
                  <label className="switch">
                    <input 
                      type="checkbox"
                      checked={systemSettings.integrations.mvola}
                      onChange={(e) => handleSystemSettingChange('integrations', 'mvola', e.target.checked)}
                    />
                    <span className="slider"></span>
                  </label>
                </div>
                <div className="integration-item">
                  <div className="integration-info">
                    <span className="integration-name">Orange Money</span>
                    <span className="integration-type">Mobile Money</span>
                  </div>
                  <label className="switch">
                    <input 
                      type="checkbox"
                      checked={systemSettings.integrations.orangeMoney}
                      onChange={(e) => handleSystemSettingChange('integrations', 'orangeMoney', e.target.checked)}
                    />
                    <span className="slider"></span>
                  </label>
                </div>
                <div className="integration-item">
                  <div className="integration-info">
                    <span className="integration-name">BNI Madagascar</span>
                    <span className="integration-type">Banque</span>
                  </div>
                  <label className="switch">
                    <input 
                      type="checkbox"
                      checked={systemSettings.integrations.bni}
                      onChange={(e) => handleSystemSettingChange('integrations', 'bni', e.target.checked)}
                    />
                    <span className="slider"></span>
                  </label>
                </div>
                <div className="integration-item">
                  <div className="integration-info">
                    <span className="integration-name">BMOI</span>
                    <span className="integration-type">Banque</span>
                  </div>
                  <label className="switch">
                    <input 
                      type="checkbox"
                      checked={systemSettings.integrations.bmoi}
                      onChange={(e) => handleSystemSettingChange('integrations', 'bmoi', e.target.checked)}
                    />
                    <span className="slider"></span>
                  </label>
                </div>
              </div>
            </div>

            <div className="system-section">
              <h2><FaLock /> Notifications Automatiques</h2>
              <div className="notification-settings">
                <div className="notification-item">
                  <label>Rappel avant échéance (jours)</label>
                  <input 
                    type="number"
                    value={systemSettings.notifications.reminder}
                    onChange={(e) => handleSystemSettingChange('notifications', 'reminder', parseInt(e.target.value))}
                    min="1"
                    max="30"
                  />
                </div>
                <div className="notification-item">
                  <label>Relance après échéance (jours)</label>
                  <input 
                    type="number"
                    value={systemSettings.notifications.overdue}
                    onChange={(e) => handleSystemSettingChange('notifications', 'overdue', parseInt(e.target.value))}
                    min="1"
                    max="90"
                  />
                </div>
                <div className="notification-item">
                  <label>Méthode de notification</label>
                  <select 
                    value={systemSettings.notifications.method}
                    onChange={(e) => handleSystemSettingChange('notifications', 'method', e.target.value)}
                  >
                    <option value="email">Email uniquement</option>
                    <option value="sms">SMS uniquement</option>
                    <option value="both">Email et SMS</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="save-section">
              <button className="save-btn" onClick={() => alert('Paramètres enregistrés')}>
                <FaSave /> Enregistrer les Paramètres
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {activeTab === 'profile' && (
        <motion.div 
          className="tab-content"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="profile-section">
            <div className="profile-header">
              <div className="avatar-section">
                <div className="avatar-container">
                  <img src={adminProfile.avatar} alt="Avatar" className="avatar" />
                  <button className="avatar-edit-btn" onClick={() => fileInputRef.current.click()}>
                    <FaCamera />
                  </button>
                  <input 
                    type="file"
                    ref={fileInputRef}
                    onChange={handleAvatarChange}
                    accept="image/*"
                    style={{ display: 'none' }}
                  />
                </div>
              </div>
              <div className="profile-info">
                <h2>{adminProfile.firstName} {adminProfile.lastName}</h2>
                <p className="position">{adminProfile.position}</p>
                <p className="department">{adminProfile.department}</p>
              </div>
              <div className="profile-actions">
                <button className="edit-btn" onClick={handleProfileEdit}>
                  <FaEdit /> {isEditing ? 'Annuler' : 'Modifier'}
                </button>
              </div>
            </div>

            <div className="profile-form">
              <div className="form-section">
                <h3>Informations Personnelles</h3>
                <div className="form-grid">
                  <div className="form-group">
                    <label>Prénom</label>
                    <input 
                      type="text"
                      value={adminProfile.firstName}
                      onChange={(e) => setAdminProfile(prev => ({ ...prev, firstName: e.target.value }))}
                      disabled={!isEditing}
                    />
                  </div>
                  <div className="form-group">
                    <label>Nom</label>
                    <input 
                      type="text"
                      value={adminProfile.lastName}
                      onChange={(e) => setAdminProfile(prev => ({ ...prev, lastName: e.target.value }))}
                      disabled={!isEditing}
                    />
                  </div>
                  <div className="form-group">
                    <label>Email</label>
                    <input 
                      type="email"
                      value={adminProfile.email}
                      onChange={(e) => setAdminProfile(prev => ({ ...prev, email: e.target.value }))}
                      disabled={!isEditing}
                    />
                  </div>
                  <div className="form-group">
                    <label>Téléphone</label>
                    <input 
                      type="tel"
                      value={adminProfile.phone}
                      onChange={(e) => setAdminProfile(prev => ({ ...prev, phone: e.target.value }))}
                      disabled={!isEditing}
                    />
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Préférences</h3>
                <div className="preferences-grid">
                  <div className="preference-item">
                    <label>Langue d'interface</label>
                    <select 
                      value={adminProfile.preferences.language}
                      onChange={(e) => setAdminProfile(prev => ({
                        ...prev,
                        preferences: { ...prev.preferences, language: e.target.value }
                      }))}
                      disabled={!isEditing}
                    >
                      <option value="fr">Français</option>
                      <option value="mg">Malagasy</option>
                      <option value="en">English</option>
                    </select>
                  </div>
                  <div className="preference-item">
                    <label>Thème</label>
                    <select 
                      value={adminProfile.preferences.theme}
                      onChange={(e) => setAdminProfile(prev => ({
                        ...prev,
                        preferences: { ...prev.preferences, theme: e.target.value }
                      }))}
                      disabled={!isEditing}
                    >
                      <option value="light">Clair</option>
                      <option value="dark">Sombre</option>
                      <option value="auto">Automatique</option>
                    </select>
                  </div>
                  <div className="preference-item">
                    <label>Notifications</label>
                    <label className="switch">
                      <input 
                        type="checkbox"
                        checked={adminProfile.preferences.notifications}
                        onChange={(e) => setAdminProfile(prev => ({
                          ...prev,
                          preferences: { ...prev.preferences, notifications: e.target.checked }
                        }))}
                        disabled={!isEditing}
                      />
                      <span className="slider"></span>
                    </label>
                  </div>
                </div>
              </div>

              {isEditing && (
                <div className="form-actions">
                  <button className="save-btn" onClick={handleProfileSave}>
                    <FaSave /> Enregistrer les Modifications
                  </button>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}

      {activeTab === 'security' && (
        <motion.div 
          className="tab-content"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="security-sections">
            <div className="security-section">
              <h2><FaKey /> Changer le Mot de Passe</h2>
              <div className="password-form">
                <div className="password-field">
                  <label>Mot de passe actuel</label>
                  <div className="password-input">
                    <input 
                      type={showPassword.current ? 'text' : 'password'}
                      value={passwordData.current}
                      onChange={(e) => setPasswordData(prev => ({ ...prev, current: e.target.value }))}
                      placeholder="Entrez votre mot de passe actuel"
                    />
                    <button 
                      type="button"
                      onClick={() => togglePasswordVisibility('current')}
                      className="toggle-password"
                    >
                      {showPassword.current ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                </div>
                <div className="password-field">
                  <label>Nouveau mot de passe</label>
                  <div className="password-input">
                    <input 
                      type={showPassword.new ? 'text' : 'password'}
                      value={passwordData.new}
                      onChange={(e) => setPasswordData(prev => ({ ...prev, new: e.target.value }))}
                      placeholder="Entrez votre nouveau mot de passe"
                    />
                    <button 
                      type="button"
                      onClick={() => togglePasswordVisibility('new')}
                      className="toggle-password"
                    >
                      {showPassword.new ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                </div>
                <div className="password-field">
                  <label>Confirmer le nouveau mot de passe</label>
                  <div className="password-input">
                    <input 
                      type={showPassword.confirm ? 'text' : 'password'}
                      value={passwordData.confirm}
                      onChange={(e) => setPasswordData(prev => ({ ...prev, confirm: e.target.value }))}
                      placeholder="Confirmez votre nouveau mot de passe"
                    />
                    <button 
                      type="button"
                      onClick={() => togglePasswordVisibility('confirm')}
                      className="toggle-password"
                    >
                      {showPassword.confirm ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                </div>
                <div className="password-requirements">
                  <p>Le mot de passe doit contenir au moins :</p>
                  <ul>
                    <li>8 caractères</li>
                    <li>1 majuscule et 1 minuscule</li>
                    <li>1 chiffre</li>
                    <li>1 caractère spécial</li>
                  </ul>
                </div>
                <button className="change-password-btn" onClick={handlePasswordChange}>
                  <FaKey /> Changer le Mot de Passe
                </button>
              </div>
            </div>

            <div className="security-section">
              <h2><FaMobileAlt /> Authentification à Deux Facteurs</h2>
              <div className="two-factor-section">
                <div className="two-factor-toggle">
                  <div className="toggle-info">
                    <h3>Activer l'authentification à deux facteurs</h3>
                    <p>Ajoute une couche de sécurité supplémentaire à votre compte</p>
                  </div>
                  <label className="switch">
                    <input 
                      type="checkbox"
                      checked={twoFactorEnabled}
                      onChange={handleTwoFactorToggle}
                    />
                    <span className="slider"></span>
                  </label>
                </div>
                {twoFactorEnabled && (
                  <div className="two-factor-options">
                    <h4>Méthodes disponibles :</h4>
                    <div className="method-options">
                      <label className="method-option">
                        <input type="radio" name="2fa-method" value="sms" defaultChecked />
                        <span>SMS au +261 34 12 345 67</span>
                      </label>
                      <label className="method-option">
                        <input type="radio" name="2fa-method" value="email" />
                        <span>Email à j.razafindrakoto@dgi.gov.mg</span>
                      </label>
                      <label className="method-option">
                        <input type="radio" name="2fa-method" value="app" />
                        <span>Application d'authentification</span>
                      </label>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="security-section">
              <h2><FaLock /> Sessions Actives</h2>
              <div className="sessions-list">
                {activeSessions.map(session => (
                  <div key={session.id} className={`session-item ${session.current ? 'current' : ''}`}>
                    <div className="session-info">
                      <div className="session-device">
                        <strong>{session.device}</strong>
                        {session.current && <span className="current-badge">Session actuelle</span>}
                      </div>
                      <div className="session-details">
                        <p>IP: {session.ip}</p>
                        <p>Localisation: {session.location}</p>
                        <p>Dernière activité: {session.lastActive}</p>
                      </div>
                    </div>
                    {!session.current && (
                      <button 
                        className="terminate-btn"
                        onClick={() => terminateSession(session.id)}
                      >
                        <FaTrash /> Terminer
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="security-section">
              <h2><FaLock /> Journal de Sécurité</h2>
              <div className="security-logs">
                {securityLogs.map(log => (
                  <div key={log.id} className={`log-item ${log.type}`}>
                    <div className="log-icon">
                      {log.type === 'success' && '✅'}
                      {log.type === 'warning' && '⚠️'}
                      {log.type === 'error' && '❌'}
                      {log.type === 'info' && 'ℹ️'}
                    </div>
                    <div className="log-content">
                      <div className="log-action">{log.action}</div>
                      <div className="log-details">
                        <span>IP: {log.ip}</span>
                        <span>Appareil: {log.device}</span>
                        <span>Date: {log.timestamp}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default SettingAdmin;