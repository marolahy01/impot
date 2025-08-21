import React, { useState, useRef } from 'react';
import { FaEnvelope, FaLock, FaEye, FaEyeSlash, FaCheckCircle, FaExclamationTriangle, FaArrowLeft, FaKey, FaShieldAlt } from 'react-icons/fa';
import ReCAPTCHA from 'react-google-recaptcha';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import './Reset.css';

const Reset = () => {
  const [formData, setFormData] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [resetStep, setResetStep] = useState(1);
  const [showSuccess, setShowSuccess] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const recaptchaRef = useRef();

  const handleInputChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
    if (errors[field]) {
      setErrors({ ...errors, [field]: null });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (resetStep === 1) {
      if (!formData.identifier) {
        newErrors.identifier = 'Email ou NIF requis';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.identifier) && !/^\d{10}$/.test(formData.identifier)) {
        newErrors.identifier = 'Format email ou NIF invalide';
      }
    } else if (resetStep === 2) {
      if (!formData.code || !/^\d{6}$/.test(formData.code)) {
        newErrors.code = 'Code à 6 chiffres requis';
      }
    } else if (resetStep === 3) {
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

  const startCountdown = () => {
    setCountdown(60);
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    const recaptchaResponse = resetStep === 1 ? recaptchaRef.current.getValue() : null;
    if (resetStep === 1 && !recaptchaResponse) {
      setErrors({ ...errors, recaptcha: 'Veuillez compléter le reCAPTCHA' });
      return;
    }

    setIsLoading(true);
    try {
      if (resetStep === 1) {
        const response = await axios.post('http://localhost:8080/api/auth/admin/reset-password', {
          identifier: formData.identifier,
          recaptchaResponse
        });
        if (!response.data.success) throw new Error(response.data.message);
        setResetStep(2);
        startCountdown();
      } else if (resetStep === 2) {
        const response = await axios.post('http://localhost:8080/api/auth/user/verify-code', {
          code: formData.code,
          email: formData.identifier
        });
        if (!response.data.success) throw new Error(response.data.message);
        setResetStep(3);
      } else if (resetStep === 3) {
        const response = await axios.post('http://localhost:8080/api/auth/user/new-password', {
          token: formData.code,
          newPassword: formData.newPassword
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

  const handleResendCode = async () => {
    if (countdown > 0) return;
    setIsLoading(true);
    try {
      const response = await axios.post('http://localhost:8080/api/auth/admin/reset-password', {
        identifier: formData.identifier,
        recaptchaResponse: recaptchaRef.current.getValue()
      });
      if (!response.data.success) throw new Error(response.data.message);
      startCountdown();
    } catch (error) {
      setErrors({ server: error.response?.data?.message || 'Erreur lors de l\'envoi' });
    } finally {
      setIsLoading(false);
    }
  };

  const getStepTitle = () => {
    switch (resetStep) {
      case 1: return 'Récupération de compte';
      case 2: return 'Vérification du code';
      case 3: return 'Nouveau mot de passe';
      default: return 'Réinitialisation';
    }
  };

  const getStepSubtitle = () => {
    switch (resetStep) {
      case 1: return 'Saisissez votre email ou NIF pour recevoir un code de récupération';
      case 2: return 'Un code à 6 chiffres a été envoyé à votre adresse email';
      case 3: return 'Créez un nouveau mot de passe sécurisé pour votre compte';
      default: return '';
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-wrapper reset-wrapper">
        <div className="left-panel">
          <div className="logo"></div>
          <h1 className="left-title">Récupération Sécurisée</h1>
          <p className="left-subtitle">
            Système de réinitialisation de mot de passe - Direction Générale des Impôts Madagascar
          </p>
          <div className="security-icons">
            <div className="security-item">
              <FaShieldAlt />
              <span>Sécurisé</span>
            </div>
            <div className="security-item">
              <FaKey />
              <span>Crypté</span>
            </div>
          </div>
        </div>
        
        <div className="right-panel">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="back-button">
              <a href="/login" className="back-link">
                <FaArrowLeft />
                Retour à la connexion
              </a>
            </div>

            <h2 className="form-title">{getStepTitle()}</h2>
            <p className="form-subtitle">{getStepSubtitle()}</p>

            <div className="progress-indicator">
              {[1, 2, 3].map((step) => (
                <div key={step} className={`progress-dot ${step <= resetStep ? 'active' : ''}`}>
                  {step}
                </div>
              ))}
            </div>

            {showSuccess && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="success-message"
              >
                <FaCheckCircle />
                Mot de passe réinitialisé avec succès ! Redirection vers la connexion...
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
                {resetStep === 1 && (
                  <motion.div
                    key="step1"
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="input-group">
                      <div className="input-icon">
                        <FaEnvelope />
                      </div>
                      <input
                        type="text"
                        placeholder="Email ou NIF (10 chiffres)"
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
                      {!errors.identifier && formData.identifier && (
                        <div className="helper-text">
                          {/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.identifier) ? 'Format email valide' : /^\d{10}$/.test(formData.identifier) ? 'Format NIF valide' : 'Vérifiez le format'}
                        </div>
                      )}
                    </div>

                    <div className="recaptcha-container">
                      <ReCAPTCHA
                        ref={recaptchaRef}
                        sitekey="6LdENawrAAAAAFSbqCWCKpgEjzNBw6QCQaxN5RSp"
                      />
                      {errors.recaptcha && (
                        <div className="error-message">
                          <FaExclamationTriangle />
                          {errors.recaptcha}
                        </div>
                      )}
                    </div>

                    <div className="info-box">
                      <FaShieldAlt />
                      <div>
                        <h4>Processus sécurisé</h4>
                        <p>Un code de vérification sera envoyé à l'adresse email associée à votre compte.</p>
                      </div>
                    </div>
                  </motion.div>
                )}

                {resetStep === 2 && (
                  <motion.div
                    key="step2"
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="verification-info">
                      <div className="email-sent">
                        <FaEnvelope />
                        <span>Code envoyé à {formData.identifier}</span>
                      </div>
                    </div>

                    <div className="input-group">
                      <div className="input-icon">
                        <FaKey />
                      </div>
                      <input
                        type="text"
                        placeholder="Code à 6 chiffres"
                        value={formData.code || ''}
                        onChange={(e) => {
                          const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                          handleInputChange('code', value);
                        }}
                        className={`input code-input ${errors.code ? 'input-error' : ''}`}
                        maxLength="6"
                        autoComplete="off"
                      />
                      {errors.code && (
                        <div className="error-message">
                          <FaExclamationTriangle />
                          {errors.code}
                        </div>
                      )}
                    </div>

                    <div className="resend-section">
                      <p>Vous n'avez pas reçu le code ?</p>
                      <button
                        type="button"
                        onClick={handleResendCode}
                        disabled={countdown > 0 || isLoading}
                        className="resend-button"
                      >
                        {countdown > 0 
                          ? `Renvoyer dans ${countdown}s` 
                          : isLoading 
                            ? 'Envoi...' 
                            : 'Renvoyer le code'
                        }
                      </button>
                    </div>

                    <div className="info-box warning">
                      <FaExclamationTriangle />
                      <div>
                        <h4>Code temporaire</h4>
                        <p>Ce code expire dans 15 minutes. Vérifiez aussi vos courriers indésirables.</p>
                      </div>
                    </div>
                  </motion.div>
                )}

                {resetStep === 3 && (
                  <motion.div
                    key="step3"
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    transition={{ duration: 0.3 }}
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
                        placeholder="Confirmer le nouveau mot de passe"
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
              </AnimatePresence>

              <button
                onClick={handleSubmit}
                disabled={isLoading}
                className={`button ${isLoading ? 'button-loading' : ''}`}
              >
                {isLoading 
                  ? '🔄 Traitement...' 
                  : resetStep === 1 
                    ? '📧 Envoyer le code'
                    : resetStep === 2 
                      ? '🔍 Vérifier le code'
                      : '🔒 Réinitialiser le mot de passe'
                }
              </button>

              {resetStep > 1 && (
                <button
                  type="button"
                  onClick={() => setResetStep(resetStep - 1)}
                  className="secondary-button"
                >
                  ← Étape précédente
                </button>
              )}

              <div className="center-links">
                <a href="/register" className="link">Pas encore de compte ? S'inscrire</a>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Reset;