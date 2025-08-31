import React, { useState } from 'react';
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
    periode: '2024',
    description: ''
  });
  const [calculatedTax, setCalculatedTax] = useState(0);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [apiError, setApiError] = useState('');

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

  const calculateTax = () => {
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
    setCalculatedTax(tax);
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      if (currentStep === 2) {
        calculateTax();
      }
      setCurrentStep(prev => Math.min(prev + 1, 3));
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
    setApiError('');
  };

  const handleSubmit = async () => {
    if (!validateStep(currentStep)) return;
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setApiError('Vous devez être connecté pour soumettre une déclaration');
        return;
      }
      const response = await axios.post(`${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/declarations/create`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        setIsSubmitted(true);
      } else {
        setApiError(response.data.message || 'Erreur lors de la soumission de la déclaration');
      }
    } catch (error) {
      setApiError(error.response?.data?.message || 'Erreur lors de la soumission de la déclaration');
    }
  };

  const saveDraft = async () => {
    if (!validateStep(currentStep)) return;
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setApiError('Vous devez être connecté pour sauvegarder un brouillon');
        return;
      }
      const response = await axios.post(`${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/declarations/save-draft`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        alert('Brouillon sauvegardé avec succès !');
      } else {
        setApiError(response.data.message || 'Erreur lors de la sauvegarde du brouillon');
      }
    } catch (error) {
      setApiError(error.response?.data?.message || 'Erreur lors de la sauvegarde du brouillon');
    }
  };

  if (isSubmitted) {
    return (
      <div className="declaration-success">
        <motion.div 
          className="success-card"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <FaCheckCircle className="success-icon" />
          <h1>Déclaration soumise avec succès !</h1>
          <p>Votre déclaration a été enregistrée et sera traitée sous 48h.</p>
          <div className="success-details">
            <div className="detail-item">
              <strong>Numéro de référence:</strong> DEC-2024-{Math.random().toString(36).substr(2, 9).toUpperCase()}
            </div>
            <div className="detail-item">
              <strong>Montant calculé:</strong> {calculatedTax.toFixed(2)} MGA
            </div>
            <div className="detail-item">
              <strong>Date de soumission:</strong> {new Date().toLocaleDateString('fr-FR')}
            </div>
          </div>
          <div className="success-actions">
            <button className="btn primary" onClick={() => window.print()}>
              Imprimer le récépissé
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="new-declaration">
      {apiError && (
        <div className="error-message" style={{ color: 'red', textAlign: 'center', marginBottom: '10px' }}>
          {apiError}
        </div>
      )}
      <div className="declaration-container">
        <div className="declaration-header">
          <h1>Nouvelle déclaration</h1>
          <div className="declaration-type-selector">
            <select
              className="type-select"
              value={formData.declarationType}
              onChange={(e) => handleInputChange(null, 'declarationType', e.target.value)}
            >
              <option value="revenu">Revenu</option>
              <option value="tva">TVA</option>
              <option value="professionnelle">Professionnelle</option>
              <option value="foncier">Foncier</option>
            </select>
            {validationErrors.declarationType && (
              <span className="error">{validationErrors.declarationType}</span>
            )}
          </div>
        </div>

        <div className="steps-indicator">
          {steps.map(step => (
            <div key={step.number} className={`step ${currentStep === step.number ? 'active' : ''}`}>
              <step.icon className="step-icon" />
              <div className="step-content">
                <span className="step-number">Étape {step.number}</span>
                <span className="step-title">{step.title}</span>
              </div>
            </div>
          ))}
        </div>

        <motion.div className="form-content" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          {currentStep === 1 && (
            <div className="form-section">
              <h2><FaEuroSign /> Revenus</h2>
              <div className="form-group">
                <label>Période</label>
                <input
                  type="text"
                  value={formData.periode}
                  onChange={(e) => handleInputChange(null, 'periode', e.target.value)}
                  placeholder="Ex: 2024"
                />
                {validationErrors.periode && <span className="error">{validationErrors.periode}</span>}
              </div>
              <div className="section-header">
                <h3>Ajouter vos revenus</h3>
                <button className="add-btn" onClick={() => addItem('incomes')}>
                  <FaPlus /> Ajouter un revenu
                </button>
              </div>
              <div className="items-list">
                {formData.incomes.map((income, index) => (
                  <motion.div key={index} className="item-card" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}>
                    <div className="item-header">
                      <h4>Revenu #{index + 1}</h4>
                      {formData.incomes.length > 1 && (
                        <button className="remove-btn" onClick={() => removeItem('incomes', index)}>
                          <FaTrash />
                        </button>
                      )}
                    </div>
                    <div className="item-form">
                      <div className="form-group">
                        <label>Type de revenu</label>
                        <select value={income.type} onChange={(e) => handleInputChange('incomes', 'type', e.target.value, index)}>
                          {incomeTypes.map(type => <option key={type} value={type}>{type}</option>)}
                        </select>
                      </div>
                      <div className="form-group">
                        <label>Montant (MGA)</label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={income.amount}
                          onChange={(e) => handleInputChange('incomes', 'amount', e.target.value, index)}
                          placeholder="0.00"
                        />
                        {validationErrors[`income_${index}`] && <span className="error">{validationErrors[`income_${index}`]}</span>}
                      </div>
                      <div className="form-group full-width">
                        <label>Description</label>
                        <input
                          type="text"
                          value={income.description}
                          onChange={(e) => handleInputChange('incomes', 'description', e.target.value, index)}
                          placeholder="Description optionnelle"
                        />
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="form-section">
              <h2><FaFileAlt /> Déductions</h2>
              <div className="section-header">
                <h3>Ajouter vos déductions</h3>
                <button className="add-btn" onClick={() => addItem('deductions')}>
                  <FaPlus /> Ajouter une déduction
                </button>
              </div>
              <div className="items-list">
                {formData.deductions.map((deduction, index) => (
                  <motion.div key={index} className="item-card" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}>
                    <div className="item-header">
                      <h4>Déduction #{index + 1}</h4>
                      {formData.deductions.length > 1 && (
                        <button className="remove-btn" onClick={() => removeItem('deductions', index)}>
                          <FaTrash />
                        </button>
                      )}
                    </div>
                    <div className="item-form">
                      <div className="form-group">
                        <label>Type de déduction</label>
                        <select value={deduction.type} onChange={(e) => handleInputChange('deductions', 'type', e.target.value, index)}>
                          {deductionTypes.map(type => <option key={type} value={type}>{type}</option>)}
                        </select>
                      </div>
                      <div className="form-group">
                        <label>Montant (MGA)</label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={deduction.amount}
                          onChange={(e) => handleInputChange('deductions', 'amount', e.target.value, index)}
                          placeholder="0.00"
                        />
                        {validationErrors[`deduction_${index}`] && <span className="error">{validationErrors[`deduction_${index}`]}</span>}
                      </div>
                      <div className="form-group full-width">
                        <label>Description</label>
                        <input
                          type="text"
                          value={deduction.description}
                          onChange={(e) => handleInputChange('deductions', 'description', e.target.value, index)}
                          placeholder="Description optionnelle"
                        />
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className="form-section">
              <h2><FaCalculator /> Calcul et validation</h2>
              <div className="form-group">
                <label>Description générale</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => handleInputChange(null, 'description', e.target.value)}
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
                    <div className="summary-item total">
                      <span className="summary-label">Impôt calculé:</span>
                      <span className="summary-value tax">
                        {calculatedTax.toFixed(2)} MGA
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
              </div>
            </div>
          )}
        </motion.div>

        <div className="form-navigation">
          <div className="nav-left">
            {currentStep > 1 && (
              <button className="nav-btn secondary" onClick={prevStep}>
                <FaArrowLeft /> Précédent
              </button>
            )}
          </div>
          <div className="nav-center">
            <button className="nav-btn tertiary" onClick={saveDraft}>
              <FaSave /> Sauvegarder en brouillon
            </button>
          </div>
          <div className="nav-right">
            {currentStep < 3 ? (
              <button className="nav-btn primary" onClick={nextStep}>
                Suivant <FaArrowRight />
              </button>
            ) : (
              <button className="nav-btn submit" onClick={handleSubmit}>
                <FaPaperPlane /> Soumettre la déclaration
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default NewDeclaration;