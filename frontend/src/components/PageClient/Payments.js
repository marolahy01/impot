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
        let parsedUserData;
        try {
          parsedUserData = JSON.parse(storedUserData);
        } catch (parseError) {
          console.error('Error parsing user data:', parseError);
          setError('Données utilisateur corrompues. Veuillez vous reconnecter.');
          return;
        }

        console.log('Parsed user data:', parsedUserData);

        // Récupération robuste de l'userId avec plusieurs fallbacks
        let userId = null;
        if (parsedUserData.userId) {
          userId = parsedUserData.userId;
        } else if (parsedUserData.id) {
          userId = parsedUserData.id;
        } else if (parsedUserData.data && parsedUserData.data.id) {
          userId = parsedUserData.data.id;
        } else if (parsedUserData.data && parsedUserData.data.userId) {
          userId = parsedUserData.data.userId;
        } else if (parsedUserData.userData && parsedUserData.userData.id) {
          userId = parsedUserData.userData.id;
        } else if (parsedUserData.userData && parsedUserData.userData.userId) {
          userId = parsedUserData.userData.userId;
        }

        if (!userId) {
          console.error('User data structure:', parsedUserData);
          setError('ID utilisateur non trouvé dans les données stockées. Veuillez vous reconnecter.');
          return;
        }

        console.log('Using userId:', userId);
        const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:8080';

        // Récupérer les données utilisateur mises à jour
        try {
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
        } catch (userError) {
          console.warn('Could not fetch user data:', userError.message);
          // Utiliser les données locales si disponibles
          setUserData({
            id: userId,
            balance: parsedUserData.userData?.balance || parsedUserData.balance || 0,
          });
        }

        // Récupérer les paiements de l'utilisateur - Essayer plusieurs endpoints
        let payments = [];
        
        try {
          // Essai 1: Endpoint principal
          const paymentsResponse = await axios.get(`${baseUrl}/api/payments/user/${userId}`, {
            headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
          });

          if (paymentsResponse.data.success) {
            payments = paymentsResponse.data.data || [];
            console.log('Payments retrieved from main endpoint:', payments.length);
          }
        } catch (mainEndpointError) {
          console.warn('Main payments endpoint failed:', mainEndpointError.message);
          
          try {
            // Essai 2: Endpoint alternatif via admin (si disponible)
            const adminPaymentsResponse = await axios.get(`${baseUrl}/api/admin/payments`, {
              headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
              params: { userId: userId }
            });

            if (adminPaymentsResponse.data.success) {
              payments = adminPaymentsResponse.data.data.filter(p => p.userId === userId) || [];
              console.log('Payments retrieved from admin endpoint:', payments.length);
            }
          } catch (adminEndpointError) {
            console.warn('Admin payments endpoint also failed:', adminEndpointError.message);
            
            try {
              // Essai 3: Endpoint générique des paiements
              const allPaymentsResponse = await axios.get(`${baseUrl}/api/payments`, {
                headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
              });

              if (allPaymentsResponse.data.success) {
                payments = (allPaymentsResponse.data.data || []).filter(p => 
                  p.userId === userId || (p.user && p.user.id === userId)
                );
                console.log('Payments filtered from all payments:', payments.length);
              }
            } catch (allEndpointError) {
              console.error('All payment endpoints failed:', allEndpointError.message);
              // Ne pas lancer d'erreur, juste afficher un avertissement
              setError('Service de paiements temporairement indisponible. Les données peuvent ne pas être à jour.');
              payments = [];
            }
          }
        }

        console.log('Final payments:', payments);

        // Traitement des paiements récupérés
        if (payments.length > 0) {
          // Filtrer les paiements en attente
          const pendingPaymentsList = payments
            .filter((p) => p.status === 'en_attente')
            .map((p) => ({
              id: p.id,
              type: p.typeImpot,
              amount: p.paymentAmount,
              dueDate: p.declaration?.deadlineDate || p.declaration?.dueDate || 'N/A',
              urgent: p.declaration?.deadlineDate ? 
                new Date(p.declaration.deadlineDate) < new Date() : 
                (p.declaration?.dueDate ? new Date(p.declaration.dueDate) < new Date() : false),
              declarationId: p.declaration?.id,
              status: 'en_attente'
            }));

          setPendingPayments(pendingPaymentsList);

          // Historique complet des paiements
          const historyList = payments
            .filter((p) => p.status !== 'en_attente')
            .map((p) => ({
              id: p.id,
              type: p.typeImpot,
              amount: p.paymentAmount,
              date: p.dateValidation || p.dateCreation,
              status: p.status,
            }))
            .sort((a, b) => new Date(b.date) - new Date(a.date));

          setPaymentHistory(historyList);
          console.log('Pending payments:', pendingPaymentsList);
          console.log('Payment history:', historyList);
        }
        
        // Clear any previous errors if we got here successfully
        if (!error || error.includes('Service de paiements temporairement indisponible')) {
          // Keep the warning but don't clear it completely
        } else {
          setError(null);
        }
        
      } catch (err) {
        console.error('Error fetching data:', err);
        
        // Gestion d'erreurs plus spécifique
        if (err.response) {
          const status = err.response.status;
          const message = err.response.data?.message || err.message;
          
          if (status === 404) {
            setError('Service de paiements non disponible. Certaines fonctionnalités peuvent être limitées.');
          } else if (status === 401) {
            setError('Session expirée. Veuillez vous reconnecter.');
          } else if (status === 403) {
            setError('Accès non autorisé aux données de paiement.');
          } else if (status === 500) {
            setError('Erreur interne du serveur. Veuillez contacter le support technique.');
          } else {
            setError(`Erreur serveur (${status}): ${message}`);
          }
        } else if (err.request) {
          setError('Impossible de contacter le serveur. Vérifiez votre connexion internet.');
        } else {
          setError(err.message || 'Erreur inconnue lors de la récupération des données');
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserDataAndPayments();
  }, []);

  const formatAmount = (amount) => {
    if (amount === null || amount === undefined || isNaN(amount)) {
      return '0,00 Ar';
    }
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'MGA',
    }).format(amount);
  };

  const getTotalToPay = () => {
    return pendingPayments.reduce((total, payment) => total + (payment.amount || 0), 0);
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
      case 'echec':
        return (
          <span className="status-badge failed">
            <FaExclamationTriangle /> Échoué
          </span>
        );
      default:
        return (
          <span className="status-badge failed">
            <FaExclamationTriangle /> Inconnu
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
        
        // Afficher un message de succès
        alert(`Paiement de ${formatAmount(selectedPayment.amount)} effectué avec succès !`);
      } else {
        throw new Error(response.data.message || 'Erreur lors du traitement du paiement');
      }
    } catch (err) {
      console.error('Error processing payment:', err);
      
      let errorMessage = err.response?.data?.message || err.message || 'Erreur lors du traitement du paiement';
      
      if (errorMessage.toLowerCase().includes('mot de passe')) {
        setError('Mot de passe incorrect. Veuillez vérifier votre mot de passe.');
      } else if (errorMessage.toLowerCase().includes('solde')) {
        setError('Solde insuffisant pour effectuer ce paiement.');
      } else if (errorMessage.toLowerCase().includes('token') || err.response?.status === 401) {
        setError('Session expirée. Veuillez vous reconnecter.');
      } else if (errorMessage.toLowerCase().includes('en attente')) {
        setError('Ce paiement n\'est plus en attente ou a déjà été traité.');
      } else if (errorMessage.toLowerCase().includes('non trouvé')) {
        setError('Le paiement demandé n\'existe pas ou n\'est plus disponible.');
      } else if (err.response?.status === 403) {
        setError('Vous n\'êtes pas autorisé à effectuer ce paiement.');
      } else if (err.response?.status === 500) {
        setError('Erreur du serveur. Veuillez réessayer plus tard ou contacter le support.');
      } else {
        setError(errorMessage);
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
      if (err.response?.status === 404) {
        setError('Facture non disponible pour ce paiement.');
      } else if (err.response?.status === 401) {
        setError('Session expirée. Veuillez vous reconnecter.');
      } else if (err.response?.status === 403) {
        setError('Vous n\'êtes pas autorisé à accéder à cette facture.');
      } else {
        setError(err.response?.data?.message || 'Erreur lors de la génération de la facture');
      }
    }
  };

  const closeModal = () => {
    setSelectedPayment(null);
    setError(null);
    setPassword('');
  };

  const dismissError = () => {
    setError(null);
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
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            <FaExclamationTriangle />
            <span>{error}</span>
            <button 
              onClick={dismissError}
              style={{ 
                marginLeft: 'auto', 
                background: 'none', 
                border: 'none', 
                color: 'inherit', 
                cursor: 'pointer',
                fontSize: '1.2rem',
                padding: '0.25rem',
                borderRadius: '50%',
                transition: 'background 0.2s ease'
              }}
              onMouseEnter={(e) => e.target.style.background = 'rgba(255,255,255,0.2)'}
              onMouseLeave={(e) => e.target.style.background = 'none'}
              title="Fermer"
            >
              <FaTimes />
            </button>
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
            {isLoading ? (
              <div className="loading">Chargement des paiements...</div>
            ) : pendingPayments.length === 0 ? (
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
                        <span className="payment-date">Échéance: {payment.dueDate}</span>
                        {payment.urgent && (
                          <span className="urgent-badge">
                            <FaExclamationTriangle /> URGENT
                          </span>
                        )}
                      </div>
                      <div className="payment-amount-container">
                        <span className="payment-amount">{formatAmount(payment.amount)}</span>
                        <div className="payment-status">{getStatusBadge(payment.status)}</div>
                      </div>
                    </div>
                    <button 
                      className="pay-btn" 
                      onClick={() => handlePayment(payment)}
                      disabled={userData.balance < payment.amount || isLoading}
                      title={userData.balance < payment.amount ? 'Solde insuffisant' : 'Effectuer le paiement'}
                    >
                      {userData.balance < payment.amount ? 'Solde insuffisant' : 'Payer maintenant'}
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
                {paymentHistory.slice(0, 10).map((payment) => (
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
                        title="Télécharger la facture PDF"
                      >
                        <FaFileDownload /> Télécharger Facture
                      </button>
                    )}
                  </motion.div>
                ))}
                {paymentHistory.length > 10 && (
                  <div className="no-data" style={{ padding: '1rem', fontSize: '0.9rem', opacity: 0.7 }}>
                    ... et {paymentHistory.length - 10} autre(s) paiement(s)
                  </div>
                )}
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
                  <button className="close-btn" onClick={closeModal} title="Fermer">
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
                        disabled={isLoading}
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
                    <p>Le montant sera déduit de votre solde disponible.</p>
                    {userData.balance < selectedPayment.amount && (
                      <p style={{ color: '#dc3545', fontWeight: 'bold', marginTop: '1rem' }}>
                        ⚠️ Solde insuffisant. Veuillez recharger votre compte.
                      </p>
                    )}
                    {selectedPayment.urgent && (
                      <p style={{ color: '#ffc107', fontWeight: 'bold', marginTop: '1rem' }}>
                        ⏰ Ce paiement est urgent (échéance dépassée).
                      </p>
                    )}
                  </div>
                </div>

                <div className="modal-footer">
                  <button 
                    className="cancel-btn" 
                    onClick={closeModal}
                    disabled={isLoading}
                  >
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