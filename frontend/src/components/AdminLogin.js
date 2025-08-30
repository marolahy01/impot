import React, { useState, useContext } from 'react';
import { FaUser, FaLock, FaEye, FaEyeSlash, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';
import { motion } from 'framer-motion';
import ReCAPTCHA from 'react-google-recaptcha';
import { AuthContext } from '../App';
import './Auth.css';

const AdminLogin = () => {
  const [formData, setFormData] = useState({ identifier: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [recaptchaToken, setRecaptchaToken] = useState('');
  const { adminLogin } = useContext(AuthContext);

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
    if (!recaptchaToken) newErrors.recaptcha = 'Veuillez vérifier le reCAPTCHA';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      const redirectPath = await adminLogin({ 
        identifier: formData.identifier, 
        password: formData.password, 
        recaptchaToken 
      });
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        window.location.href = redirectPath;
      }, 3000);
    } catch (error) {
      console.error('Admin login error:', error);
      setErrors({ server: error.message || 'Erreur de connexion au serveur. Vérifiez votre réseau ou réessayez.' });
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
          <h1 className="left-title">Centre Fiscal A - Admin</h1>
          <p className="left-subtitle">Système ISI - Gestion administrateur</p>
        </div>
        <div className="right-panel">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="form-title">Connexion Admin 🔒</h2>
            <p className="form-subtitle">Accédez à l'espace administrateur</p>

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
                <a href="/login" className="link">Connexion Utilisateur</a>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;