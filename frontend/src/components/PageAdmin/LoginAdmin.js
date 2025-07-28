import React, { useState } from 'react';
import { FaUserCircle, FaKey } from 'react-icons/fa';
import ReCAPTCHA from 'react-google-recaptcha';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Footer from '../Footer';
import LanguageSelector from '../LanguageSelector';
import './styleAdmin.css';

const LoginAdmin = ({ setLanguage, language }) => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [recaptchaToken, setRecaptchaToken] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const translations = {
    fr: {
      login: 'Connexion Administrateur',
      identifier: 'Email',
      password: 'Mot de passe ',
      submit: 'Se connecter ',
      forgot: 'Mot de passe oublié ?',
      fillAllFields: 'Veuillez remplir tous les champs pour l\'admin.',
      invalidCredentials: 'Email ou mot de passe incorrect.',
      loginSuccess: 'Connexion réussie ! Redirection...',
      recaptchaError: 'Veuillez vérifier que vous n’êtes pas un robot.',
    },
    mg: {
      login: 'Fidirana Mpandrindra',
      identifier: 'Email',
      password: 'Teny miafina ',
      submit: 'Hiditra ',
      forgot: 'Hadino ny teny miafina ?',
      fillAllFields: 'Fenoy ny saha rehetra ho an\'ny mpandrindra.',
      invalidCredentials: 'Email na teny miafina diso.',
      loginSuccess: 'Tafiditra soa aman-tsara ! Manodina...',
      recaptchaError: 'Hamafiso fa tsy robot ianao.',
    },
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsLoading(true);

    if (!recaptchaToken) {
      setError(translations[language].recaptchaError);
      setIsLoading(false);
    } else if (!identifier || !password) {
      setError(translations[language].fillAllFields);
      setIsLoading(false);
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier)) {
      setError(translations[language].invalidCredentials);
      setIsLoading(false);
    } else {
      // Simulate API call
      setTimeout(() => {
        setSuccess(translations[language].loginSuccess);
        setIsLoading(false);
        setTimeout(() => {
          setSuccess('');
          navigate('/admin-dashboard');
        }, 2000);
      }, 1000);
    }
  };

  const handleForgotPasswordClick = () => {
    console.log('Navigating to forgot password');
    navigate('/forgot-password-admin');
  };

  return (
    <div className="app-container">
      <motion.div
        className="container login-container"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="language-selector-wrapper">
          <LanguageSelector language={language} setLanguage={setLanguage} />
        </div>
        <div className="logo" aria-label="Logo Admin" />
        <h2>{translations[language].login}</h2>
        <form onSubmit={handleLogin}>
          <div className="input-group">
            <FaUserCircle className="input-icon" />
            <input
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={translations[language].identifier}
              className={
                identifier && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier) && error
                  ? 'error-border'
                  : ''
              }
              aria-label="Email Admin"
              autoComplete="username"
            />
          </div>
          <div className="input-group">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={translations[language].password}
              className={!password && error ? 'error-border' : ''}
              aria-label="Mot de passe Admin"
              autoComplete="current-password"
            />
            <FaKey className="password-icon" />
          </div>
          <div className="recaptcha">
            <ReCAPTCHA
              sitekey={process.env.REACT_APP_RECAPTCHA_KEY || 'YOUR_RECAPTCHA_SITE_KEY'}
              onChange={(token) => setRecaptchaToken(token)}
              aria-label="reCAPTCHA verification for Admin"
            />
          </div>
          {error && (
            <motion.p
              className="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
              role="alert"
            >
              {error}
            </motion.p>
          )}
          {success && (
            <motion.p
              className="success"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
              role="alert"
            >
              {success}
            </motion.p>
          )}
          <motion.button
            type="submit"
            disabled={isLoading}
            className={isLoading ? 'loading submit-button' : 'submit-button'}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {isLoading ? 'Chargement...' : translations[language].submit}
          </motion.button>
          <div className="links-group">
            <button
              type="button"
              className="forgot-link"
              onClick={handleForgotPasswordClick}
              disabled={isLoading}
            >
              {translations[language].forgot}
            </button>
          </div>
        </form>
      </motion.div>
      <Footer />
    </div>
  );
};

export default LoginAdmin;