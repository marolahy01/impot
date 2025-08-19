import React, { useState } from 'react';
import { 
  FaUser, 
  FaEdit, 
  FaSave, 
  FaTimes, 
  FaLock, 
  FaShieldAlt, 
  FaCreditCard, 
  FaBell, 
  FaGlobe, 
  FaTrash, 
  FaDownload, 
  FaEye, 
  FaEyeSlash,
  FaCamera,
  FaCheck,
  FaExclamationTriangle
} from 'react-icons/fa';
import { motion } from 'framer-motion';
import './Profile.css';

function Profile() {
  const [activeTab, setActiveTab] = useState('personal');
  const [editMode, setEditMode] = useState({});
  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false
  });
  
  const [formData, setFormData] = useState({
    personal: {
      firstName: 'Jean',
      lastName: 'Dupont',
      email: 'jean.dupont@example.com',
      phone: '+33 6 12 34 56 78',
      birthDate: '1990-05-15',
      address: '123 Rue de la République',
      city: 'Paris',
      postalCode: '75001',
      taxNumber: 'FR123456789'
    },
    security: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
      twoFactorEnabled: false
    },
    preferences: {
      language: 'fr',
      emailNotifications: true,
      smsNotifications: false,
      marketingEmails: true,
      theme: 'dark'
    },
    paymentMethods: [
      { id: 1, type: 'card', last4: '1234', expiry: '12/25', default: true },
      { id: 2, type: 'bank', iban: 'FR76****7890', default: false }
    ]
  });

  const [notifications, setNotifications] = useState([]);
  const [profileImage, setProfileImage] = useState(null);

  const tabs = [
    { id: 'personal', label: 'Informations personnelles', icon: FaUser },
    { id: 'security', label: 'Sécurité', icon: FaLock },
    { id: 'preferences', label: 'Préférences', icon: FaBell },
    { id: 'payment', label: 'Moyens de paiement', icon: FaCreditCard }
  ];

  const handleInputChange = (section, field, value) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const toggleEditMode = (field) => {
    setEditMode(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  const saveField = (section, field) => {
    // Simulation sauvegarde
    setNotifications(prev => [...prev, {
      id: Date.now(),
      type: 'success',
      message: `${field} mis à jour avec succès`
    }]);
    
    toggleEditMode(field);
    
    // Auto-remove notification after 3s
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== Date.now()));
    }, 3000);
  };

  const handlePasswordChange = () => {
    if (formData.security.newPassword !== formData.security.confirmPassword) {
      setNotifications(prev => [...prev, {
        id: Date.now(),
        type: 'error',
        message: 'Les mots de passe ne correspondent pas'
      }]);
      return;
    }
    
    if (formData.security.newPassword.length < 8) {
      setNotifications(prev => [...prev, {
        id: Date.now(),
        type: 'error',
        message: 'Le mot de passe doit contenir au moins 8 caractères'
      }]);
      return;
    }

    // Simulation changement mot de passe
    setNotifications(prev => [...prev, {
      id: Date.now(),
      type: 'success',
      message: 'Mot de passe modifié avec succès'
    }]);

    // Reset form
    handleInputChange('security', 'currentPassword', '');
    handleInputChange('security', 'newPassword', '');
    handleInputChange('security', 'confirmPassword', '');
  };

  const toggle2FA = () => {
    const newStatus = !formData.security.twoFactorEnabled;
    handleInputChange('security', 'twoFactorEnabled', newStatus);
    
    setNotifications(prev => [...prev, {
      id: Date.now(),
      type: 'success',
      message: `Double authentification ${newStatus ? 'activée' : 'désactivée'}`
    }]);
  };

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setProfileImage(e.target.result);
        setNotifications(prev => [...prev, {
          id: Date.now(),
          type: 'success',
          message: 'Photo de profil mise à jour'
        }]);
      };
      reader.readAsDataURL(file);
    }
  };

  const downloadData = () => {
    // Simulation téléchargement données RGPD
    const dataStr = JSON.stringify(formData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = 'mes_donnees_personnelles.json';
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const renderPersonalInfo = () => (
    <motion.div 
      className="profile-section"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="profile-header">
        <div className="profile-image-container">
          <div className="profile-image">
            {profileImage ? (
              <img src={profileImage} alt="Profile" />
            ) : (
              <FaUser className="default-avatar" />
            )}
            <label className="image-upload-btn">
              <FaCamera />
              <input 
                type="file" 
                accept="image/*" 
                onChange={handleImageUpload}
                hidden 
              />
            </label>
          </div>
        </div>
        <div className="profile-info">
          <h2>{formData.personal.firstName} {formData.personal.lastName}</h2>
          <p>{formData.personal.email}</p>
        </div>
      </div>

      <div className="info-grid">
        {Object.entries(formData.personal).map(([key, value]) => (
          <div key={key} className="info-item">
            <label>{getFieldLabel(key)}</label>
            <div className="info-value">
              {editMode[key] ? (
                <div className="edit-field">
                  <input
                    type={key === 'email' ? 'email' : key === 'birthDate' ? 'date' : 'text'}
                    value={value}
                    onChange={(e) => handleInputChange('personal', key, e.target.value)}
                  />
                  <div className="edit-actions">
                    <button 
                      className="save-btn"
                      onClick={() => saveField('personal', key)}
                    >
                      <FaSave />
                    </button>
                    <button 
                      className="cancel-btn"
                      onClick={() => toggleEditMode(key)}
                    >
                      <FaTimes />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="display-field">
                  <span>{value}</span>
                  <button 
                    className="edit-btn"
                    onClick={() => toggleEditMode(key)}
                  >
                    <FaEdit />
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );

  const renderSecurity = () => (
    <motion.div 
      className="profile-section"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="security-section">
        <h3><FaLock /> Changer le mot de passe</h3>
        <div className="password-form">
          <div className="password-field">
            <label>Mot de passe actuel</label>
            <div className="password-input">
              <input
                type={showPassword.current ? 'text' : 'password'}
                value={formData.security.currentPassword}
                onChange={(e) => handleInputChange('security', 'currentPassword', e.target.value)}
                placeholder="Entrez votre mot de passe actuel"
              />
              <button 
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(prev => ({ ...prev, current: !prev.current }))}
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
                value={formData.security.newPassword}
                onChange={(e) => handleInputChange('security', 'newPassword', e.target.value)}
                placeholder="Entrez votre nouveau mot de passe"
              />
              <button 
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(prev => ({ ...prev, new: !prev.new }))}
              >
                {showPassword.new ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          <div className="password-field">
            <label>Confirmer le mot de passe</label>
            <div className="password-input">
              <input
                type={showPassword.confirm ? 'text' : 'password'}
                value={formData.security.confirmPassword}
                onChange={(e) => handleInputChange('security', 'confirmPassword', e.target.value)}
                placeholder="Confirmez votre nouveau mot de passe"
              />
              <button 
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(prev => ({ ...prev, confirm: !prev.confirm }))}
              >
                {showPassword.confirm ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          <button className="update-password-btn" onClick={handlePasswordChange}>
            <FaLock /> Mettre à jour le mot de passe
          </button>
        </div>
      </div>

      <div className="security-section">
        <h3><FaShieldAlt /> Double authentification</h3>
        <div className="two-factor-section">
          <div className="two-factor-info">
            <p>Sécurisez votre compte avec la double authentification</p>
            <div className="two-factor-toggle">
              <label className="switch">
                <input
                  type="checkbox"
                  checked={formData.security.twoFactorEnabled}
                  onChange={toggle2FA}
                />
                <span className="slider"></span>
              </label>
              <span className={`status ${formData.security.twoFactorEnabled ? 'enabled' : 'disabled'}`}>
                {formData.security.twoFactorEnabled ? 'Activée' : 'Désactivée'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );

  const renderPreferences = () => (
    <motion.div 
      className="profile-section"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="preferences-grid">
        <div className="preference-item">
          <label><FaGlobe /> Langue</label>
          <select
            value={formData.preferences.language}
            onChange={(e) => handleInputChange('preferences', 'language', e.target.value)}
          >
            <option value="fr">Français</option>
            <option value="en">English</option>
            <option value="es">Español</option>
          </select>
        </div>

        <div className="preference-item">
          <label>Notifications par email</label>
          <label className="switch">
            <input
              type="checkbox"
              checked={formData.preferences.emailNotifications}
              onChange={(e) => handleInputChange('preferences', 'emailNotifications', e.target.checked)}
            />
            <span className="slider"></span>
          </label>
        </div>

        <div className="preference-item">
          <label>Notifications SMS</label>
          <label className="switch">
            <input
              type="checkbox"
              checked={formData.preferences.smsNotifications}
              onChange={(e) => handleInputChange('preferences', 'smsNotifications', e.target.checked)}
            />
            <span className="slider"></span>
          </label>
        </div>

        <div className="preference-item">
          <label>Emails marketing</label>
          <label className="switch">
            <input
              type="checkbox"
              checked={formData.preferences.marketingEmails}
              onChange={(e) => handleInputChange('preferences', 'marketingEmails', e.target.checked)}
            />
            <span className="slider"></span>
          </label>
        </div>
      </div>
    </motion.div>
  );

  const renderPaymentMethods = () => (
    <motion.div 
      className="profile-section"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="payment-methods">
        <h3><FaCreditCard /> Moyens de paiement enregistrés</h3>
        <div className="payment-list">
          {formData.paymentMethods.map((method) => (
            <div key={method.id} className={`payment-item ${method.default ? 'default' : ''}`}>
              <div className="payment-info">
                <FaCreditCard className="payment-icon" />
                <div className="payment-details">
                  <span className="payment-type">
                    {method.type === 'card' ? 'Carte bancaire' : 'Compte bancaire'}
                  </span>
                  <span className="payment-number">
                    {method.type === 'card' ? `**** **** **** ${method.last4}` : method.iban}
                  </span>
                  {method.expiry && <span className="payment-expiry">Expire: {method.expiry}</span>}
                </div>
              </div>
              <div className="payment-actions">
                {method.default && <span className="default-badge">Par défaut</span>}
                <button className="remove-payment-btn">
                  <FaTrash />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );

  const getFieldLabel = (key) => {
    const labels = {
      firstName: 'Prénom',
      lastName: 'Nom',
      email: 'Email',
      phone: 'Téléphone',
      birthDate: 'Date de naissance',
      address: 'Adresse',
      city: 'Ville',
      postalCode: 'Code postal',
      taxNumber: 'Numéro fiscal'
    };
    return labels[key] || key;
  };

  return (
    <div className="profile">
      <div className="profile-container">
        <div className="profile-nav">
          <h1>Mon Profil</h1>
          <div className="profile-tabs">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <tab.icon />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="profile-content">
          {activeTab === 'personal' && renderPersonalInfo()}
          {activeTab === 'security' && renderSecurity()}
          {activeTab === 'preferences' && renderPreferences()}
          {activeTab === 'payment' && renderPaymentMethods()}

          <div className="profile-actions">
            <button className="action-btn download" onClick={downloadData}>
              <FaDownload /> Télécharger mes données
            </button>
            <button className="action-btn danger">
              <FaTrash /> Supprimer mon compte
            </button>
          </div>
        </div>

        {/* Notifications */}
        <div className="notifications-container">
          {notifications.map((notification) => (
            <motion.div
              key={notification.id}
              className={`notification ${notification.type}`}
              initial={{ opacity: 0, x: 300 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 300 }}
              transition={{ duration: 0.3 }}
            >
              <div className="notification-content">
                {notification.type === 'success' ? <FaCheck /> : <FaExclamationTriangle />}
                <span>{notification.message}</span>
              </div>
              <button 
                className="notification-close"
                onClick={() => removeNotification(notification.id)}
              >
                <FaTimes />
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Profile;