import React, { useState, useEffect } from 'react';
import { 
  FaCreditCard, 
  FaPaypal, 
  FaExclamationTriangle, 
  FaMobileAlt, 
  FaWallet, 
  FaTimes, 
  FaCheckCircle 
} from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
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
  { id: 'card', label: 'Carte bancaire', icon: FaCreditCard, value: 'BankCard' }
];

function Payments() {
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState(null);
  const [userData, setUserData] = useState({ id: null, balance: 0 });
  const [pendingPayments, setPendingPayments] = useState([]);
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchUserDataAndPayments = async () => {
      const token = localStorage.getItem('token');
      const storedUserData = localStorage.getItem('user_data');
      
      if (!token || !storedUserData) {
        setError('Utilisateur non authentifié');
        return;
      }

      try {
        const parsedUserData = JSON.parse(storedUserData);
        console.log('Parsed user data:', parsedUserData);
        
        // Extraire l'ID utilisateur de manière plus robuste
        let userId = null;
        if (parsedUserData.userId) {
          userId = parsedUserData.userId;
        } else if (parsedUserData.id) {
          userId = parsedUserData.id;
        } else if (parsedUserData.data && parsedUserData.data.id) {
          userId = parsedUserData.data.id;
        }

        if (!userId) {
          setError('ID utilisateur non trouvé dans les données stockées');
          return;
        }

        console.log('Using userId:', userId);
        const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:8080';

        // Fetch user data
        const userResponse = await axios.get(`${baseUrl}/api/users/${userId}`, {
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
        });
        
        if (userResponse.data.success) {
          setUserData({
            id: userResponse.data.data.id,
            balance: userResponse.data.data.balance || 0
          });
        } else {
          throw new Error(userResponse.data.message || 'Erreur lors de la récupération des données utilisateur');
        }

        // Fetch payments
        const paymentsResponse = await axios.get(`${baseUrl}/api/payments/user/${userId}`, {
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
        });
        
        if (paymentsResponse.data.success) {
          const payments = paymentsResponse.data.data || [];
          
          setPendingPayments(payments.filter(p => p.status === 'en_attente').map(p => ({
            id: p.id,
            type: p.typeImpot,
            amount: p.paymentAmount,
            dueDate: p.declaration?.dueDate || 'N/A',
            urgent: p.declaration?.dueDate ? new Date(p.declaration.dueDate) < new Date() : false,
            declarationId: p.declaration?.id
          })));
          
          setPaymentHistory(payments.map(p => ({
            id: p.id,
            type: p.typeImpot,
            amount: p.paymentAmount,
            date: p.dateValidation || p.dateCreation,
            status: p.status,
            method: p.methodePaiement
          })));
        } else {
          throw new Error(paymentsResponse.data.message || 'Erreur lors de la récupération des paiements');
        }
      } catch (err) {
        console.error('Error fetching data:', err);
        setError(err.response?.data?.message || err.message || 'Erreur lors de la récupération des données');
      }
    };

    fetchUserDataAndPayments();
  }, []);

  const handlePayment = (payment) => {
    setSelectedPayment(payment);
    setPaymentMethod(null);
    setError(null);
  };

  const processPayment = async () => {
    if (!selectedPayment || !paymentMethod) {
      setError('Veuillez sélectionner une méthode de paiement');
      return;
    }

    setIsLoading(true);
    setError(null);

    const token = localStorage.getItem('token');
    const storedUserData = localStorage.getItem('user_data');
    
    if (!token || !storedUserData) {
      setError('Session expirée, veuillez vous reconnecter');
      setIsLoading(false);
      return;
    }

    try {
      const parsedUserData = JSON.parse(storedUserData);
      let userId = null;
      
      if (parsedUserData.userId) {
        userId = parsedUserData.userId;
      } else if (parsedUserData.id) {
        userId = parsedUserData.id;
      } else if (parsedUserData.data && parsedUserData.data.id) {
        userId = parsedUserData.data.id;
      }

      if (!userId) {
        setError('ID utilisateur non trouvé');
        setIsLoading(false);
        return;
      }

      const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:8080';

      const paymentData = {
        userId: parseInt(userId),
        declarationId: selectedPayment.declarationId ? parseInt(selectedPayment.declarationId) : null,
        typeImpot: selectedPayment.type,
        amount: parseFloat(selectedPayment.amount),
        method: paymentMethod
      };

      console.log('Sending payment data:', paymentData);

      const response = await axios.post(
        `${baseUrl}/api/payments`,
        paymentData,
        {
          headers: { 
            Authorization: `Bearer ${token}`, 
            'Content-Type': 'application/json' 
          }
        }
      );

      if (response.data.success) {
        const newPayment = response.data.data;
        
        // Mettre à jour le solde local
        setUserData(prev => ({ 
          ...prev, 
          balance: Math.max(0, prev.balance - selectedPayment.amount)
        }));
        
        // Supprimer le paiement des paiements en attente
        setPendingPayments(prev => prev.filter(p => p.id !== selectedPayment.id));
        
        // Ajouter à l'historique
        setPaymentHistory(prev => [{
          id: newPayment.id,
          type: newPayment.typeImpot,
          amount: newPayment.paymentAmount,
          date: newPayment.dateCreation,
          status: newPayment.status,
          method: newPayment.methodePaiement
        }, ...prev]);
        
        setSelectedPayment(null);
        setPaymentMethod(null);
        alert(`Paiement de ${formatAmount(selectedPayment.amount)} effectué avec succès !`);
      } else {
        throw new Error(response.data.message || 'Erreur lors du traitement du paiement');
      }
    } catch (err) {
      console.error('Payment error:', err);
      setError(err.response?.data?.message || err.message || 'Erreur lors du traitement du paiement');
    } finally {
      setIsLoading(false);
    }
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
              <div className="summary-content">
                <span className="summary-label">Solde disponible</span>
                <span className="summary-value">{formatAmount(userData.balance)}</span>
              </div>
            </div>
            <div className="summary-item">
              <FaExclamationTriangle className="summary-icon" />
              <div className="summary-content">
                <span className="summary-label">Total à payer</span>
                <span className="summary-value">
                  {formatAmount(pendingPayments.reduce((sum, p) => sum + p.amount, 0))}
                </span>
              </div>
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
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.3 }}
                    >
                      <div className="payment-info">
                        <div className="payment-details">
                          <span className="payment-type">{payment.type}</span>
                          <span className="payment-date">Échéance: {payment.dueDate}</span>
                          {payment.urgent && (
                            <span className="urgent-badge">
                              <FaExclamationTriangle /> Urgent
                            </span>
                          )}
                        </div>
                        <div className="payment-amount-container">
                          <span className="payment-amount">{formatAmount(payment.amount)}</span>
                        </div>
                      </div>
                      <button 
                        className="pay-btn"
                        onClick={() => handlePayment(payment)}
                        disabled={userData.balance < payment.amount}
                      >
                        {userData.balance < payment.amount ? 'Solde insuffisant' : 'Payer'}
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
              <h2>Historique des paiements</h2>
              {paymentHistory.length === 0 ? (
                <p className="no-data">Aucun historique de paiement</p>
              ) : (
                <div className="payments-list">
                  {paymentHistory.map(payment => (
                    <motion.div 
                      key={payment.id}
                      className="payment-item history-item"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.3 }}
                    >
                      <div className="payment-info">
                        <div className="payment-details">
                          <span className="payment-type">{payment.type}</span>
                          <span className="payment-date">
                            {payment.date ? new Date(payment.date).toLocaleDateString('fr-FR') : 'N/A'}
                          </span>
                          {payment.method && (
                            <span className="payment-method">Méthode: {payment.method}</span>
                          )}
                        </div>
                        <div className="payment-amount-container">
                          <span className="payment-amount">{formatAmount(payment.amount)}</span>
                          <div className="payment-status">
                            {getStatusBadge(payment.status)}
                          </div>
                        </div>
                      </div>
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
              className="modal-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              onClick={(e) => {
                if (e.target === e.currentTarget) {
                  setSelectedPayment(null);
                  setPaymentMethod(null);
                  setError(null);
                }
              }}
            >
              <motion.div 
                className="modal-content"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                transition={{ duration: 0.3 }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="modal-header">
                  <h3>Payer {formatAmount(selectedPayment.amount)} pour {selectedPayment.type}</h3>
                  <button 
                    className="close-btn"
                    onClick={() => {
                      setSelectedPayment(null);
                      setPaymentMethod(null);
                      setError(null);
                    }}
                  >
                    <FaTimes />
                  </button>
                </div>

                <div className="modal-body">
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
                        <div className="mobile-money-info">
                          <p>Effectuez votre paiement via {paymentMethod} :</p>
                          <div className="mobile-money-details">
                            <div className="detail-item">
                              <strong>Numéro:</strong> {MOBILE_MONEY_NUMBERS[paymentMethod]}
                            </div>
                            <div className="detail-item">
                              <strong>Référence:</strong> TAX-{selectedPayment.id}-2024
                            </div>
                            <div className="detail-item">
                              <strong>Montant:</strong> {formatAmount(selectedPayment.amount)}
                            </div>
                          </div>
                          <p className="instruction-note">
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

                      {paymentMethod === 'BankCard' && (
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
                      setError(null);
                    }}
                  >
                    Annuler
                  </button>
                  <button 
                    className="confirm-btn"
                    onClick={processPayment}
                    disabled={isLoading || !paymentMethod || userData.balance < selectedPayment.amount}
                  >
                    {isLoading ? 'Traitement...' : 
                     userData.balance < selectedPayment.amount ? 'Solde insuffisant' : 
                     'Confirmer le paiement'}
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