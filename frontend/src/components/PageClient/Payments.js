import React, { useState } from 'react';
import { FaCreditCard, FaPaypal, FaUniversity, FaCheckCircle, FaClock, FaExclamationTriangle } from 'react-icons/fa';
import { motion } from 'framer-motion';
import './Payments.css';

function Payments() {
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('card');

  const pendingPayments = [
    { id: 1, type: 'TVA Trimestrielle', amount: 850.25, dueDate: '2024-03-31', urgent: true },
    { id: 2, type: 'Impôt sur le revenu', amount: 1250.50, dueDate: '2024-04-15', urgent: false },
    { id: 3, type: 'Taxe professionnelle', amount: 350.00, dueDate: '2024-04-30', urgent: false }
  ];

  const paymentHistory = [
    { id: 1, type: 'TVA', amount: 450.75, date: '2024-02-28', status: 'Payé', method: 'Carte bancaire' },
    { id: 2, type: 'Impôt revenus', amount: 1100.00, date: '2024-02-15', status: 'Payé', method: 'Virement' },
    { id: 3, type: 'Taxe professionnelle', amount: 300.00, date: '2024-01-31', status: 'Payé', method: 'PayPal' }
  ];

  const handlePayment = (payment) => {
    setSelectedPayment(payment);
  };

  const processPayment = () => {
    alert(`Paiement de ${selectedPayment.amount.toFixed(2)} € effectué avec succès !`);
    setSelectedPayment(null);
  };

  return (
    <div className="payments">
      <div className="payments-container">
        <motion.div 
          className="payments-header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1>Paiements</h1>
          <div className="payments-summary">
            <div className="summary-item">
              <span className="summary-label">Total à payer</span>
              <span className="summary-value">
                {pendingPayments.reduce((sum, p) => sum + p.amount, 0).toFixed(2)} €
              </span>
            </div>
          </div>
        </motion.div>

        <div className="payments-grid">
          <motion.div 
            className="payments-card pending-payments"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <h2>Paiements en attente</h2>
            <div className="payments-list">
              {pendingPayments.map((payment) => (
                <div key={payment.id} className={`payment-item ${payment.urgent ? 'urgent' : ''}`}>
                  <div className="payment-info">
                    <div className="payment-details">
                      <span className="payment-type">{payment.type}</span>
                      <span className="payment-due">Échéance: {payment.dueDate}</span>
                      {payment.urgent && (
                        <span className="urgent-badge">
                          <FaExclamationTriangle /> Urgent
                        </span>
                      )}
                    </div>
                    <div className="payment-amount">
                      {payment.amount.toFixed(2)} €
                    </div>
                  </div>
                  <button 
                    className="pay-btn"
                    onClick={() => handlePayment(payment)}
                  >
                    Payer maintenant
                  </button>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div 
            className="payments-card payment-history"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <h2>Historique des paiements</h2>
            <div className="history-list">
              {paymentHistory.map((payment) => (
                <div key={payment.id} className="history-item">
                  <div className="history-info">
                    <FaCheckCircle className="status-icon paid" />
                    <div className="history-details">
                      <span className="history-type">{payment.type}</span>
                      <span className="history-date">{payment.date}</span>
                      <span className="history-method">{payment.method}</span>
                    </div>
                  </div>
                  <div className="history-amount">
                    {payment.amount.toFixed(2)} €
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {selectedPayment && (
          <motion.div 
            className="payment-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            onClick={() => setSelectedPayment(null)}
          >
            <motion.div 
              className="payment-modal"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-header">
                <h3>Paiement - {selectedPayment.type}</h3>
                <button 
                  className="close-btn"
                  onClick={() => setSelectedPayment(null)}
                >
                  ×
                </button>
              </div>

              <div className="modal-content">
                <div className="payment-details-modal">
                  <div className="detail-row">
                    <span>Type de taxe:</span>
                    <span>{selectedPayment.type}</span>
                  </div>
                  <div className="detail-row">
                    <span>Montant:</span>
                    <span className="amount">{selectedPayment.amount.toFixed(2)} €</span>
                  </div>
                  <div className="detail-row">
                    <span>Échéance:</span>
                    <span>{selectedPayment.dueDate}</span>
                  </div>
                </div>

                <div className="payment-methods">
                  <h4>Méthode de paiement</h4>
                  <div className="methods-grid">
                    <label className={`method-card ${paymentMethod === 'card' ? 'selected' : ''}`}>
                      <input 
                        type="radio" 
                        name="paymentMethod" 
                        value="card"
                        checked={paymentMethod === 'card'}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                      />
                      <FaCreditCard />
                      <span>Carte bancaire</span>
                    </label>
                    
                    <label className={`method-card ${paymentMethod === 'bank' ? 'selected' : ''}`}>
                      <input 
                        type="radio" 
                        name="paymentMethod" 
                        value="bank"
                        checked={paymentMethod === 'bank'}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                      />
                      <FaUniversity />
                      <span>Virement</span>
                    </label>
                    
                    <label className={`method-card ${paymentMethod === 'paypal' ? 'selected' : ''}`}>
                      <input 
                        type="radio" 
                        name="paymentMethod" 
                        value="paypal"
                        checked={paymentMethod === 'paypal'}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                      />
                      <FaPaypal />
                      <span>PayPal</span>
                    </label>
                  </div>
                </div>

                {paymentMethod === 'card' && (
                  <div className="card-form">
                    <div className="form-row">
                      <div className="form-group">
                        <label>Numéro de carte</label>
                        <input type="text" placeholder="1234 5678 9012 3456" />
                      </div>
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label>Date d'expiration</label>
                        <input type="text" placeholder="MM/AA" />
                      </div>
                      <div className="form-group">
                        <label>CVV</label>
                        <input type="text" placeholder="123" />
                      </div>
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label>Nom sur la carte</label>
                        <input type="text" placeholder="John Doe" />
                      </div>
                    </div>
                  </div>
                )}

                {paymentMethod === 'bank' && (
                  <div className="bank-info">
                    <p>Effectuez votre virement vers:</p>
                    <div className="bank-details">
                      <div className="bank-row">
                        <strong>IBAN:</strong> FR76 1234 5678 9012 3456 7890 123
                      </div>
                      <div className="bank-row">
                        <strong>BIC:</strong> BNPAFRPP
                      </div>
                      <div className="bank-row">
                        <strong>Référence:</strong> TAX-{selectedPayment.id}-2024
                      </div>
                    </div>
                  </div>
                )}

                {paymentMethod === 'paypal' && (
                  <div className="paypal-info">
                    <p>Vous serez redirigé vers PayPal pour finaliser le paiement.</p>
                  </div>
                )}
              </div>

              <div className="modal-footer">
                <button 
                  className="cancel-btn"
                  onClick={() => setSelectedPayment(null)}
                >
                  Annuler
                </button>
                <button 
                  className="confirm-btn"
                  onClick={processPayment}
                >
                  Confirmer le paiement
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

export default Payments;