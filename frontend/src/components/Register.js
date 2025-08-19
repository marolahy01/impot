import React, { useState, useRef } from 'react';
import { FaUser, FaLock, FaEye, FaEyeSlash, FaEnvelope, FaPhone, FaBuilding, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';
import ReCAPTCHA from 'react-google-recaptcha';
import { motion, AnimatePresence } from 'framer-motion';
import './Register.css';

const Register = () => {
  const [formData, setFormData] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [registerStep, setRegisterStep] = useState(1);
  const [showSuccess, setShowSuccess] = useState(false);
  const recaptchaRef = useRef();

  const handleInputChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
    if (errors[field]) {
      setErrors({ ...errors, [field]: null });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (registerStep === 1) {
      if (!formData.nom) newErrors.nom = 'Nom requis';
      if (!formData.nif || formData.nif.length !== 10) newErrors.nif = 'NIF doit contenir 10 chiffres';
      if (!formData.email) newErrors.email = 'Email requis';
      if (!formData.telephone) newErrors.telephone = 'Téléphone requis';
    } else if (registerStep === 2) {
      if (!formData.password || formData.password.length < 8) newErrors.password = 'Mot de passe min 8 caractères';
      if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Les mots de passe ne correspondent pas';
    } else if (registerStep === 3) {
      if (!formData.acceptCGU) newErrors.acceptCGU = 'Veuillez accepter les CGU';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    setIsLoading(true);
    
    setTimeout(() => {
      setIsLoading(false);
      if (registerStep < 3) {
        setRegisterStep(registerStep + 1);
      } else {
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 5000);
      }
    }, 2000);
  };

  return (
    <div className="auth-container">
      <div className="auth-wrapper">
        <div className="left-panel">
          <div className="logo"></div>
          <h1 className="left-title">Rejoignez-nous</h1>
          <p className="left-subtitle">
            Créez votre compte en quelques étapes simples et sécurisées
          </p>
        </div>
        <div className="right-panel">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="form-title">Créer un compte Contribuable</h2>
            <p className="form-subtitle">Vos informations restent confidentielles et sécurisées</p>

            <div className="progress-bar">
              {[1, 2, 3].map((step, i) => (
                <React.Fragment key={step}>
                  <div className={`progress-step ${step <= registerStep ? 'progress-step-active' : 'progress-step-inactive'}`}>
                    {step <= registerStep ? '✓' : step}
                  </div>
                  {i < 2 && (
                    <div className={`progress-line ${step < registerStep ? 'progress-line-active' : ''}`} />
                  )}
                </React.Fragment>
              ))}
            </div>

            {showSuccess && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="success-message"
              >
                <FaCheckCircle />
                Compte créé avec succès ! Veuillez vérifier votre email pour l'activer.
              </motion.div>
            )}

            <div className="form">
              <AnimatePresence mode="wait">
                {registerStep === 1 && (
                  <motion.div
                    key="step1"
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="input-group">
                      <div className="input-icon"><FaUser /></div>
                      <input
                        type="text"
                        placeholder="Nom complet"
                        value={formData.nom || ''}
                        onChange={(e) => handleInputChange('nom', e.target.value)}
                        className={`input ${errors.nom ? 'input-error' : ''}`}
                      />
                      {errors.nom && (
                        <div className="error-message">
                          <FaExclamationTriangle />
                          {errors.nom}
                        </div>
                      )}
                    </div>

                    <div className="input-group">
                      <div className="input-icon"><FaBuilding /></div>
                      <input
                        type="text"
                        placeholder="NIF (10 chiffres)"
                        value={formData.nif || ''}
                        onChange={(e) => handleInputChange('nif', e.target.value)}
                        className={`input ${errors.nif ? 'input-error' : ''}`}
                      />
                      {errors.nif && (
                        <div className="error-message">
                          <FaExclamationTriangle />
                          {errors.nif}
                        </div>
                      )}
                      {!errors.nif && (
                        <div className="helper-text">Le NIF contient exactement 10 chiffres</div>
                      )}
                    </div>

                    <div className="input-group">
                      <div className="input-icon"><FaEnvelope /></div>
                      <input
                        type="email"
                        placeholder="Email"
                        value={formData.email || ''}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        className={`input ${errors.email ? 'input-error' : ''}`}
                      />
                      {errors.email && (
                        <div className="error-message">
                          <FaExclamationTriangle />
                          {errors.email}
                        </div>
                      )}
                    </div>

                    <div className="input-group">
                      <div className="input-icon"><FaPhone /></div>
                      <input
                        type="text"
                        placeholder="Téléphone"
                        value={formData.telephone || ''}
                        onChange={(e) => handleInputChange('telephone', e.target.value)}
                        className={`input ${errors.telephone ? 'input-error' : ''}`}
                      />
                      {errors.telephone && (
                        <div className="error-message">
                          <FaExclamationTriangle />
                          {errors.telephone}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}

                {registerStep === 2 && (
                  <motion.div
                    key="step2"
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="input-group">
                      <div className="input-icon"><FaLock /></div>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Mot de passe"
                        value={formData.password || ''}
                        onChange={(e) => handleInputChange('password', e.target.value)}
                        className={`input ${errors.password ? 'input-error' : ''}`}
                      />
                      <div className="eye-icon" onClick={() => setShowPassword(!showPassword)}>
                        {showPassword ? <FaEyeSlash /> : <FaEye />}
                      </div>
                      {errors.password && (
                        <div className="error-message">
                          <FaExclamationTriangle />
                          {errors.password}
                        </div>
                      )}
                      {!errors.password && (
                        <div className="helper-text">Minimum 8 caractères avec lettres et chiffres</div>
                      )}
                    </div>

                    <div className="input-group">
                      <div className="input-icon"><FaLock /></div>
                      <input
                        type="password"
                        placeholder="Confirmer le mot de passe"
                        value={formData.confirmPassword || ''}
                        onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                        className={`input ${errors.confirmPassword ? 'input-error' : ''}`}
                      />
                      {errors.confirmPassword && (
                        <div className="error-message">
                          <FaExclamationTriangle />
                          {errors.confirmPassword}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}

                {registerStep === 3 && (
                  <motion.div
                    key="step3"
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="checkbox">
                      <input
                        type="checkbox"
                        id="cgu"
                        className="checkbox-input"
                        onChange={(e) => handleInputChange('acceptCGU', e.target.checked)}
                      />
                      <label htmlFor="cgu" className="checkbox-label">
                        J'accepte les <a href="#" className="link">Conditions Générales d'Utilisation</a> et 
                        la <a href="#" className="link">Politique de Confidentialité</a>
                      </label>
                    </div>
                    {errors.acceptCGU && (
                      <div className="error-message">
                        <FaExclamationTriangle />
                        {errors.acceptCGU}
                      </div>
                    )}

                    <div className="recaptcha-container">
                      <ReCAPTCHA
                        ref={recaptchaRef}
                        sitekey="6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="button-group">
                {registerStep > 1 && (
                  <button
                    type="button"
                    onClick={() => setRegisterStep(registerStep - 1)}
                    className="secondary-button"
                  >
                    ← Retour
                  </button>
                )}
                <button
                  onClick={handleSubmit}
                  disabled={isLoading}
                  className={`button ${isLoading ? 'button-loading' : ''}`}
                >
                  {isLoading 
                    ? '🔄 Traitement...' 
                    : registerStep === 3 
                      ? '✅ Créer le compte' 
                      : 'Suivant →'
                  }
                </button>
              </div>

              <div className="center-links">
                <a href="/login" className="link">Déjà un compte ? Se connecter</a>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Register;