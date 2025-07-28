import React from 'react';
import Chatbot from './Chatbot';

const ErrorPage = () => {
  return (
    <div className="page-container">
      <h1>Erreur / Accès Refusé</h1>
      <p>Désolé, vous n'avez pas l'autorisation d'accéder à cette page.</p>
      <button onClick={() => window.history.back()}>Retour</button>
      <Chatbot />
    </div>
  );
};

export default ErrorPage;