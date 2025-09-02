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

  const handlePayment = (payment) => {
    setSelectedPayment(payment);
    setError(null);
  };

  const processPayment = async () => {
    if (!selectedPayment) {
      setError('Aucun paiement sélectionné');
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
        {},
        {
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        }
      );

      if (response.data.success) {
        const processedPayment = response.data.data;

        setUserData((prev) => ({
          ...prev,
          balance: Math.max(0, prev.balance - selectedPayment.amount),
        }));

        setPendingPayments((prev) => prev.filter((p) => p.id !== selectedPayment.id));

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

  const getTotalToPay = () => {
    return pendingPayments.reduce((total, payment) => total + payment.amount, 0);
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      confirme: { class: 'success', text: 'Payé', icon: FaCheckCircle },
      en_attente: { class: 'warning', text: 'En attente', icon: FaClock },
      echec: { class: 'danger', text: 'Échoué', icon: FaExclamationTriangle },
    };

    const config = statusConfig[status] || statusConfig.echec;
    const Icon = config.icon;

    return (
      <span className={`status-badge ${config.class}`}>
        <Icon />
        {config.text}
      </span>
    );
  };

  const generateInvoicePDF = (payment) => {
    const latexContent = `
\\documentclass[a4paper]{article}
\\usepackage[utf8]{inputenc}
\\usepackage[T1]{fontenc}
\\usepackage{geometry}
\\usepackage{graphicx}
\\usepackage{array}
\\usepackage{booktabs}
\\geometry{a4paper, margin=1in}
\\title{Facture de Paiement}
\\author{Gestion Impôts}
\\date{${new Date().toLocaleDateString('fr-FR')}}

\\begin{document}

\\maketitle

\\section*{Facture de Paiement}
\\vspace{10pt}

\\noindent
{\\large \\textbf{Gestion Impôts}} \\\\
Votre partenaire fiscal de confiance \\\\
Adresse: 123 Rue Principale, Antananarivo, Madagascar \\\\
Téléphone: +261 20 123 456 789 \\\\
Email: contact@gestionimpots.mg

\\vspace{20pt}

\\noindent
\\textbf{Facture pour: Utilisateur ID ${userData.id}} \\\\
Date: ${new Date().toLocaleDateString('fr-FR')}

\\vspace{20pt}

\\begin{center}
\\textbf{Détails du Paiement}
\\end{center}

\\begin{tabular}{>{\\raggedright\\arraybackslash}p{6cm} >{\\raggedright\\arraybackslash}p{6cm}}
\\toprule
\\textbf{Champ} & \\textbf{Valeur} \\\\
\\midrule
Type d'impôt & ${payment.type} \\\\
Montant & ${formatAmount(payment.amount)} \\\\
Date de validation & ${payment.date ? new Date(payment.date).toLocaleDateString('fr-FR') : 'N/A'} \\\\
Statut & ${payment.status === 'confirme' ? 'Payé' : payment.status} \\\\
\\bottomrule
\\end{tabular}

\\vspace{20pt}

${
  payment.status === 'confirme'
    ? '\\noindent \\textbf{Validé} \\\\ \\vspace{10pt} \\noindent \\textbf{Logo:} Gestion Impôts Logo (../../assets/Logo.jpeg)'
    : ''
}

\\vspace{20pt}

\\noindent
\\textbf{Remerciements:} Merci pour votre paiement. Veuillez conserver cette facture pour vos archives.

\\end{document}
`;

    const blob = new Blob([latexContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Facture_Paiement_${payment.id}.tex`;
    a.click();
    URL.revokeObjectURL(url);

    alert('LaTeX file generated. To create a PDF, compile this file using latexmk on a server with PDFLaTeX.');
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
          <div className="loading">Chargement...</div>
        ) : (
          <div className="payments-content">
            <div className="payments-summary">
              <motion.div
                className="summary-item"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
              >
                <FaWallet className="summary-icon" />
                <div className="summary-content">
                  <span className="summary-label">Solde actuel</span>
                  <span className="summary-value">{formatAmount(userData.balance)}</span>
                </div>
              </motion.div>
              <motion.div
                className="summary-item"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                <FaWallet className="summary-icon" />
                <div className="summary-content">
                  <span className="summary-label">Total à payer</span>
                  <span className="summary-value">{formatAmount(getTotalToPay())}</span>
                </div>
              </motion.div>
            </div>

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
                    {pendingPayments.map((payment) => (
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
                            <span className="payment-date">
                              {payment.dueDate !== 'N/A'
                                ? new Date(payment.dueDate).toLocaleDateString('fr-FR')
                                : 'N/A'}
                            </span>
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
                  <div className="payments-list history-list">
                    {paymentHistory.map((payment) => (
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
              </motion.div>
            </div>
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
                  <h3>
                    Confirmer le paiement de {formatAmount(selectedPayment.amount)} pour{' '}
                    {selectedPayment.type} (Solde actuel: {formatAmount(userData.balance)}, Total à payer: {formatAmount(getTotalToPay())})
                  </h3>
                  <button
                    className="close-btn"
                    onClick={() => {
                      setSelectedPayment(null);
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
                  </div>

                  <div className="payment-warning">
                    <p>Le paiement sera automatiquement traité une fois confirmé.</p>
                    <p>Aucune méthode de paiement externe n'est requise.</p>
                  </div>
                </div>

                <div className="modal-footer">
                  <button
                    className="cancel-btn"
                    onClick={() => {
                      setSelectedPayment(null);
                      setError(null);
                    }}
                  >
                    Annuler
                  </button>
                  <button
                    className="confirm-btn"
                    onClick={processPayment}
                    disabled={isLoading || userData.balance < selectedPayment.amount}
                  >
                    {isLoading
                      ? 'Traitement...'
                      : userData.balance < selectedPayment.amount
                      ? 'Solde insuffisant'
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