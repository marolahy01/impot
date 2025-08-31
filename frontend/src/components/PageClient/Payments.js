import React, { useState, useEffect, useContext } from 'react';
import { FaCreditCard, FaPaypal, FaUniversity, FaExclamationTriangle } from 'react-icons/fa';
import { motion } from 'framer-motion';
import axios from 'axios';
import { AuthContext } from '../../App';
import './Payments.css';

function Payments() {
  const { token } = useContext(AuthContext);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [pendingPayments, setPendingPayments] = useState([]);
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [userData, setUserData] = useState({ id: null, balance: 0 });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        // Fetch user info to get balance
        const userResponse = await axios.get(`${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/auth/user/me`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setUserData({ id: userResponse.data.data.id, balance: userResponse.data.data.balance });

        // Fetch user payments
        const paymentsResponse = await axios.get(`${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/payments/user/${userResponse.data.data.id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const payments = paymentsResponse.data.data;
        setPendingPayments(payments.filter(p => p.status === 'en_attente').map(p => ({
          id: p.id,
          type: p.typeImpot,
          amount: p.paymentAmount,
          dueDate: p.dateCreation.split('T')[0],
          urgent: new Date(p.dateCreation) < new Date(new Date().setDate(new Date().getDate() + 7)),
          declarationId: p.declaration ? p.declaration.id : null
        })));
        setPaymentHistory(payments.filter(p => p.status !== 'en_attente').map(p => ({
          id: p.id,
          type: p.typeImpot,
          amount: p.paymentAmount,
          date: p.dateValidation ? p.dateValidation.split('T')[0] : p.dateCreation.split('T')[0],
          status: p.status === 'confirme' ? 'Payé' : 'Rejeté',
          method: p.methodePaiement
        })));
      } catch (err) {
        setError('Erreur lors du chargement des données');
      } finally {
        setIsLoading(false);
      }
    };

    if (token) {
      fetchData();
    }
  }, [token]);

  const handlePayment = (payment) => {
    setSelectedPayment(payment);
  };

  const processPayment = async () => {
    if (!selectedPayment) return;

    setIsLoading(true);
    try {
      const response = await axios.post(`${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/payments`, {
        userId: userData.id,
        declarationId: selectedPayment.declarationId,
        typeImpot: selectedPayment.type,
        amount: selectedPayment.amount,
        method: paymentMethod
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setUserData(prev => ({ ...prev, balance: prev.balance - selectedPayment.amount }));
        setPendingPayments(prev => prev.filter(p => p.id !== selectedPayment.id));
        setPaymentHistory(prev => [...prev, {
          id: response.data.data.id,
          type: selectedPayment.type,
          amount: selectedPayment.amount,
          date: new Date().toISOString().split('T')[0],
          status: 'Payé',
          method: paymentMethod
        }]);
        setSelectedPayment(null);
        alert(`Paiement de ${selectedPayment.amount.toFixed(2)} MGA effectué avec succès !`);
      }
    } catch (err) {
      setError('Erreur lors du traitement du paiement');
    } finally {
      setIsLoading(false);
    }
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
              <span className="summary-label">Solde disponible</span>
              <span className="summary-value">{userData.balance.toFixed(2)} MGA</span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Total à payer</span>
              <span className="summary-value">
                {pendingPayments.reduce((sum, p) => sum + p.amount, 0).toFixed(2)} MGA
              </span>
            </div>
          </div>
        </motion.div>

        {error && (
          <div className="error-message">
            <FaExclamationTriangle />
            {error}
          </div>
        )}

        {isLoading ? (
          <p>Chargement...</p>
        ) : (
          <div className="payments-grid">
            <motion.div 
              className="payments-card pending-payments"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <h2>Paiements en attente</h2>
              {pendingPayments.length === 0 ? (
                <p>Aucun paiement en attente</p>
              ) : (
                <div className="payments-list">
                  {pendingPayments.map(payment => (
                    <div key={payment.id} className={`payment-item ${payment.urgent ? 'urgent' : ''}`}>
                      <div className="payment-info">
                        <span className="payment-type">{payment.type}</span>
                        <span className="payment-amount">{payment.amount.toFixed(2)} MGA</span>
                        <span className="payment-date">Échéance: {payment.dueDate}</span>
                        {payment.urgent && (
                          <span className="urgent-tag">
                            <FaExclamationTriangle /> Urgent
                          </span>
                        )}
                      </div>
                      <button className="pay-btn" onClick={() => handlePayment(payment)}>
                        Payer maintenant
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>

            <motion.div 
              className="payments-card payment-history"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              <h2>Historique des paiements</h2>
              {paymentHistory.length === 0 ? (
                <p>Aucun historique de paiement</p>
              ) : (
                <div className="history-list">
                  {paymentHistory.map(payment => (
                    <div key={payment.id} className="history-item">
                      <div className="history-info">
                        <span className="history-type">{payment.type}</span>
                        <span className="history-amount">{payment.amount.toFixed(2)} MGA</span>
                        <span className="history-date">{payment.date}</span>
                        <span className={`history-status ${payment.status.toLowerCase()}`}>
                          {payment.status}
                        </span>
                      </div>
                      <span className="history-method">{payment.method}</span>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </div>
        )}

        {selectedPayment && (
          <motion.div 
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <motion.div 
              className="payment-modal"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              <h3>Payer {selectedPayment.amount.toFixed(2)} MGA pour {selectedPayment.type}</h3>
              <div className="payment-methods">
                <button 
                  className={`method-btn ${paymentMethod === 'card' ? 'active' : ''}`}
                  onClick={() => setPaymentMethod('card')}
                >
                  <FaCreditCard /> Carte bancaire
                </button>
                <button 
                  className={`method-btn ${paymentMethod === 'bank' ? 'active' : ''}`}
                  onClick={() => setPaymentMethod('bank')}
                >
                  <FaUniversity /> Virement bancaire
                </button>
                <button 
                  className={`method-btn ${paymentMethod === 'paypal' ? 'active' : ''}`}
                  onClick={() => setPaymentMethod('paypal')}
                >
                  <FaPaypal /> PayPal
                </button>
              </div>

              <div className="payment-form">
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
                  disabled={isLoading}
                >
                  {isLoading ? 'Traitement...' : 'Confirmer le paiement'}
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