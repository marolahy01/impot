import React, { useState, useEffect } from 'react';
import { FaExclamationTriangle, FaWallet, FaTimes, FaCheckCircle, FaClock, FaFileDownload } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import './Payments.css';

function Payments() {
  const [userData, setUserData] = useState({ id: null, balance: 0 });
  const [pendingPayments, setPendingPayments] = useState([]);
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [password, setPassword] = useState('');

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

        const userResponse = await axios.get(`${baseUrl}/api/users/${userId}`, {
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        });

        if (userResponse.data.success) {
          setUserData({
            id: userResponse.data.data.id,
            balance: userResponse.data.data.balance || 0,
          });
        } else {
          throw new Error(userResponse.data.message || 'Erreur lors de la récupération des données utilisateur');
        }

        const paymentsResponse = await axios.get(`${baseUrl}/api/payments/user/${userId}`, {
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        });

        if (paymentsResponse.data.success) {
          const payments = paymentsResponse.data.data || [];

          setPendingPayments(
            payments
              .filter((p) => p.status === 'en_attente')
              .map((p) => ({
                id: p.id,
                type: p.typeImpot,
                amount: p.paymentAmount,
                dueDate: p.declaration?.dueDate || 'N/A',
                urgent: p.declaration?.dueDate ? new Date(p.declaration.dueDate) < new Date() : false,
                declarationId: p.declaration?.id,
                status: 'en_attente'
              }))
          );

          setPaymentHistory(
            payments.map((p) => ({
              id: p.id,
              type: p.typeImpot,
              amount: p.paymentAmount,
              date: p.dateValidation || p.dateCreation,
              status: p.status,
            }))
          );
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

  const formatAmount = (amount) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'MGA',
    }).format(amount);
  };

  const getTotalToPay = () => {
    return pendingPayments.reduce((total, payment) => total + payment.amount, 0);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'confirme':
        return (
          <span className="status-badge confirmed">
            <FaCheckCircle /> Confirmé
          </span>
        );
      case 'en_attente':
        return (
          <span className="status-badge pending">
            <FaClock /> En attente
          </span>
        );
      case 'rejetee':
        return (
          <span className="status-badge failed">
            <FaExclamationTriangle /> Rejeté
          </span>
        );
      default:
        return (
          <span className="status-badge failed">
            <FaExclamationTriangle /> Échoué
          </span>
        );
    }
  };

  const handlePayment = (payment) => {
    setSelectedPayment(payment);
    setError(null);
    setPassword('');
  };

  const processPayment = async () => {
    if (!selectedPayment) {
      setError('Aucun paiement sélectionné');
      return;
    }

    const trimmedPassword = password.trim();
    if (!trimmedPassword) {
      setError('Veuillez entrer votre mot de passe');
      return;
    }

    if (userData.balance < selectedPayment.amount) {
      setError('Solde insuffisant pour effectuer ce paiement');
      return;
    }

    setIsLoading(true);
    setError(null);

    const token = localStorage.getItem('token');

    if (!token) {
      setError('Session expirée, veuillez vous reconnecter');
      setIsLoading(false);
      return;
    }

    try {
      const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:8080';

      console.log('Processing payment:', selectedPayment.id);

      const response = await axios.post(
        `${baseUrl}/api/payments/${selectedPayment.id}/process`,
        { password: trimmedPassword },
        {
          headers: { 
            Authorization: `Bearer ${token}`, 
            'Content-Type': 'application/json' 
          },
        }
      );

      if (response.data.success) {
        const processedPayment = response.data.data;

        // Mettre à jour le solde de l'utilisateur
        setUserData((prev) => ({
          ...prev,
          balance: Math.max(0, prev.balance - selectedPayment.amount),
        }));

        // Retirer le paiement des paiements en attente
        setPendingPayments((prev) => prev.filter((p) => p.id !== selectedPayment.id));

        // Ajouter le paiement à l'historique
        setPaymentHistory((prev) => [
          {
            id: processedPayment.id,
            type: processedPayment.typeImpot,
            amount: processedPayment.paymentAmount,
            date: processedPayment.dateValidation,
            status: processedPayment.status,
          },
          ...prev,
        ]);

        setSelectedPayment(null);
        setPassword('');
        alert(`Paiement de ${formatAmount(selectedPayment.amount)} effectué avec succès !`);
      } else {
        throw new Error(response.data.message || 'Erreur lors du traitement du paiement');
      }
    } catch (err) {
      console.error('Error processing payment:', err);
      const errorMessage = err.response?.data?.message || err.message || 'Erreur lors du traitement du paiement';
      setError(errorMessage);
      
      // Affichage d'erreurs spécifiques
      if (errorMessage.includes('Mot de passe')) {
        setError('Mot de passe incorrect. Veuillez vérifier votre mot de passe.');
      } else if (errorMessage.includes('Solde')) {
        setError('Solde insuffisant pour effectuer ce paiement.');
      } else if (errorMessage.includes('Token')) {
        setError('Session expirée. Veuillez vous reconnecter.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const generateInvoicePDF = async (payment) => {
    const token = localStorage.getItem('token');
    if (!token) {
      setError('Session expirée, veuillez vous reconnecter');
      return;
    }

    try {
      const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:8080';
      const response = await axios.get(
        `${baseUrl}/api/payments/${payment.id}/invoice`,
        {
          headers: { Authorization: `Bearer ${token}` },
          responseType: 'blob',
        }
      );

      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Facture_${payment.id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error generating invoice:', err);
      setError(err.response?.data?.message || 'Erreur lors de la génération de la facture');
    }
  };

  const closeModal = () => {
    setSelectedPayment(null);
    setError(null);
    setPassword('');
  };

  return (
    <div className="payments">
      <div className="payments-container">
        <div className="payments-header">
          <h1>Gestion des Paiements</h1>
        </div>

        {error && (
          <motion.div
            className="error-message"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <FaExclamationTriangle />
            <span>{error}</span>
          </motion.div>
        )}

        <div className="payments-summary">
          <div className="summary-item">
            <FaWallet className="summary-icon" />
            <div className="summary-content">
              <span className="summary-label">Solde actuel</span>
              <span className="summary-value">{formatAmount(userData.balance)}</span>
            </div>
          </div>
          <div className="summary-item">
            <FaExclamationTriangle className="summary-icon" />
            <div className="summary-content">
              <span className="summary-label">Total à payer</span>
              <span className="summary-value">{formatAmount(getTotalToPay())}</span>
            </div>
          </div>
        </div>

        <div className="payments-grid">
          <div className="payments-card">
            <h2>
              <FaClock /> Paiements en attente
            </h2>
            {pendingPayments.length === 0 ? (
              <div className="no-data">Aucun paiement en attente</div>
            ) : (
              <div className="payments-list">
                {pendingPayments.map((payment) => (
                  <motion.div
                    key={payment.id}
                    className={`payment-item ${payment.urgent ? 'urgent' : ''}`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="payment-info">
                      <div className="payment-details">
                        <span className="payment-type">{payment.type}</span>
                        <span className="payment-date">{payment.dueDate}</span>
                      </div>
                      <div className="payment-amount-container">
                        <span className="payment-amount">{formatAmount(payment.amount)}</span>
                        <div className="payment-status">{getStatusBadge(payment.status)}</div>
                      </div>
                    </div>
                    <button className="pay-btn" onClick={() => handlePayment(payment)}>
                      Payer maintenant
                    </button>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          <div className="payments-card">
            <h2>
              <FaCheckCircle /> Historique des paiements
            </h2>
            {paymentHistory.length === 0 ? (
              <div className="no-data">Aucun historique de paiement</div>
            ) : (
              <div className="payments-list">
                {paymentHistory.map((payment) => (
                  <motion.div
                    key={payment.id}
                    className="payment-item"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="payment-info">
                      <div className="payment-details">
                        <span className="payment-type">{payment.type}</span>
                        <span className="payment-date">
                          {payment.date ? new Date(payment.date).toLocaleDateString('fr-FR') : 'N/A'}
                        </span>
                      </div>
                      <div className="payment-amount-container">
                        <span className="payment-amount">{formatAmount(payment.amount)}</span>
                        <div className="payment-status">{getStatusBadge(payment.status)}</div>
                      </div>
                    </div>
                    {payment.status === 'confirme' && (
                      <button
                        className="invoice-btn"
                        onClick={() => generateInvoicePDF(payment)}
                      >
                        <FaFileDownload /> Télécharger Facture
                      </button>
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>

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
                  closeModal();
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
                  <h3>
                    Confirmer le paiement de {formatAmount(selectedPayment.amount)} pour{' '}
                    {selectedPayment.type}
                  </h3>
                  <button className="close-btn" onClick={closeModal}>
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
                    <div className="detail-row">
                      <span>Solde actuel</span>
                      <span
                        className={
                          userData.balance >= selectedPayment.amount ? 'sufficient' : 'insufficient'
                        }
                      >
                        {formatAmount(userData.balance)}
                      </span>
                    </div>
                    <div className="detail-row password-row">
                      <span>Mot de passe</span>
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Entrez votre mot de passe"
                        className="password-input"
                        autoComplete="current-password"
                        required
                        onKeyPress={(e) => {
                          if (e.key === 'Enter' && password.trim() && userData.balance >= selectedPayment.amount && !isLoading) {
                            processPayment();
                          }
                        }}
                      />
                    </div>
                  </div>

                  <div className="payment-warning">
                    <p>Le paiement sera automatiquement traité une fois confirmé.</p>
                    <p>Aucune méthode de paiement externe n'est requise.</p>
                    {userData.balance < selectedPayment.amount && (
                      <p style={{ color: 'red', fontWeight: 'bold' }}>
                        ⚠️ Solde insuffisant. Veuillez recharger votre compte.
                      </p>
                    )}
                  </div>
                </div>

                <div className="modal-footer">
                  <button className="cancel-btn" onClick={closeModal}>
                    Annuler
                  </button>
                  <button
                    className="confirm-btn"
                    onClick={processPayment}
                    disabled={isLoading || userData.balance < selectedPayment.amount || !password.trim()}
                  >
                    {isLoading
                      ? 'Traitement...'
                      : userData.balance < selectedPayment.amount
                      ? 'Solde insuffisant'
                      : !password.trim()
                      ? 'Mot de passe requis'
                      : 'Confirmer le paiement'}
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