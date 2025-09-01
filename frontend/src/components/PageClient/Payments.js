import React, { useState } from 'react';
import { 
  FaCreditCard, 
  FaPaypal, 
  FaUniversity, 
  FaExclamationTriangle, 
  FaMobileAlt, 
  FaWallet, 
  FaHistory, 
  FaTimes, 
  FaCheckCircle 
} from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import './Payments.css';

// Mobile Money Constants
const MOBILE_MONEY_NUMBERS = {
  'Airtel Money': '0330214962',
  'MVola': '0340214962',
  'Orange Money': '0320214962'
};

const PAYMENT_METHODS = [
  { id: 'mobile_money_airtel', label: 'Airtel Money', icon: FaMobileAlt, value: 'Airtel Money' },
  { id: 'mobile_money_mvola', label: 'MVola', icon: FaMobileAlt, value: 'MVola' },
  { id: 'mobile_money_orange', label: 'Orange Money', icon: FaMobileAlt, value: 'Orange Money' },
  { id: 'paypal', label: 'PayPal', icon: FaPaypal, value: 'PayPal' },
  { id: 'card', label: 'Carte bancaire', icon: FaCreditCard, value: 'Carte bancaire' }
];

function Payments() {
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState(null);
  const [userData, setUserData] = useState({ id: 1, balance: 5000000 });
  const [pendingPayments, setPendingPayments] = useState([
    {
      id: 'PAY-2024-001',
      type: 'TVA',
      amount: 2500000,
      dueDate: '2024-09-10',
      urgent: true,
      declarationId: 'DEC-2024-001'
    },
    {
      id: 'PAY-2024-002',
      type: 'IRSA',
      amount: 800000,
      dueDate: '2024-09-15',
      urgent: false,
      declarationId: 'DEC-2024-002'
    }
  ]);
  const [paymentHistory, setPaymentHistory] = useState([
    {
      id: 'PAY-2024-003',
      type: 'IS',
      amount: 15000000,
      date: '2024-08-12',
      status: 'confirme',
      method: 'Virement bancaire'
    },
    {
      id: 'PAY-2024-004',
      type: 'TVA',
      amount: 5200000,
      date: '2024-08-10',
      status: 'echec',
      method: 'Airtel Money'
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handlePayment = (payment) => {
    setSelectedPayment(payment);
    setPaymentMethod(null);
  };

  const processPayment = () => {
    if (!selectedPayment || !paymentMethod) {
      setError('Veuillez sélectionner une méthode de paiement');
      return;
    }

    setIsLoading(true);
    setError(null);

    setTimeout(() => {
      const newBalance = Math.max(0, userData.balance - selectedPayment.amount);
      setUserData(prev => ({ ...prev, balance: newBalance }));
      setPendingPayments(prev => prev.filter(p => p.id !== selectedPayment.id));
      setPaymentHistory(prev => [...prev, {
        id: `PAY-2024-${Math.random().toString().slice(2, 8)}`,
        type: selectedPayment.type,
        amount: selectedPayment.amount,
        date: new Date().toISOString().split('T')[0],
        status: 'confirme',
        method: paymentMethod
      }]);
      setSelectedPayment(null);
      setPaymentMethod(null);
      setIsLoading(false);
      alert(`Paiement de ${formatAmount(selectedPayment.amount)} effectué avec succès !`);
    }, 1000);
  };

  const formatAmount = (amount) => {
    return new Intl.NumberFormat('fr-FR').format(amount) + ' Ar';
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      confirme: { class: 'success', text: 'Payé', icon: FaCheckCircle },
      en_attente: { class: 'warning', text: 'En attente', icon: FaTimes },
      echec: { class: 'danger', text: 'Échoué', icon: FaExclamationTriangle }
    };

    const config = statusConfig[status] || statusConfig.echec;
    const IconComponent = config.icon;

    return (
      <span className={`status-badge ${config.class}`}>
        <IconComponent />
        {config.text}
      </span>
    );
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
          <h1>Gestion des Paiements</h1>
          <div className="payments-summary">
            <div className="summary-item">
              <FaWallet className="summary-icon" />
              <span className="summary-label">Solde disponible</span>
              <span className="summary-value">{formatAmount(userData.balance)}</span>
            </div>
            <div className="summary-item">
              <FaExclamationTriangle className="summary-icon" />
              <span className="summary-label">Total à payer</span>
              <span className="summary-value">
                {formatAmount(pendingPayments.reduce((sum, p) => sum + p.amount, 0))}
              </span>
            </div>
          </div>
        </motion.div>

        {error && (
          <motion.div 
            className="error-message"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <FaExclamationTriangle />
            {error}
          </motion.div>
        )}

        {isLoading ? (
          <div className="loading">Traitement en cours...</div>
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
                <p className="no-data">Aucun paiement en attente</p>
              ) : (
                <div className="payments-list">
                  {pendingPayments.map(payment => (
                    <motion.div 
                      key={payment.id} 
                      className={`payment-item ${payment.urgent ? 'urgent' : ''}`}
                      whileHover={{ scale: 1.02 }}
                      transition={{ type: 'spring', stiffness: 300 }}
                    >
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
                        <span className="payment-amount">{formatAmount(payment.amount)}</span>
                      </div>
                      <button 
                        className="pay-btn"
                        onClick={() => handlePayment(payment)}
                        disabled={userData.balance < payment.amount}
                      >
                        Payer maintenant
                      </button>
                    </motion.div>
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
              <h2><FaHistory /> Historique des paiements</h2>
              {paymentHistory.length === 0 ? (
                <p className="no-data">Aucun historique de paiement</p>
              ) : (
                <div className="history-list">
                  {paymentHistory.map(payment => (
                    <motion.div 
                      key={payment.id} 
                      className="history-item"
                      whileHover={{ scale: 1.02 }}
                      transition={{ type: 'spring', stiffness: 300 }}
                    >
                      <div className="history-info">
                        <div className="history-details">
                          <span className="history-type">{payment.type}</span>
                          <span className="history-date">{payment.date}</span>
                          {getStatusBadge(payment.status)}
                        </div>
                        <span className="history-amount">{formatAmount(payment.amount)}</span>
                      </div>
                      <span className="history-method">{payment.method}</span>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          </div>
        )}

        <AnimatePresence>
          {selectedPayment && (
            <motion.div 
              className="payment-modal-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <motion.div 
                className="payment-modal"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="modal-header">
                  <h3>Payer {formatAmount(selectedPayment.amount)} pour {selectedPayment.type}</h3>
                  <button 
                    className="close-btn"
                    onClick={() => {
                      setSelectedPayment(null);
                      setPaymentMethod(null);
                    }}
                  >
                    <FaTimes />
                  </button>
                </div>

                <div className="modal-content">
                  <div className="payment-details-modal">
                    <div className="detail-row">
                      <span>Type d'impôt</span>
                      <span>{selectedPayment.type}</span>
                    </div>
                    <div className="detail-row">
                      <span>Montant</span>
                      <span className="amount">{formatAmount(selectedPayment.amount)}</span>
                    </div>
                    <div className="detail-row">
                      <span>Échéance</span>
                      <span>{selectedPayment.dueDate}</span>
                    </div>
                  </div>

                  <div className="payment-methods">
                    <h4>Choisir une méthode de paiement</h4>
                    <div className="methods-grid">
                      {PAYMENT_METHODS.map(method => {
                        const IconComponent = method.icon;
                        return (
                          <div
                            key={method.id}
                            className={`method-card ${paymentMethod === method.value ? 'selected' : ''}`}
                            onClick={() => setPaymentMethod(method.value)}
                          >
                            <IconComponent />
                            <span>{method.label}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {paymentMethod && (
                    <motion.div 
                      className="payment-form"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      {paymentMethod.includes('Money') && (
                        <div className="bank-info">
                          <p>Effectuez votre paiement via {paymentMethod} :</p>
                          <div className="bank-details">
                            <div className="bank-row">
                              <strong>Numéro:</strong> {MOBILE_MONEY_NUMBERS[paymentMethod]}
                            </div>
                            <div className="bank-row">
                              <strong>Référence:</strong> TAX-{selectedPayment.id}-2024
                            </div>
                          </div>
                          <p className="note">
                            Veuillez utiliser la référence indiquée pour faciliter le suivi du paiement.
                          </p>
                        </div>
                      )}

                      {paymentMethod === 'PayPal' && (
                        <div className="paypal-info">
                          <p>Vous serez redirigé vers PayPal pour finaliser le paiement.</p>
                          <p className="note">Assurez-vous d'avoir un compte PayPal actif.</p>
                        </div>
                      )}

                      {paymentMethod === 'Carte bancaire' && (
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
                              <input type="text" placeholder="Votre nom" />
                            </div>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  )}
                </div>

                <div className="modal-footer">
                  <button 
                    className="cancel-btn"
                    onClick={() => {
                      setSelectedPayment(null);
                      setPaymentMethod(null);
                    }}
                  >
                    Annuler
                  </button>
                  <button 
                    className="confirm-btn"
                    onClick={processPayment}
                    disabled={isLoading || !paymentMethod}
                  >
                    {isLoading ? 'Traitement...' : 'Confirmer le paiement'}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default Payments;