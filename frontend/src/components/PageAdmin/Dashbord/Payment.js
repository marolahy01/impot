import React from 'react';
import Chatbot from './Chatbot';

const Payment = () => {
  return (
    <div className="page-container">
      <h1>Paiement</h1>
      <div className="payment-details">
        <p>Montant dû : 500,000 Ar</p>
        <select>
          <option>Orange Money</option>
          <option>Mvola</option>
          <option>Banque</option>
        </select>
        <button>Effectuer le paiement</button>
        <p>Statut : En attente</p>
      </div>
      <Chatbot />
    </div>
  );
};

export default Payment;