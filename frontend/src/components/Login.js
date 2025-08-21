import React, { useState, useRef } from 'react';
import { FaUser, FaLock, FaEye, FaEyeSlash, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';
import ReCAPTCHA from 'react-google-recaptcha';
import { motion } from 'framer-motion';
import axios from 'axios';
import './Login.css';

const Login = () => {
  const [formData, setFormData] = useState({ identifier: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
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
    if (!formData.identifier) newErrors.identifier = 'Email ou NIF requis';
    if (!formData.password) newErrors.password = 'Mot de passe requis';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    const recaptchaResponse = recaptchaRef.current.getValue();
    if (!recaptchaResponse) {
      setErrors({ ...errors, recaptcha: 'Veuillez compléter le reCAPTCHA' });
      return;
    }

    setIsLoading(true);
    try {
      const response = await axios.post('http://localhost:8080/api/auth/user/login', {
        identifier: formData.identifier,
        password: formData.password,
        recaptchaResponse
      });
      localStorage.setItem('token', response.data.data.token);
      setIsLoading(false);
      setShowSuccess(true);
      setTimeout(() => {
        window.location.href = '/dashboard';
      }, 3000);
    } catch (error) {
      setIsLoading(false);
      setErrors({ server: error.response?.data?.message || 'Erreur lors de la connexion' });
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-wrapper">
        <div className="left-panel">
          <div className="logo"></div>
          <h1 className="left-title">Centre Fiscal A</h1>
          <p className="left-subtitle">
            Système ISI - Gestion sécurisée de vos déclarations fiscales
          </p>
        </div>
        <div className="right-panel">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="form-title">Connexion Sécurisée 🔒</h2>
            <p className="form-subtitle">Accédez à votre espace contribuable</p>

            {showSuccess && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="success-message"
              >
                <FaCheckCircle />
                Connexion réussie ! Redirection en cours...
              </motion.div>
            )}

            {errors.server && (
              <div className="error-message">
                <FaExclamationTriangle />
                {errors.server}
              </div>
            )}

            <div className="form">
              <div className="input-group">
                <div className="input-icon">
                  <FaUser />
                </div>
                <input
                  type="text"
                  placeholder="Email ou NIF"
                  value={formData.identifier}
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

              <div className="input-group">
                <div className="input-icon">
                  <FaLock />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Mot de passe"
                  value={formData.password}
                  onChange={(e) => handleInputChange('password', e.target.value)}
                  className={`input ${errors.password ? 'input-error' : ''}`}
                />
                <div 
                  className="eye-icon" 
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </div>
                {errors.password && (
                  <div className="error-message">
                    <FaExclamationTriangle />
                    {errors.password}
                  </div>
                )}
              </div>

              <div className="recaptcha-container">
                <ReCAPTCHA
                  ref={recaptchaRef}
                  sitekey="6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI"
                />
                {errors.recaptcha && (
                  <div className="error-message">
                    <FaExclamationTriangle />
                    {errors.recaptcha}
                  </div>
                )}
              </div>

              <button
                onClick={handleSubmit}
                disabled={isLoading}
                className={`button ${isLoading ? 'button-loading' : ''}`}
              >
                {isLoading ? '🔄 Vérification...' : '✅ Connexion'}
              </button>

              <div className="links">
                <a href="/register" className="link">Créer un compte</a>
                <a href="/reset" className="link">Mot de passe oublié ?</a>
                <a href="/admin/login" className="link">Connexion Admin</a>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Login;