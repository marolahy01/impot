import React, { useState } from 'react';
import { FaCheck, FaArrowLeft } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import './styles.css';

const ConfirmationViaEmail = () => {
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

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
          <div className="logo" aria-label="Logo" />
          <h2>Confirmation par email</h2>
          <p>Veuillez vérifier votre email pour confirmer votre compte.</p>
          <button onClick={handleConfirm} disabled={isLoading} className={isLoading ? 'loading' : ''}>
            <FaCheck className="icon" /> {isLoading ? 'Chargement...' : 'Confirmer'}
          </button>
          <div className="navigation-buttons">
            <button className="back-button" onClick={handleBack} disabled={isLoading}>
              <FaArrowLeft className="icon" /> Retour
            </button>
          </div>
          <div className="footer">
            <p>
              © {new Date().getFullYear()} DGI -{' '}
              <a href="/legal" className="footer-link">Mentions légales</a> |{' '}
              <a href="/contact" className="footer-link">Contact</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationViaEmail;