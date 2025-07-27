import React from 'react';
import { FaCheck, FaArrowLeft } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import './styles.css';

const ConfirmationViaEmail = () => {
  const navigate = useNavigate();

  const handleConfirm = () => {
    navigate('/dashboard'); // Redirection après confirmation
  };

  const handleBack = () => {
    navigate('/register');
  };

  return (
    <div className="app-container">
      <div className="form-container">
        <div className="container">
          <div className="logo"></div>
          <h2>Confirmation par email</h2>
          <p>Veuillez vérifier votre email pour confirmer votre compte.</p>
          <button onClick={handleConfirm}>
            <FaCheck className="icon" /> Confirmer
          </button>
          <div className="navigation-buttons">
            <button className="back-button" onClick={handleBack}>
              <FaArrowLeft className="icon" /> Retour
            </button>
          </div>
          <div className="footer-text">© 2025 DGI - Tous droits réservés</div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationViaEmail;