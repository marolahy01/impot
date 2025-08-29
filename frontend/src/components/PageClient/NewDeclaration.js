import React, { useState } from 'react';
import { FaUser, FaEuroSign, FaFileAlt, FaCalculator, FaSave, FaPaperPlane, FaPlus, FaTrash, FaCheckCircle, FaExclamationTriangle, FaArrowLeft, FaArrowRight } from 'react-icons/fa';
import { motion } from 'framer-motion';
import './NewDeclaration.css';

function NewDeclaration() {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    personalInfo: {
      firstName: '',
      lastName: '',
      taxNumber: '',
      address: '',
      city: '',
      postalCode: '',
      phone: '',
      email: ''
    },
    incomes: [
      { type: 'Salaire', amount: '', description: '' }
    ],
    deductions: [
      { type: 'Frais professionnels', amount: '', description: '' }
    ],
    declarationType: 'revenu'
  });

  const [calculatedTax, setCalculatedTax] = useState(0);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});

  const steps = [
    { number: 1, title: 'Informations personnelles', icon: FaUser },
    { number: 2, title: 'Revenus', icon: FaEuroSign },
    { number: 3, title: 'Déductions', icon: FaFileAlt },
    { number: 4, title: 'Calcul et validation', icon: FaCalculator }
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
    } else if (section === 'personalInfo') {
      setFormData(prev => ({
        ...prev,
        personalInfo: {
          ...prev.personalInfo,
          [field]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: value
      }));
    }
    
    if (validationErrors[field]) {
      setValidationErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const addItem = (section) => {
    const newItem = section === 'incomes' 
      ? { type: 'Salaire', amount: '', description: '' }
      : { type: 'Frais professionnels', amount: '', description: '' };
    
    setFormData(prev => ({
      ...prev,
      [section]: [...prev[section], newItem]
    }));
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
        if (!formData.personalInfo.firstName) errors.firstName = 'Prénom requis';
        if (!formData.personalInfo.lastName) errors.lastName = 'Nom requis';
        if (!formData.personalInfo.taxNumber) errors.taxNumber = 'Numéro fiscal requis';
        if (!formData.personalInfo.email) errors.email = 'Email requis';
        break;
      case 2:
        formData.incomes.forEach((income, index) => {
          if (!income.amount || income.amount <= 0) {
            errors[`income_${index}`] = 'Montant requis';
          }
        });
        break;
      case 3:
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
      if (currentStep === 3) {
        calculateTax();
      }
      setCurrentStep(prev => Math.min(prev + 1, 4));
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleSubmit = () => {
    setIsSubmitted(true);
  };

  const saveDraft = () => {
    alert('Brouillon sauvegardé avec succès !');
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
              <strong>Montant calculé:</strong> {calculatedTax.toFixed(2)} €
            </div>
            <div className="detail-item">
              <strong>Date de soumission:</strong> {new Date().toLocaleDateString()}
            </div>
          </div>
          <div className="success-actions">
            <button className="btn primary" onClick={() => window.print()}>
              Imprimer le récépissé
            </button>
            <button className="btn secondary" onClick={() => setIsSubmitted(false)}>
              Nouvelle déclaration
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="new-declaration">
      <div className="declaration-container">
        <motion.div 
          className="declaration-header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1>Nouvelle déclaration</h1>
          <div className="declaration-type-selector">
            <select 
              value={formData.declarationType} 
              onChange={(e) => handleInputChange(null, 'declarationType', e.target.value)}
              className="type-select"
            >
              <option value="revenu">Déclaration de revenus</option>
              <option value="tva">Déclaration TVA</option>
              <option value="professionnelle">Taxe professionnelle</option>
              <option value="foncier">Impôt foncier</option>
            </select>
          </div>
        </motion.div>

        <div className="steps-indicator">
          {steps.map((step) => (
            <div key={step.number} className={`step ${currentStep >= step.number ? 'active' : ''} ${currentStep === step.number ? 'current' : ''}`}>
              <div className="step-icon">
                <step.icon />
              </div>
              <div className="step-content">
                <span className="step-number">{step.number}</span>
                <span className="step-title">{step.title}</span>
              </div>
            </div>
          ))}
        </div>

        <motion.div 
          className="form-content"
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
        >
          {currentStep === 1 && (
            <div className="form-section">
              <h2><FaUser /> Informations personnelles</h2>
              <div className="form-grid">
                <div className="form-group">
                  <label>Prénom *</label>
                  <input
                    type="text"
                    value={formData.personalInfo.firstName}
                    onChange={(e) => handleInputChange('personalInfo', 'firstName', e.target.value)}
                    className={validationErrors.firstName ? 'error' : ''}
                    placeholder="Votre prénom"
                  />
                  {validationErrors.firstName && (
                    <span className="error-text">{validationErrors.firstName}</span>
                  )}
                </div>
                <div className="form-group">
                  <label>Nom *</label>
                  <input
                    type="text"
                    value={formData.personalInfo.lastName}
                    onChange={(e) => handleInputChange('personalInfo', 'lastName', e.target.value)}
                    className={validationErrors.lastName ? 'error' : ''}
                    placeholder="Votre nom"
                  />
                  {validationErrors.lastName && (
                    <span className="error-text">{validationErrors.lastName}</span>
                  )}
                </div>
                <div className="form-group">
                  <label>Numéro fiscal *</label>
                  <input
                    type="text"
                    value={formData.personalInfo.taxNumber}
                    onChange={(e) => handleInputChange('personalInfo', 'taxNumber', e.target.value)}
                    className={validationErrors.taxNumber ? 'error' : ''}
                    placeholder="Votre numéro fiscal"
                  />
                  {validationErrors.taxNumber && (
                    <span className="error-text">{validationErrors.taxNumber}</span>
                  )}
                </div>
                <div className="form-group">
                  <label>Email *</label>
                  <input
                    type="email"
                    value={formData.personalInfo.email}
                    onChange={(e) => handleInputChange('personalInfo', 'email', e.target.value)}
                    className={validationErrors.email ? 'error' : ''}
                    placeholder="votre.email@example.com"
                  />
                  {validationErrors.email && (
                    <span className="error-text">{validationErrors.email}</span>
                  )}
                </div>
                <div className="form-group">
                  <label>Adresse</label>
                  <input
                    type="text"
                    value={formData.personalInfo.address}
                    onChange={(e) => handleInputChange('personalInfo', 'address', e.target.value)}
                    placeholder="Votre adresse"
                  />
                </div>
                <div className="form-group">
                  <label>Ville</label>
                  <input
                    type="text"
                    value={formData.personalInfo.city}
                    onChange={(e) => handleInputChange('personalInfo', 'city', e.target.value)}
                    placeholder="Votre ville"
                  />
                </div>
                <div className="form-group">
                  <label>Code postal</label>
                  <input
                    type="text"
                    value={formData.personalInfo.postalCode}
                    onChange={(e) => handleInputChange('personalInfo', 'postalCode', e.target.value)}
                    placeholder="Code postal"
                  />
                </div>
                <div className="form-group">
                  <label>Téléphone</label>
                  <input
                    type="tel"
                    value={formData.personalInfo.phone}
                    onChange={(e) => handleInputChange('personalInfo', 'phone', e.target.value)}
                    placeholder="Votre téléphone"
                  />
                </div>
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="form-section">
              <div className="section-header">
                <h2><FaEuroSign /> Déclaration des revenus</h2>
                <button className="add-btn" onClick={() => addItem('incomes')}>
                  <FaPlus /> Ajouter un revenu
                </button>
              </div>
              <div className="items-list">
                {formData.incomes.map((income, index) => (
                  <motion.div 
                    key={index} 
                    className="item-card"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="item-header">
                      <span className="item-number">Revenu #{index + 1}</span>
                      {formData.incomes.length > 1 && (
                        <button 
                          className="remove-btn"
                          onClick={() => removeItem('incomes', index)}
                        >
                          <FaTrash />
                        </button>
                      )}
                    </div>
                    <div className="item-form">
                      <div className="form-group">
                        <label>Type de revenu</label>
                        <select
                          value={income.type}
                          onChange={(e) => handleInputChange('incomes', 'type', e.target.value, index)}
                        >
                          {incomeTypes.map(type => (
                            <option key={type} value={type}>{type}</option>
                          ))}
                        </select>
                      </div>
                      <div className="form-group">
                        <label>Montant (€) *</label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={income.amount}
                          onChange={(e) => handleInputChange('incomes', 'amount', e.target.value, index)}
                          className={validationErrors[`income_${index}`] ? 'error' : ''}
                          placeholder="0.00"
                        />
                        {validationErrors[`income_${index}`] && (
                          <span className="error-text">{validationErrors[`income_${index}`]}</span>
                        )}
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

          {currentStep === 3 && (
            <div className="form-section">
              <div className="section-header">
                <h2><FaFileAlt /> Déductions et frais</h2>
                <button className="add-btn" onClick={() => addItem('deductions')}>
                  <FaPlus /> Ajouter une déduction
                </button>
              </div>
              <div className="items-list">
                {formData.deductions.map((deduction, index) => (
                  <motion.div 
                    key={index} 
                    className="item-card"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="item-header">
                      <span className="item-number">Déduction #{index + 1}</span>
                      {formData.deductions.length > 1 && (
                        <button 
                          className="remove-btn"
                          onClick={() => removeItem('deductions', index)}
                        >
                          <FaTrash />
                        </button>
                      )}
                    </div>
                    <div className="item-form">
                      <div className="form-group">
                        <label>Type de déduction</label>
                        <select
                          value={deduction.type}
                          onChange={(e) => handleInputChange('deductions', 'type', e.target.value, index)}
                        >
                          {deductionTypes.map(type => (
                            <option key={type} value={type}>{type}</option>
                          ))}
                        </select>
                      </div>
                      <div className="form-group">
                        <label>Montant (€)</label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={deduction.amount}
                          onChange={(e) => handleInputChange('deductions', 'amount', e.target.value, index)}
                          placeholder="0.00"
                        />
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

          {currentStep === 4 && (
            <div className="form-section">
              <h2><FaCalculator /> Calcul et validation</h2>
              <div className="calculation-summary">
                <div className="summary-card">
                  <h3>Récapitulatif de votre déclaration</h3>
                  <div className="summary-grid">
                    <div className="summary-item">
                      <span className="summary-label">Total des revenus:</span>
                      <span className="summary-value income">
                        {formData.incomes.reduce((sum, income) => sum + parseFloat(income.amount || 0), 0).toFixed(2)} €
                      </span>
                    </div>
                    <div className="summary-item">
                      <span className="summary-label">Total des déductions:</span>
                      <span className="summary-value deduction">
                        {formData.deductions.reduce((sum, deduction) => sum + parseFloat(deduction.amount || 0), 0).toFixed(2)} €
                      </span>
                    </div>
                    <div className="summary-item total">
                      <span className="summary-label">Impôt calculé:</span>
                      <span className="summary-value tax">
                        {calculatedTax.toFixed(2)} €
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="validation-checks">
                  <h4>Vérification des données</h4>
                  <div className="check-item">
                    <FaCheckCircle className="check-icon success" />
                    <span>Informations personnelles complètes</span>
                  </div>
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
            {currentStep < 4 ? (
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