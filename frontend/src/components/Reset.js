import React, { useState } from 'react';
import { FaLock, FaEye, FaEyeSlash, FaCheckCircle, FaExclamationTriangle, FaArrowLeft, FaShieldAlt } from 'react-icons/fa';
import { motion } from 'framer-motion';
import axios from 'axios';
import ReCAPTCHA from 'react-google-recaptcha';
import './Auth.css';

const Reset = () => {
  const [formData, setFormData] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [resetStep, setResetStep] = useState(1);
  const [showSuccess, setShowSuccess] = useState(false);
  const [recaptchaToken, setRecaptchaToken] = useState('');

  const handleInputChange = (field, value) => {
    const processedValue = typeof value === 'string' ? value.trim() : value;
    setFormData(prev => ({ ...prev, [field]: processedValue }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (resetStep === 1) {
      if (!formData.identifier) {
        newErrors.identifier = 'Email ou NIF requis';
      }
      if (!recaptchaToken) newErrors.recaptcha = 'Veuillez vérifier le reCAPTCHA';
    } else if (resetStep === 2) {
      if (!formData.newPassword || !/(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}/.test(formData.newPassword)) {
        newErrors.newPassword = 'Mot de passe doit contenir 8+ caractères avec majuscule, minuscule et chiffre';
      }
      if (formData.newPassword !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Les mots de passe ne correspondent pas';
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    setIsLoading(true);
    try {
      if (resetStep === 1) {
        console.log('Initiating password reset for identifier:', formData.identifier);
        const response = await axios.post(`${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/auth/user/reset-password`, {
          identifier: formData.identifier,
          recaptchaToken,
        }, {
          headers: { 'Content-Type': 'application/json' },
        });
        console.log('Reset step 1 response:', response.data);
        if (response.data.success) {
          setResetStep(2);
        } else {
          throw new Error(response.data.message || 'Erreur lors de la demande de réinitialisation');
        }
      } else if (resetStep === 2) {
        console.log('Updating password for identifier:', formData.identifier);
        const response = await axios.post(`${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/auth/user/new-password`, {
          identifier: formData.identifier,
          newPassword: formData.newPassword,
        }, {
          headers: { 'Content-Type': 'application/json' },
        });
        console.log('Reset step 2 response:', response.data);
        if (response.data.success) {
          setShowSuccess(true);
          setTimeout(() => {
            setShowSuccess(false);
            window.location.href = '/login';
          }, 3000);
        } else {
          throw new Error(response.data.message || 'Erreur lors de la réinitialisation du mot de passe');
        }
      }
    } catch (error) {
      console.error('Reset error:', error.response?.data, error.message);
      let errorMessage = error.response?.data?.message || error.message || 'Erreur de connexion au serveur. Vérifiez votre réseau ou réessayez.';
      if (error.response?.data?.message.includes('Utilisateur non trouvé')) {
        errorMessage = 'Email ou NIF non reconnu.';
      } else if (error.response?.data?.message.includes('Les comptes administrateurs')) {
        errorMessage = 'Les comptes administrateurs ne peuvent pas réinitialiser leur mot de passe ici.';
      }
      setErrors({ server: errorMessage });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRecaptchaChange = (token) => {
    setRecaptchaToken(token);
    if (errors.recaptcha) {
      setErrors(prev => ({ ...prev, recaptcha: null }));
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-wrapper">
        <div className="left-panel">
          <div className="logo"></div>
          <h1 className="left-title">Centre Fiscal A</h1>
          <p className="left-subtitle">Système ISI - Réinitialisation sécurisée</p>
        </div>
        <div className="right-panel">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="form-title">Réinitialisation du mot de passe 🔒</h2>
            <p className="form-subtitle">
              {resetStep === 1 ? 'Entrez votre email ou NIF' : 'Définissez votre nouveau mot de passe'}
            </p>

            {showSuccess && (
              <motion.div
                className="success-message"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
              >
                <FaCheckCircle />
                Mot de passe réinitialisé avec succès ! Redirection...
              </motion.div>
            )}
            {errors.server && (
              <div className="error-message">
                <FaExclamationTriangle />
                {errors.server}
              </div>
            )}

            <div className="form">
              {resetStep === 1 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5 }}
                >
                  <div className="input-group">
                    <div className="input-icon">
                      <FaShieldAlt />
                    </div>
                    <input
                      type="text"
                      placeholder="Email ou NIF"
                      value={formData.identifier || ''}
                      onChange={(e) => handleInputChange('identifier', e.target.value)}
                      className={`input ${errors.identifier ? 'input-error' : ''}`}
                    />
                    {errors.identifier && (
                      <div className="error-message">
                        <FaExclamationTriangle />
                        {errors.identifier}
                      </div>
                    )}
                  </div>

                  <ReCAPTCHA
                    sitekey={process.env.REACT_APP_RECAPTCHA_KEY}
                    onChange={handleRecaptchaChange}
                    className={errors.recaptcha ? 'recaptcha-error' : ''}
                  />
                  {errors.recaptcha && (
                    <div className="error-message">
                      <FaExclamationTriangle />
                      {errors.recaptcha}
                    </div>
                  )}
                </motion.div>
              )}

              {resetStep === 2 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5 }}
                >
                  <div className="input-group">
                    <div className="input-icon">
                      <FaLock />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Nouveau mot de passe"
                      value={formData.newPassword || ''}
                      onChange={(e) => handleInputChange('newPassword', e.target.value)}
                      className={`input ${errors.newPassword ? 'input-error' : ''}`}
                    />
                    <div
                      className="eye-icon"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <FaEyeSlash /> : <FaEye />}
                    </div>
                    {errors.newPassword && (
                      <div className="error-message">
                        <FaExclamationTriangle />
                        {errors.newPassword}
                      </div>
                    )}
                  </div>

                  <div className="input-group">
                    <div className="input-icon">
                      <FaLock />
                    </div>
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="Confirmer le mot de passe"
                      value={formData.confirmPassword || ''}
                      onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                      className={`input ${errors.confirmPassword ? 'input-error' : ''}`}
                    />
                    <div
                      className="eye-icon"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                      {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                    </div>
                    {errors.confirmPassword && (
                      <div className="error-message">
                        <FaExclamationTriangle />
                        {errors.confirmPassword}
                      </div>
                    )}
                  </div>

                  <div className="password-strength">
                    <h4>Critères du mot de passe :</h4>
                    <div className="criteria">
                      <div className={`criterion ${formData.newPassword && formData.newPassword.length >= 8 ? 'valid' : ''}`}>
                        <span>✓</span> Au moins 8 caractères
                      </div>
                      <div className={`criterion ${formData.newPassword && /(?=.*[a-z])/.test(formData.newPassword) ? 'valid' : ''}`}>
                        <span>✓</span> Une lettre minuscule
                      </div>
                      <div className={`criterion ${formData.newPassword && /(?=.*[A-Z])/.test(formData.newPassword) ? 'valid' : ''}`}>
                        <span>✓</span> Une lettre majuscule
                      </div>
                      <div className={`criterion ${formData.newPassword && /(?=.*\d)/.test(formData.newPassword) ? 'valid' : ''}`}>
                        <span>✓</span> Un chiffre
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              <button
                onClick={handleSubmit}
                disabled={isLoading}
                className={`button ${isLoading ? 'button-loading' : ''}`}
              >
                {isLoading
                  ? '🔄 Traitement...'
                  : resetStep === 1
                    ? '🔧 Réinitialiser'
                    : '🔑 Confirmer'}
              </button>

              {resetStep > 1 && (
                <button
                  type="button"
                  onClick={() => setResetStep(resetStep - 1)}
                  className="secondary-button"
                >
                  <FaArrowLeft /> Étape précédente
                </button>
              )}

              <div className="center-links">
                <a href="/register" className="link">Pas encore de compte ? S'inscrire</a>
                <a href="/login" className="link">Retour à la connexion</a>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Reset;