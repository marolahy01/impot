import React, { useState } from 'react';
import { FaPhone } from 'react-icons/fa';
import ReCAPTCHA from 'react-google-recaptcha';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import LanguageSelector from './LanguageSelector';
import Footer from './Footer';
import './styles.css';

const ForgotPassword = ({ setLanguage, language }) => {
  const [identifier, setIdentifier] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [recaptchaToken, setRecaptchaToken] = useState(null);
  const navigate = useNavigate();

  const translations = {
    fr: {
      forgot: 'Mot de passe oublié',
      identifier: 'Email ou NIF',
      submit: 'Envoyer le lien de réinitialisation',
      fillIdentifier: 'Veuillez entrer votre email ou NIF.',
      invalidIdentifier: 'L’identifiant doit être un email valide ou un NIF de 12 chiffres.',
      resetSuccess: 'Un lien de réinitialisation a été envoyé à votre adresse email.',
      recaptchaError: 'Veuillez vérifier que vous n’êtes pas un robot.',
      backToLogin: 'Retour à la connexion',
    },
    mg: {
      forgot: 'Hadino ny teny miafina',
      identifier: 'Email na NIF',
      submit: 'Mandefasa rohy hamerenana',
      fillIdentifier: 'Ampidiro ny email na NIF anao.',
      invalidIdentifier: 'Ny anarana na NIF dia tokony ho email marina na NIF misy isa 12.',
      resetSuccess: 'Nalefa tamin’ny mailakao ny rohy hamerenana.',
      recaptchaError: 'Hamafiso fa tsy robot ianao.',
      backToLogin: 'Hiverina amin’ny fidirana',
    },
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsLoading(true);

    if (!recaptchaToken) {
      setError(translations[language].recaptchaError);
      setIsLoading(false);
    } else if (!identifier) {
      setError(translations[language].fillIdentifier);
      setIsLoading(false);
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier) && !/^\d{12}$/.test(identifier)) {
      setError(translations[language].invalidIdentifier);
      setIsLoading(false);
    } else {
      // Simulate API call
      setTimeout(() => {
        setSuccess(translations[language].resetSuccess);
        setIsLoading(false);
        setTimeout(() => {
          setSuccess('');
          navigate('/login');
        }, 2000);
      }, 1000);
    }
  };

  return (
    <div className="app-container">
      <motion.div
        className="container"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="language-selector-wrapper">
          <LanguageSelector language={language} setLanguage={setLanguage} />
        </div>
        <div className="logo" aria-label="Logo" />
        <h2>{translations[language].forgot}</h2>
        <form onSubmit={handleForgotPassword}>
          <div className="input-group">
            <FaPhone className="input-icon" />
            <input
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={translations[language].identifier}
              className={
                identifier && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier) && !/^\d{12}$/.test(identifier) && error
                  ? 'error-border'
                  : ''
              }
              aria-label="Email ou NIF"
              autoComplete="email"
            />
          </div>
          <div className="recaptcha">
            <ReCAPTCHA
              sitekey={process.env.REACT_APP_RECAPTCHA_KEY || 'YOUR_RECAPTCHA_SITE_KEY'}
              onChange={(token) => setRecaptchaToken(token)}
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
            className={isLoading ? 'loading' : ''}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {isLoading ? 'Chargement...' : translations[language].submit}
          </motion.button>
          <div className="navigation-buttons">
            <motion.button
              type="button"
              className="back-button login-link"
              onClick={() => navigate('/login')}
              disabled={isLoading}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {translations[language].backToLogin}
            </motion.button>
          </div>
        </form>
      </motion.div>
      <Footer />
    </div>
  );
};

export default ForgotPassword;