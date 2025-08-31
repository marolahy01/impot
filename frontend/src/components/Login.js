import React, { useState, useContext } from 'react';
import { FaUser, FaLock, FaEye, FaEyeSlash, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';
import { motion } from 'framer-motion';
import ReCAPTCHA from 'react-google-recaptcha';
import { AuthContext } from '../App';
import axios from 'axios';
import axiosRetry from 'axios-retry';
import './Auth.css';

// Configure axios-retry
axiosRetry(axios, {
  retries: 3,
  retryDelay: (retryCount) => retryCount * 1000,
  retryCondition: (error) => {
    return axiosRetry.isNetworkOrIdempotentRequestError(error) || (error.response && error.response.status >= 500);
  },
});

const Login = () => {
  const [formData, setFormData] = useState({ identifier: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [recaptchaToken, setRecaptchaToken] = useState('');
  const { login } = useContext(AuthContext);

  const handleInputChange = (field, value) => {
    const processedValue = typeof value === 'string' ? value.trim() : value;
    setFormData({ ...formData, [field]: processedValue });
    if (errors[field]) {
      setErrors({ ...errors, [field]: null });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.identifier) newErrors.identifier = 'Email ou NIF requis';
    if (!formData.password) newErrors.password = 'Mot de passe requis';
    if (!recaptchaToken) newErrors.recaptcha = 'Veuillez vérifier le reCAPTCHA';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      console.log('Sending login request:', {
        identifier: formData.identifier,
        password: '****',
        recaptchaToken: recaptchaToken ? '****' : 'missing'
      });

      const redirectPath = await login({ 
        identifier: formData.identifier, 
        password: formData.password, 
        recaptchaToken 
      });

      console.log('Login response:', redirectPath);

      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        window.location.href = redirectPath || '/client/dashboard'; // Fallback to client dashboard
      }, 3000);
    } catch (error) {
      console.error('Login error:', {
        message: error.message,
        code: error.code,
        response: error.response ? {
          status: error.response.status,
          data: error.response.data,
          headers: error.response.headers
        } : null
      });
      let errorMessage = 'Erreur de connexion au serveur. Vérifiez votre réseau ou réessayez.';
      if (error.code === 'ERR_NETWORK') {
        errorMessage = 'Impossible de contacter le serveur. Vérifiez si le serveur est en cours d\'exécution sur http://localhost:8080.';
      } else if (error.response) {
        if (error.response.status === 400) {
          errorMessage = error.response.data.message || 'Email/NIF ou mot de passe incorrect.';
          if (error.response.data.message.includes('Utilisateur non trouvé')) {
            errorMessage = 'Email ou NIF non reconnu.';
          } else if (error.response.data.message.includes('Mot de passe incorrect')) {
            errorMessage = 'Mot de passe incorrect.';
          }
        } else if (error.response.status >= 500) {
          errorMessage = 'Erreur interne du serveur. Veuillez réessayer plus tard.';
        } else if (error.response.status === 403) {
          errorMessage = 'Accès refusé. Vérifiez la configuration CORS ou les permissions du serveur.';
        } else if (error.response.status === 404) {
          errorMessage = 'Endpoint non trouvé. Vérifiez si l\'URL http://localhost:8080/api/auth/user/login est correcte.';
        }
      }
      setErrors({ server: errorMessage });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRecaptchaChange = (token) => {
    setRecaptchaToken(token);
    if (errors.recaptcha) {
      setErrors({ ...errors, recaptcha: null });
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-wrapper">
        <div className="left-panel">
          <div className="logo"></div>
          <h1 className="left-title">Centre Fiscal A</h1>
          <p className="left-subtitle">Système ISI - Gestion sécurisée de vos déclarations fiscales</p>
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
                className="success-message"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
              >
                <FaCheckCircle />
                Connexion réussie ! Redirection...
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