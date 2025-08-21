import React, { useState, useRef } from 'react';
import { FaUser, FaLock, FaEye, FaEyeSlash, FaEnvelope, FaPhone, FaBuilding, FaCheckCircle, FaExclamationTriangle, FaKey } from 'react-icons/fa';
import ReCAPTCHA from 'react-google-recaptcha';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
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
      if (!formData.nif || !/^\d{10}$/.test(formData.nif)) newErrors.nif = 'NIF doit contenir 10 chiffres';
      if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Email invalide';
      if (!formData.telephone || !/^(032|033|034|038)\d{7}$/.test(formData.telephone)) newErrors.telephone = 'Numéro malgache requis';
    } else if (registerStep === 2) {
      if (!formData.password || !/(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}/.test(formData.password)) newErrors.password = 'Mot de passe min 8 caractères avec majuscule, minuscule, chiffre';
      if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Les mots de passe ne correspondent pas';
    } else if (registerStep === 3) {
      if (!formData.acceptCGU) newErrors.acceptCGU = 'Veuillez accepter les CGU';
    } else if (registerStep === 4) {
      if (!formData.code || !/^\d{6}$/.test(formData.code)) newErrors.code = 'Code à 6 chiffres requis';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    setIsLoading(true);

    try {
      if (registerStep === 1) {
        const response = await axios.post('http://localhost:8080/api/auth/user/register', {
          nom: formData.nom,
          nif: formData.nif,
          email: formData.email,
          telephone: formData.telephone,
          recaptchaResponse: recaptchaRef.current.getValue()
        });
        if (!response.data.success) throw new Error(response.data.message);
        setRegisterStep(2);
      } else if (registerStep === 2) {
        setRegisterStep(3);
      } else if (registerStep === 3) {
        const response = await axios.post('http://localhost:8080/api/auth/user/register', {
          nom: formData.nom,
          nif: formData.nif,
          email: formData.email,
          telephone: formData.telephone,
          password: formData.password,
          recaptchaResponse: recaptchaRef.current.getValue()
        });
        if (!response.data.success) throw new Error(response.data.message);
        setRegisterStep(4);
      } else if (registerStep === 4) {
        const response = await axios.post('http://localhost:8080/api/auth/user/verify-code', {
          code: formData.code,
          email: formData.email
        });
        if (!response.data.success) throw new Error(response.data.message);
        setShowSuccess(true);
        setTimeout(() => {
          window.location.href = '/login';
        }, 3000);
      }
    } catch (error) {
      setErrors({ server: error.response?.data?.message || 'Erreur lors de la requête' });
    } finally {
      setIsLoading(false);
    }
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
              {[1, 2, 3, 4].map((step, i) => (
                <React.Fragment key={step}>
                  <div className={`progress-step ${step <= registerStep ? 'progress-step-active' : 'progress-step-inactive'}`}>
                    {step <= registerStep ? '✓' : step}
                  </div>
                  {i < 3 && (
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

            {errors.server && (
              <div className="error-message">
                <FaExclamationTriangle />
                {errors.server}
              </div>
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
                        J'accepte les <button style={{ color: '#007bff', background: 'none', border: 'none', textDecoration: 'underline', cursor: 'pointer', padding: 0 }} onClick={() => alert('Afficher les Conditions Générales d\'Utilisation')}>Conditions Générales d'Utilisation</button> et 
                        la <button style={{ color: '#007bff', background: 'none', border: 'none', textDecoration: 'underline', cursor: 'pointer', padding: 0 }} onClick={() => alert('Afficher la Politique de Confidentialité')}>Politique de Confidentialité</button>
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
                        sitekey="6LdENawrAAAAAFSbqCWCKpgEjzNBw6QCQaxN5RSp"
                      />
                    </div>
                  </motion.div>
                )}

                {registerStep === 4 && (
                  <motion.div
                    key="step4"
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="input-group">
                      <div className="input-icon"><FaKey /></div>
                      <input
                        type="text"
                        placeholder="Code de vérification à 6 chiffres"
                        value={formData.code || ''}
                        onChange={(e) => handleInputChange('code', e.target.value.replace(/\D/g, '').slice(0, 6))}
                        className={`input ${errors.code ? 'input-error' : ''}`}
                        maxLength="6"
                      />
                      {errors.code && (
                        <div className="error-message">
                          <FaExclamationTriangle />
                          {errors.code}
                        </div>
                      )}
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
                    : registerStep === 4 
                      ? '✅ Vérifier le code' 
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