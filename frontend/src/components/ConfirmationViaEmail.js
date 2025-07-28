import React, { useState } from 'react';
import { FaCheckCircle, FaArrowLeft } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import LanguageSelector from './LanguageSelector';
import Footer from './Footer';
import './styles.css';

const ConfirmationViaEmail = ({ language, setLanguage }) => {
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const translations = {
    fr: {
      title: 'Confirmation par email',
      message: 'Veuillez vérifier votre email pour confirmer votre compte.',
      confirm: 'Confirmer',
      back: 'Retour',
    },
    mg: {
      title: 'Fanamafisana amin’ny email',
      message: 'Hamafiso ny kaontinao amin’ny alalan’ny fandefasana mailaka.',
      confirm: 'Hamafy',
      back: 'Hiverina',
    },
  };

  const handleConfirm = async () => {
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      navigate('/dashboard');
    }, 1000);
  };

  const handleBack = () => {
    navigate('/register');
  };

  return (
    <div className="app-container">
      <div className="form-container">
        <div className="container">
          <div className="language-selector-wrapper">
            <LanguageSelector language={language} setLanguage={setLanguage} />
          </div>
          <div className="logo" aria-label="Logo" />
          <h2>{translations[language].title}</h2>
          <p>{translations[language].message}</p>
          <button onClick={handleConfirm} disabled={isLoading} className={isLoading ? 'loading' : ''}>
            <FaCheckCircle className="icon" /> {isLoading ? 'Chargement...' : translations[language].confirm}
          </button>
          <div className="navigation-buttons">
            <button className="back-button" onClick={handleBack} disabled={isLoading}>
              <FaArrowLeft className="icon" /> {translations[language].back}
            </button>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default ConfirmationViaEmail;