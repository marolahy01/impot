import React, { useState, useEffect } from 'react';
import { FaEuroSign, FaFileAlt, FaCalculator, FaSave, FaPaperPlane, FaPlus, FaTrash, FaCheckCircle, FaExclamationTriangle, FaArrowLeft, FaArrowRight } from 'react-icons/fa';
import { motion } from 'framer-motion';
import axios from 'axios';
import './NewDeclaration.css';

function NewDeclaration() {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    incomes: [{ type: 'Salaire', amount: '', description: '' }],
    deductions: [{ type: 'Frais professionnels', amount: '', description: '' }],
    declarationType: 'revenu',
    periode: '2025',
    description: ''
  });
  const [calculatedTax, setCalculatedTax] = useState(0);
  const [calculatedVAT, setCalculatedVAT] = useState(0);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [draftSaved, setDraftSaved] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [allDeclarations, setAllDeclarations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const steps = [
    { number: 1, title: 'Revenus', icon: FaEuroSign },
    { number: 2, title: 'Déductions', icon: FaFileAlt },
    { number: 3, title: 'Calcul', icon: FaCalculator }
  ];

  const incomeTypes = [
    'Salaire',
    'Revenus indépendants',
    'Investissements',
    'Revenus locatifs',
    'Pensions',
    'Autres revenus'
  ];

  const deductionTypes = [
    'Frais professionnels',
    'Dons aux œuvres',
    'Frais de garde',
    'Intérêts d\'emprunt',
    'Frais médicaux',
    'Autres déductions'
  ];

  useEffect(() => {
    fetchDeclarations();
    calculateTaxAndVAT();
  }, [formData.incomes, formData.deductions]);

  useEffect(() => {
    if (draftSaved) {
      const timer = setTimeout(() => setDraftSaved(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [draftSaved]);

  const fetchDeclarations = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:8080/api/declarations/user', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAllDeclarations(response.data);
    } catch (error) {
      console.error('Error fetching declarations:', error);
    }
  };

  const calculateTaxAndVAT = () => {
    const totalIncome = formData.incomes.reduce((sum, income) => sum + parseFloat(income.amount || 0), 0);
    const totalDeductions = formData.deductions.reduce((sum, deduction) => sum + parseFloat(deduction.amount || 0), 0);
    const taxableIncome = Math.max(0, totalIncome - totalDeductions);
    
    let tax = 0;
    if (taxableIncome > 50000) {
      tax = taxableIncome * 0.3;
    } else if (taxableIncome > 25000) {
      tax = taxableIncome * 0.2;
    } else if (taxableIncome > 10000) {
      tax = taxableIncome * 0.15;
    } else {
      tax = taxableIncome * 0.1;
    }
    
    const vatRate = 0.2; // 20% VAT rate
    const vat = taxableIncome * vatRate;
    
    setCalculatedTax(tax);
    setCalculatedVAT(vat);
  };

  const handleInputChange = (section, field, value, index = null) => {
    if (index !== null) {
      setFormData(prev => ({
        ...prev,
        [section]: prev[section].map((item, i) => 
          i === index ? { ...item, [field]: value } : item
        )
      }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
    if (validationErrors[field] || validationErrors[`${section}_${index}`]) {
      setValidationErrors(prev => ({ ...prev, [field]: '', [`${section}_${index}`]: '' }));
    }
    setApiError('');
  };

  const addItem = (section) => {
    const newItem = section === 'incomes' 
      ? { type: 'Salaire', amount: '', description: '' }
      : { type: 'Frais professionnels', amount: '', description: '' };
    setFormData(prev => ({ ...prev, [section]: [...prev[section], newItem] }));
  };

  const removeItem = (section, index) => {
    if (formData[section].length > 1) {
      setFormData(prev => ({
        ...prev,
        [section]: prev[section].filter((_, i) => i !== index)
      }));
    }
  };

  const validateStep = (step) => {
    const errors = {};
    switch (step) {
      case 1:
        formData.incomes.forEach((income, index) => {
          if (!income.amount || income.amount <= 0) {
            errors[`income_${index}`] = 'Montant requis et doit être positif';
          }
        });
        if (!formData.declarationType) {
          errors.declarationType = 'Type de déclaration requis';
        }
        if (!formData.periode) {
          errors.periode = 'Période requise';
        }
        break;
      case 2:
        formData.deductions.forEach((deduction, index) => {
          if (deduction.amount && deduction.amount < 0) {
            errors[`deduction_${index}`] = 'Montant ne peut pas être négatif';
          }
        });
        break;
      default:
        break;
    }
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, 3));
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const saveDraft = async () => {
    if (!validateStep(currentStep)) return;
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:8080/api/declarations/save-draft', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDraftSaved(true);
      fetchDeclarations();
    } catch (error) {
      setApiError(error.response?.data?.message || 'Erreur lors de la sauvegarde du brouillon');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!validateStep(currentStep)) return;
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:8080/api/declarations/create', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsSubmitted(true);
      fetchDeclarations();
    } catch (error) {
      setApiError(error.response?.data?.message || 'Erreur lors de la soumission de la déclaration');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePrint = () => {
    const printContent = `
      <h2>Récapitulatif de la Déclaration</h2>
      <p><strong>Type:</strong> ${formData.declarationType}</p>
      <p><strong>Période:</strong> ${formData.periode}</p>
      <p><strong>Total des revenus:</strong> ${formData.incomes.reduce((sum, income) => sum + parseFloat(income.amount || 0), 0).toFixed(2)} MGA</p>
      <p><strong>Total des déductions:</strong> ${formData.deductions.reduce((sum, deduction) => sum + parseFloat(deduction.amount || 0), 0).toFixed(2)} MGA</p>
      <p><strong>Impôt calculé:</strong> ${calculatedTax.toFixed(2)} MGA</p>
      <p><strong>TVA calculée:</strong> ${calculatedVAT.toFixed(2)} MGA</p>
      <p><strong>Description:</strong> ${formData.description || 'Aucune'}</p>
    `;
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head><title>Impression Déclaration</title></head>
        <body>${printContent}</body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <div className="new-declaration">
      <div className="declaration-container">
        <div className="declaration-header">
          <h1>Nouvelle Déclaration</h1>
          <p>Complétez les étapes ci-dessous pour soumettre votre déclaration</p>
        </div>

        {draftSaved && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="draft-success"
          >
            <FaCheckCircle className="success-icon" />
            <span>Brouillon sauvegardé avec succès !</span>
          </motion.div>
        )}

        <div className="steps-indicator">
          {steps.map(step => (
            <div
              key={step.number}
              className={`step ${currentStep === step.number ? 'active' : ''} ${currentStep > step.number ? 'completed' : ''}`}
            >
              <div className="step-number">{step.number}</div>
              <div className="step-content">
                <step.icon className="step-icon" />
                <span>{step.title}</span>
              </div>
            </div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="form-content"
        >
          {apiError && <div className="error-message">{apiError}</div>}

          {isSubmitted ? (
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="success-card"
            >
              <FaCheckCircle className="success-icon" />
              <h1>Déclaration soumise avec succès !</h1>
              <p>Votre déclaration a été enregistrée et sera traitée prochainement.</p>
              <div className="success-actions">
                <button className="btn print-btn" onClick={handlePrint}>
                  <FaFileAlt /> Imprimer le récapitulatif
                </button>
                <button
                  className="btn new-declaration-btn"
                  onClick={() => {
                    setIsSubmitted(false);
                    setCurrentStep(1);
                    setFormData({
                      incomes: [{ type: 'Salaire', amount: '', description: '' }],
                      deductions: [{ type: 'Frais professionnels', amount: '', description: '' }],
                      declarationType: 'revenu',
                      periode: '2025',
                      description: ''
                    });
                  }}
                >
                  <FaPlus /> Nouvelle déclaration
                </button>
              </div>
            </motion.div>
          ) : (
            <>
              {currentStep === 1 && (
                <div className="step-section">
                  <div className="section-header">
                    <h2>Ajouter des revenus</h2>
                    <button className="add-btn" onClick={() => addItem('incomes')}>
                      <FaPlus /> Ajouter un revenu
                    </button>
                  </div>
                  <div className="items-list">
                    {formData.incomes.map((income, index) => (
                      <div key={index} className="item-card">
                        <div className="item-form">
                          <select
                            value={income.type}
                            onChange={e => handleInputChange('incomes', 'type', e.target.value, index)}
                          >
                            {incomeTypes.map(type => (
                              <option key={type} value={type}>{type}</option>
                            ))}
                          </select>
                          <input
                            type="number"
                            placeholder="Montant (MGA)"
                            value={income.amount}
                            onChange={e => handleInputChange('incomes', 'amount', e.target.value, index)}
                          />
                          <input
                            type="text"
                            placeholder="Description"
                            value={income.description}
                            onChange={e => handleInputChange('incomes', 'description', e.target.value, index)}
                          />
                          {formData.incomes.length > 1 && (
                            <button className="remove-btn" onClick={() => removeItem('incomes', index)}>
                              <FaTrash />
                            </button>
                          )}
                        </div>
                        {validationErrors[`income_${index}`] && (
                          <span className="error-text">{validationErrors[`income_${index}`]}</span>
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="general-info">
                    <h3>Informations générales</h3>
                    <select
                      value={formData.declarationType}
                      onChange={e => handleInputChange(null, 'declarationType', e.target.value)}
                    >
                      <option value="revenu">Revenu</option>
                      <option value="tva">TVA</option>
                      <option value="autre">Autre</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Période (ex. 2025-01)"
                      value={formData.periode}
                      onChange={e => handleInputChange(null, 'periode', e.target.value)}
                    />
                    {validationErrors.declarationType && (
                      <span className="error-text">{validationErrors.declarationType}</span>
                    )}
                    {validationErrors.periode && (
                      <span className="error-text">{validationErrors.periode}</span>
                    )}
                  </div>
                </div>
              )}
              {currentStep === 2 && (
                <div className="step-section">
                  <div className="section-header">
                    <h2>Ajouter des déductions</h2>
                    <button className="add-btn" onClick={() => addItem('deductions')}>
                      <FaPlus /> Ajouter une déduction
                    </button>
                  </div>
                  <div className="items-list">
                    {formData.deductions.map((deduction, index) => (
                      <div key={index} className="item-card">
                        <div className="item-form">
                          <select
                            value={deduction.type}
                            onChange={e => handleInputChange('deductions', 'type', e.target.value, index)}
                          >
                            {deductionTypes.map(type => (
                              <option key={type} value={type}>{type}</option>
                            ))}
                          </select>
                          <input
                            type="number"
                            placeholder="Montant (MGA)"
                            value={deduction.amount}
                            onChange={e => handleInputChange('deductions', 'amount', e.target.value, index)}
                          />
                          <input
                            type="text"
                            placeholder="Description"
                            value={deduction.description}
                            onChange={e => handleInputChange('deductions', 'description', e.target.value, index)}
                          />
                          {formData.deductions.length > 1 && (
                            <button className="remove-btn" onClick={() => removeItem('deductions', index)}>
                              <FaTrash />
                            </button>
                          )}
                        </div>
                        {validationErrors[`deduction_${index}`] && (
                          <span className="error-text">{validationErrors[`deduction_${index}`]}</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {currentStep === 3 && (
                <div className="step-section">
                  <div className="description-field">
                    <h3>Description additionnelle</h3>
                    <textarea
                      value={formData.description}
                      onChange={e => handleInputChange(null, 'description', e.target.value)}
                      placeholder="Description optionnelle de la déclaration"
                    />
                  </div>
                  <div className="calculation-summary">
                    <div className="summary-card">
                      <h3>Récapitulatif de votre déclaration</h3>
                      <div className="summary-grid">
                        <div className="summary-item">
                          <span className="summary-label">Total des revenus:</span>
                          <span className="summary-value income">
                            {formData.incomes.reduce((sum, income) => sum + parseFloat(income.amount || 0), 0).toFixed(2)} MGA
                          </span>
                        </div>
                        <div className="summary-item">
                          <span className="summary-label">Total des déductions:</span>
                          <span className="summary-value deduction">
                            {formData.deductions.reduce((sum, deduction) => sum + parseFloat(deduction.amount || 0), 0).toFixed(2)} MGA
                          </span>
                        </div>
                        <div className="summary-item">
                          <span className="summary-label">Impôt calculé:</span>
                          <span className="summary-value tax">
                            {calculatedTax.toFixed(2)} MGA
                          </span>
                        </div>
                        <div className="summary-item">
                          <span className="summary-label">TVA calculée:</span>
                          <span className="summary-value tax">
                            {calculatedVAT.toFixed(2)} MGA
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="validation-checks">
                      <h4>Vérification des données</h4>
                      <div className="check-item">
                        <FaCheckCircle className="check-icon success" />
                        <span>Au moins un revenu déclaré</span>
                      </div>
                      <div className="check-item">
                        <FaExclamationTriangle className="check-icon warning" />
                        <span>Vérifiez l'exactitude de vos montants</span>
                      </div>
                    </div>
                    <div className="all-declarations">
                      <h3>Toutes les déclarations</h3>
                      {allDeclarations.length > 0 ? (
                        <div className="declarations-list">
                          {allDeclarations.map((decl, index) => (
                            <div key={index} className="declaration-card">
                              <p><strong>Type:</strong> {decl.typeImpot}</p>
                              <p><strong>Période:</strong> {decl.periode}</p>
                              <p><strong>Montant:</strong> {decl.montant.toFixed(2)} MGA</p>
                              <p><strong>Statut:</strong> {decl.status}</p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p>Aucune déclaration précédente</p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </motion.div>

        {!isSubmitted && (
          <div className="form-navigation">
            <div className="nav-left">
              {currentStep > 1 && (
                <button className="nav-btn secondary" onClick={prevStep} disabled={isLoading}>
                  <FaArrowLeft /> Précédent
                </button>
              )}
            </div>
            <div className="nav-center">
              <button className="nav-btn tertiary" onClick={saveDraft} disabled={isLoading}>
                <FaSave /> Sauvegarder en brouillon
              </button>
            </div>
            <div className="nav-right">
              {currentStep < 3 ? (
                <button className="nav-btn primary" onClick={nextStep} disabled={isLoading}>
                  Suivant <FaArrowRight />
                </button>
              ) : (
                <button className="nav-btn submit" onClick={handleSubmit} disabled={isLoading}>
                  <FaPaperPlane /> Soumettre la déclaration
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default NewDeclaration;