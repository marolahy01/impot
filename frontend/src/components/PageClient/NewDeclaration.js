import React, { useState, useEffect, useCallback } from 'react';
import { 
  FaEuroSign, 
  FaFileAlt, 
  FaCalculator, 
  FaSave, 
  FaPaperPlane, 
  FaPlus, 
  FaTrash, 
  FaCheckCircle, 
  FaExclamationTriangle, 
  FaArrowLeft, 
  FaArrowRight,
  FaTimes,
  FaInfoCircle
} from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import './NewDeclaration.css';

function NewDeclaration() {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    incomes: [{ type: 'SALAIRE', amount: '', description: '' }],
    deductions: [{ type: 'FRAIS_PROFESSIONNELS', amount: '', description: '' }],
    declarationType: 'IR',
    periode: new Date().getFullYear().toString(),
    trimestre: '',
    mois: '',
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

  const MINIMUM_AMOUNT = 200;
  const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:8080';

  const steps = [
    { number: 1, title: 'Revenus', icon: FaEuroSign },
    { number: 2, title: 'Déductions', icon: FaFileAlt },
    { number: 3, title: 'Récapitulatif', icon: FaCalculator }
  ];

  const declarationTypes = [
    { value: 'IR', label: 'Impôt sur le Revenu (IR)' },
    { value: 'IRSA', label: 'Impôt sur les Revenus Salariaux et Assimilés (IRSA)' },
    { value: 'IS', label: 'Impôt sur les Sociétés (IS)' },
    { value: 'TVA', label: 'Taxe sur la Valeur Ajoutée (TVA)' },
    { value: 'IRCM', label: 'Impôt sur les Revenus de Capitaux Mobiliers (IRCM)' }
  ];

  const incomeTypes = [
    { value: 'SALAIRE', label: 'Salaire' },
    { value: 'REVENUS_INDEPENDANTS', label: 'Revenus indépendants' },
    { value: 'INVESTISSEMENTS', label: 'Investissements' },
    { value: 'REVENUS_LOCATIFS', label: 'Revenus locatifs' },
    { value: 'PENSIONS', label: 'Pensions et retraites' },
    { value: 'DIVIDENDES', label: 'Dividendes' },
    { value: 'INTERETS', label: 'Intérêts bancaires' },
    { value: 'PLUS_VALUES', label: 'Plus-values' },
    { value: 'HONORAIRES', label: 'Honoraires' },
    { value: 'AUTRES', label: 'Autres revenus' }
  ];

  const deductionTypes = [
    { value: 'FRAIS_PROFESSIONNELS', label: 'Frais professionnels' },
    { value: 'DONS_OEUVRES', label: 'Dons aux œuvres caritatives' },
    { value: 'FRAIS_GARDE', label: 'Frais de garde d\'enfants' },
    { value: 'INTERETS_EMPRUNT', label: 'Intérêts d\'emprunt immobilier' },
    { value: 'FRAIS_MEDICAUX', label: 'Frais médicaux' },
    { value: 'COTISATIONS_RETRAITE', label: 'Cotisations retraite' },
    { value: 'ASSURANCES', label: 'Assurances professionnelles' },
    { value: 'FORMATION', label: 'Formation professionnelle' },
    { value: 'AUTRES', label: 'Autres déductions' }
  ];

  const periodes = (() => {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let i = 0; i < 5; i++) {
      years.push({ value: (currentYear - i).toString(), label: (currentYear - i).toString() });
    }
    return years;
  })();

  const trimestres = [
    { value: 'T1', label: '1er Trimestre (Janvier - Mars)' },
    { value: 'T2', label: '2ème Trimestre (Avril - Juin)' },
    { value: 'T3', label: '3ème Trimestre (Juillet - Septembre)' },
    { value: 'T4', label: '4ème Trimestre (Octobre - Décembre)' }
  ];

  const mois = [
    { value: '01', label: 'Janvier' },
    { value: '02', label: 'Février' },
    { value: '03', label: 'Mars' },
    { value: '04', label: 'Avril' },
    { value: '05', label: 'Mai' },
    { value: '06', label: 'Juin' },
    { value: '07', label: 'Juillet' },
    { value: '08', label: 'Août' },
    { value: '09', label: 'Septembre' },
    { value: '10', label: 'Octobre' },
    { value: '11', label: 'Novembre' },
    { value: '12', label: 'Décembre' }
  ];

  useEffect(() => {
    fetchDeclarations();
  }, []);

  useEffect(() => {
    calculateTaxAndVAT();
  }, [formData.incomes, formData.deductions, formData.declarationType]);

  useEffect(() => {
    if (draftSaved) {
      const timer = setTimeout(() => setDraftSaved(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [draftSaved]);

  const fetchDeclarations = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${baseUrl}/api/declarations/user`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        setAllDeclarations(response.data.data || []);
      }
    } catch (error) {
      console.error('Erreur récupération déclarations:', error);
    }
  };

  const calculateTaxAndVAT = useCallback(() => {
    const totalIncome = formData.incomes.reduce((sum, income) => 
      sum + parseFloat(income.amount || 0), 0
    );
    const totalDeductions = formData.deductions.reduce((sum, deduction) => 
      sum + parseFloat(deduction.amount || 0), 0
    );
    const taxableIncome = Math.max(0, totalIncome - totalDeductions);
    
    let tax = 0;
    let vat = 0;

    switch (formData.declarationType) {
      case 'IR':
      case 'IRSA':
        if (taxableIncome > 1000000) {
          tax = taxableIncome * 0.30;
        } else if (taxableIncome > 500000) {
          tax = taxableIncome * 0.25;
        } else if (taxableIncome > 250000) {
          tax = taxableIncome * 0.20;
        } else if (taxableIncome > 100000) {
          tax = taxableIncome * 0.15;
        } else {
          tax = taxableIncome * 0.10;
        }
        break;
      
      case 'IS':
        tax = taxableIncome * 0.20;
        break;
      
      case 'TVA':
        vat = taxableIncome * 0.20;
        tax = 0;
        break;
      
      case 'IRCM':
        tax = taxableIncome * 0.15;
        break;
      
      default:
        tax = taxableIncome * 0.15;
    }
    
    setCalculatedTax(tax);
    setCalculatedVAT(vat);
  }, [formData.incomes, formData.deductions, formData.declarationType]);

  const handleInputChange = (section, field, value, index = null) => {
    if (index !== null) {
      setFormData(prev => ({
        ...prev,
        [section]: prev[section].map((item, i) => 
          i === index ? { ...item, [field]: value } : item
        )
      }));
      
      if (validationErrors[`${section}_${index}_${field}`]) {
        setValidationErrors(prev => {
          const newErrors = { ...prev };
          delete newErrors[`${section}_${index}_${field}`];
          return newErrors;
        });
      }
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
      
      if (validationErrors[field]) {
        setValidationErrors(prev => {
          const newErrors = { ...prev };
          delete newErrors[field];
          return newErrors;
        });
      }
    }
    setApiError('');
  };

  const addItem = (section) => {
    const newItem = section === 'incomes' 
      ? { type: 'SALAIRE', amount: '', description: '' }
      : { type: 'FRAIS_PROFESSIONNELS', amount: '', description: '' };
    setFormData(prev => ({ ...prev, [section]: [...prev[section], newItem] }));
  };

  const removeItem = (section, index) => {
    if (formData[section].length > 1) {
      setFormData(prev => ({
        ...prev,
        [section]: prev[section].filter((_, i) => i !== index)
      }));
      
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        Object.keys(newErrors).forEach(key => {
          if (key.startsWith(`${section}_${index}`)) {
            delete newErrors[key];
          }
        });
        return newErrors;
      });
    }
  };

  const validateStep = (step) => {
    const errors = {};
    
    switch (step) {
      case 1:
        if (!formData.declarationType) {
          errors.declarationType = 'Le type de déclaration est requis';
        }
        
        if (!formData.periode) {
          errors.periode = 'La période est requise';
        }

        if (formData.declarationType === 'TVA' && !formData.trimestre) {
          errors.trimestre = 'Le trimestre est requis pour la TVA';
        }

        if (formData.declarationType === 'IRSA' && !formData.mois) {
          errors.mois = 'Le mois est requis pour l\'IRSA';
        }

        formData.incomes.forEach((income, index) => {
          if (!income.amount || income.amount === '') {
            errors[`incomes_${index}_amount`] = 'Le montant est requis';
          } else {
            const amount = parseFloat(income.amount);
            if (isNaN(amount) || amount < MINIMUM_AMOUNT) {
              errors[`incomes_${index}_amount`] = `Le montant minimum est ${MINIMUM_AMOUNT.toLocaleString('fr-FR')} Ar`;
            }
          }
          
          if (!income.description || income.description.trim() === '') {
            errors[`incomes_${index}_description`] = 'La description est requise';
          }
        });

        if (formData.incomes.length === 0) {
          errors.incomes = 'Au moins un revenu doit être déclaré';
        }
        break;
      
      case 2:
        formData.deductions.forEach((deduction, index) => {
          if (deduction.amount && deduction.amount !== '') {
            const amount = parseFloat(deduction.amount);
            if (isNaN(amount)) {
              errors[`deductions_${index}_amount`] = 'Montant invalide';
            } else if (amount < 0) {
              errors[`deductions_${index}_amount`] = 'Le montant ne peut pas être négatif';
            } else if (amount > 0 && amount < MINIMUM_AMOUNT) {
              errors[`deductions_${index}_amount`] = `Le montant minimum est ${MINIMUM_AMOUNT.toLocaleString('fr-FR')} Ar`;
            }
          }
          
          if (deduction.amount && (!deduction.description || deduction.description.trim() === '')) {
            errors[`deductions_${index}_description`] = 'La description est requise';
          }
        });
        break;
      
      case 3:
        const totalIncome = formData.incomes.reduce((sum, income) => 
          sum + parseFloat(income.amount || 0), 0
        );
        
        if (totalIncome < MINIMUM_AMOUNT) {
          errors.totalIncome = `Le revenu total doit être d'au moins ${MINIMUM_AMOUNT.toLocaleString('fr-FR')} Ar`;
        }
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
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const saveDraft = async () => {
    if (!validateStep(currentStep)) return;
    
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      const draftData = {
        ...formData,
        status: 'brouillon'
      };
      
      await axios.post(`${baseUrl}/api/declarations/save-draft`, draftData, {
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
    
    const totalIncome = formData.incomes.reduce((sum, income) => 
      sum + parseFloat(income.amount || 0), 0
    );
    
    if (totalIncome < MINIMUM_AMOUNT) {
      setApiError(`Le revenu total doit être d'au moins ${MINIMUM_AMOUNT.toLocaleString('fr-FR')} Ar`);
      return;
    }
    
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      const submissionData = {
        ...formData,
        montantTotal: totalIncome,
        montantDeductions: formData.deductions.reduce((sum, d) => 
          sum + parseFloat(d.amount || 0), 0
        ),
        montantImposable: totalIncome - formData.deductions.reduce((sum, d) => 
          sum + parseFloat(d.amount || 0), 0
        ),
        montantImpot: formData.declarationType === 'TVA' ? calculatedVAT : calculatedTax,
        status: 'en_attente'
      };
      
      await axios.post(`${baseUrl}/api/declarations/create`, submissionData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setIsSubmitted(true);
      fetchDeclarations();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      setApiError(error.response?.data?.message || 'Erreur lors de la soumission de la déclaration');
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      incomes: [{ type: 'SALAIRE', amount: '', description: '' }],
      deductions: [{ type: 'FRAIS_PROFESSIONNELS', amount: '', description: '' }],
      declarationType: 'IR',
      periode: new Date().getFullYear().toString(),
      trimestre: '',
      mois: '',
      description: ''
    });
    setCurrentStep(1);
    setIsSubmitted(false);
    setValidationErrors({});
    setApiError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-FR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount) + ' Ar';
  };

  const getValidationChecks = () => {
    const checks = [];
    const totalIncome = formData.incomes.reduce((sum, income) => 
      sum + parseFloat(income.amount || 0), 0
    );
    const totalDeductions = formData.deductions.reduce((sum, deduction) => 
      sum + parseFloat(deduction.amount || 0), 0
    );

    checks.push({
      valid: formData.incomes.length > 0 && totalIncome >= MINIMUM_AMOUNT,
      message: `Au moins un revenu d'un montant minimum de ${MINIMUM_AMOUNT.toLocaleString('fr-FR')} Ar`
    });

    checks.push({
      valid: totalDeductions <= totalIncome,
      message: 'Les déductions ne dépassent pas les revenus'
    });

    checks.push({
      valid: formData.declarationType && formData.periode,
      message: 'Type de déclaration et période renseignés'
    });

    return checks;
  };

  return (
    <div className="new-declaration">
      <div className="declaration-container">
        <motion.div
          className="declaration-header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1>Nouvelle Déclaration Fiscale</h1>
          <p>Complétez votre déclaration fiscale en toute simplicité</p>
        </motion.div>

        <AnimatePresence>
          {draftSaved && (
            <motion.div
              className="draft-success"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
            >
              <FaCheckCircle className="success-icon" />
              Brouillon sauvegardé avec succès !
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {apiError && (
            <motion.div
              className="error-message"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <FaExclamationTriangle style={{ marginRight: '0.5rem' }} />
              {apiError}
              <button 
                onClick={() => setApiError('')}
                style={{ 
                  marginLeft: 'auto', 
                  background: 'none', 
                  border: 'none', 
                  color: 'white', 
                  cursor: 'pointer',
                  fontSize: '1.25rem'
                }}
              >
                <FaTimes />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="steps-indicator">
          {steps.map(step => (
            <motion.div
              key={step.number}
              className={`step ${currentStep === step.number ? 'active' : ''} ${currentStep > step.number ? 'completed' : ''}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: step.number * 0.1 }}
            >
              <div className="step-number">{step.number}</div>
              <div className="step-content">
                <step.icon className="step-icon" />
                <span>{step.title}</span>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div
          className="form-content"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          {isSubmitted ? (
            <motion.div 
              className="success-card"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5 }}
            >
              <FaCheckCircle className="success-icon" />
              <h1>Déclaration soumise avec succès !</h1>
              <p>Votre déclaration a été enregistrée et sera traitée dans les plus brefs délais.</p>
              <div className="success-actions">
                <button className="new-declaration-btn" onClick={resetForm}>
                  <FaPlus /> Nouvelle déclaration
                </button>
              </div>
            </motion.div>
          ) : (
            <div>
              {currentStep === 1 && (
                <motion.div 
                  className="step-section"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="form-group">
                    <label>
                      Type de déclaration <span className="required">*</span>
                    </label>
                    <select
                      value={formData.declarationType}
                      onChange={(e) => handleInputChange(null, 'declarationType', e.target.value)}
                      className={validationErrors.declarationType ? 'error' : ''}
                    >
                      {declarationTypes.map((type) => (
                        <option key={type.value} value={type.value}>{type.label}</option>
                      ))}
                    </select>
                    {validationErrors.declarationType && (
                      <span className="error-text">
                        <FaExclamationTriangle /> {validationErrors.declarationType}
                      </span>
                    )}
                  </div>

                  <div className="form-group">
                    <label>
                      Période (Année) <span className="required">*</span>
                    </label>
                    <select
                      value={formData.periode}
                      onChange={(e) => handleInputChange(null, 'periode', e.target.value)}
                      className={validationErrors.periode ? 'error' : ''}
                    >
                      {periodes.map((p) => (
                        <option key={p.value} value={p.value}>{p.label}</option>
                      ))}
                    </select>
                    {validationErrors.periode && (
                      <span className="error-text">
                        <FaExclamationTriangle /> {validationErrors.periode}
                      </span>
                    )}
                  </div>

                  {formData.declarationType === 'TVA' && (
                    <div className="form-group">
                      <label>
                        Trimestre <span className="required">*</span>
                      </label>
                      <select
                        value={formData.trimestre}
                        onChange={(e) => handleInputChange(null, 'trimestre', e.target.value)}
                        className={validationErrors.trimestre ? 'error' : ''}
                      >
                        <option value="">Sélectionnez un trimestre</option>
                        {trimestres.map((t) => (
                          <option key={t.value} value={t.value}>{t.label}</option>
                        ))}
                      </select>
                      {validationErrors.trimestre && (
                        <span className="error-text">
                          <FaExclamationTriangle /> {validationErrors.trimestre}
                        </span>
                      )}
                    </div>
                  )}

                  {formData.declarationType === 'IRSA' && (
                    <div className="form-group">
                      <label>
                        Mois <span className="required">*</span>
                      </label>
                      <select
                        value={formData.mois}
                        onChange={(e) => handleInputChange(null, 'mois', e.target.value)}
                        className={validationErrors.mois ? 'error' : ''}
                      >
                        <option value="">Sélectionnez un mois</option>
                        {mois.map((m) => (
                          <option key={m.value} value={m.value}>{m.label}</option>
                        ))}
                      </select>
                      {validationErrors.mois && (
                        <span className="error-text">
                          <FaExclamationTriangle /> {validationErrors.mois}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="section-header">
                    <h2>
                      <FaEuroSign /> Revenus déclarés
                    </h2>
                    <button className="add-btn" onClick={() => addItem('incomes')}>
                      <FaPlus /> Ajouter un revenu
                    </button>
                  </div>

                  <div className="items-list">
                    {formData.incomes.map((income, index) => (
                      <motion.div 
                        key={index} 
                        className="item-card"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: index * 0.1 }}
                      >
                        <div className="item-form">
                          <div>
                            <select
                              value={income.type}
                              onChange={(e) => handleInputChange('incomes', 'type', e.target.value, index)}
                            >
                              {incomeTypes.map((type) => (
                                <option key={type.value} value={type.value}>{type.label}</option>
                              ))}
                            </select>
                          </div>
                          
                          <div>
                            <input
                              type="number"
                              placeholder={`Min. ${MINIMUM_AMOUNT} Ar`}
                              value={income.amount}
                              onChange={(e) => handleInputChange('incomes', 'amount', e.target.value, index)}
                              className={validationErrors[`incomes_${index}_amount`] ? 'error' : ''}
                              min={MINIMUM_AMOUNT}
                              step="100"
                            />
                            {validationErrors[`incomes_${index}_amount`] && (
                              <span className="error-text">
                                <FaExclamationTriangle /> {validationErrors[`incomes_${index}_amount`]}
                              </span>
                            )}
                          </div>
                          
                          <div>
                            <input
                              type="text"
                              placeholder="Description détaillée"
                              value={income.description}
                              onChange={(e) => handleInputChange('incomes', 'description', e.target.value, index)}
                              className={validationErrors[`incomes_${index}_description`] ? 'error' : ''}
                            />
                            {validationErrors[`incomes_${index}_description`] && (
                              <span className="error-text">
                                <FaExclamationTriangle /> {validationErrors[`incomes_${index}_description`]}
                              </span>
                            )}
                          </div>
                          
                          {formData.incomes.length > 1 && (
                            <button 
                              className="remove-btn" 
                              onClick={() => removeItem('incomes', index)}
                              title="Supprimer ce revenu"
                            >
                              <FaTrash />
                            </button>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  <div className="help-text" style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <FaInfoCircle />
                    Le montant minimum par revenu est de {MINIMUM_AMOUNT.toLocaleString('fr-FR')} Ar
                  </div>
                </motion.div>
              )}

              {currentStep === 2 && (
                <motion.div 
                  className="step-section"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="section-header">
                    <h2>
                      <FaFileAlt /> Déductions fiscales
                    </h2>
                    <button className="add-btn" onClick={() => addItem('deductions')}>
                      <FaPlus /> Ajouter une déduction
                    </button>
                  </div>

                  <div className="items-list">
                    {formData.deductions.map((deduction, index) => (
                      <motion.div 
                        key={index} 
                        className="item-card"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: index * 0.1 }}
                      >
                        <div className="item-form">
                          <div>
                            <select
                              value={deduction.type}
                              onChange={(e) => handleInputChange('deductions', 'type', e.target.value, index)}
                            >
                              {deductionTypes.map((type) => (
                                <option key={type.value} value={type.value}>{type.label}</option>
                              ))}
                            </select>
                          </div>
                          
                          <div>
                            <input
                              type="number"
                              placeholder={`Min. ${MINIMUM_AMOUNT} Ar`}
                              value={deduction.amount}
                              onChange={(e) => handleInputChange('deductions', 'amount', e.target.value, index)}
                              className={validationErrors[`deductions_${index}_amount`] ? 'error' : ''}
                              min="0"
                              step="100"
                            />
                            {validationErrors[`deductions_${index}_amount`] && (
                              <span className="error-text">
                                <FaExclamationTriangle /> {validationErrors[`deductions_${index}_amount`]}
                              </span>
                            )}
                          </div>
                          
                          <div>
                            <input
                              type="text"
                              placeholder="Description détaillée"
                              value={deduction.description}
                              onChange={(e) => handleInputChange('deductions', 'description', e.target.value, index)}
                              className={validationErrors[`deductions_${index}_description`] ? 'error' : ''}
                            />
                            {validationErrors[`deductions_${index}_description`] && (
                              <span className="error-text">
                                <FaExclamationTriangle /> {validationErrors[`deductions_${index}_description`]}
                              </span>
                            )}
                          </div>
                          
                          {formData.deductions.length > 1 && (
                            <button 
                              className="remove-btn" 
                              onClick={() => removeItem('deductions', index)}
                              title="Supprimer cette déduction"
                            >
                              <FaTrash />
                            </button>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  <div className="help-text" style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <FaInfoCircle />
                    Les déductions sont optionnelles. Montant minimum si renseigné: {MINIMUM_AMOUNT.toLocaleString('fr-FR')} Ar
                  </div>
                </motion.div>
              )}

              {currentStep === 3 && (
                <motion.div 
                  className="step-section"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="form-group">
                    <label>Description additionnelle (optionnel)</label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => handleInputChange(null, 'description', e.target.value)}
                      placeholder="Ajoutez des informations complémentaires sur votre déclaration..."
                      rows="4"
                    />
                    <span className="help-text">
                      Vous pouvez préciser des éléments particuliers concernant votre déclaration
                    </span>
                  </div>

                  <div className="calculation-summary">
                    <div className="summary-card">
                      <h3>
                        <FaCalculator /> Récapitulatif de votre déclaration
                      </h3>
                      <div className="summary-grid">
                        <div className="summary-item">
                          <span className="summary-label">Total des revenus</span>
                          <span className="summary-value income">
                            {formatCurrency(
                              formData.incomes.reduce((sum, income) => 
                                sum + parseFloat(income.amount || 0), 0
                              )
                            )}
                          </span>
                        </div>
                        <div className="summary-item">
                          <span className="summary-label">Total des déductions</span>
                          <span className="summary-value deduction">
                            {formatCurrency(
                              formData.deductions.reduce((sum, deduction) => 
                                sum + parseFloat(deduction.amount || 0), 0
                              )
                            )}
                          </span>
                        </div>
                        <div className="summary-item">
                          <span className="summary-label">Revenu imposable</span>
                          <span className="summary-value">
                            {formatCurrency(
                              Math.max(0, 
                                formData.incomes.reduce((sum, income) => 
                                  sum + parseFloat(income.amount || 0), 0
                                ) - 
                                formData.deductions.reduce((sum, deduction) => 
                                  sum + parseFloat(deduction.amount || 0), 0
                                )
                              )
                            )}
                          </span>
                        </div>
                        {formData.declarationType === 'TVA' ? (
                          <div className="summary-item">
                            <span className="summary-label">TVA calculée (20%)</span>
                            <span className="summary-value tax">
                              {formatCurrency(calculatedVAT)}
                            </span>
                          </div>
                        ) : (
                          <div className="summary-item">
                            <span className="summary-label">Impôt calculé</span>
                            <span className="summary-value tax">
                              {formatCurrency(calculatedTax)}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="validation-checks">
                      <h4>
                        <FaCheckCircle /> Vérification des données
                      </h4>
                      {getValidationChecks().map((check, index) => (
                        <div key={index} className="check-item">
                          {check.valid ? (
                            <FaCheckCircle className="check-icon success" />
                          ) : (
                            <FaExclamationTriangle className="check-icon error" />
                          )}
                          <span style={{ color: check.valid ? '#10b981' : '#ef4444' }}>
                            {check.message}
                          </span>
                        </div>
                      ))}
                    </div>

                    {allDeclarations.length > 0 && (
                      <div className="all-declarations">
                        <h3>Vos déclarations précédentes</h3>
                        <div className="declarations-list">
                          {allDeclarations.slice(0, 6).map((decl, index) => (
                            <motion.div 
                              key={index} 
                              className="declaration-card"
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.3, delay: index * 0.05 }}
                            >
                              <p><strong>Type:</strong> {decl.typeImpot}</p>
                              <p><strong>Période:</strong> {decl.periode}</p>
                              <p><strong>Montant:</strong> {formatCurrency(decl.montant || 0)}</p>
                              <p>
                                <strong>Statut:</strong> 
                                <span style={{ 
                                  marginLeft: '0.5rem',
                                  padding: '0.25rem 0.75rem',
                                  borderRadius: '12px',
                                  fontSize: '0.875rem',
                                  fontWeight: 'bold',
                                  background: decl.status === 'validee' ? '#dcfce7' : 
                                             decl.status === 'en_attente' ? '#fef3c7' : 
                                             decl.status === 'rejetee' ? '#fee2e2' : '#f3f4f6',
                                  color: decl.status === 'validee' ? '#166534' : 
                                         decl.status === 'en_attente' ? '#854d0e' : 
                                         decl.status === 'rejetee' ? '#991b1b' : '#374151'
                                }}>
                                  {decl.status === 'validee' ? 'Validée' :
                                   decl.status === 'en_attente' ? 'En attente' :
                                   decl.status === 'rejetee' ? 'Rejetée' :
                                   decl.status === 'brouillon' ? 'Brouillon' : decl.status}
                                </span>
                              </p>
                            </motion.div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </div>
          )}
        </motion.div>

        {!isSubmitted && (
          <motion.div 
            className="form-navigation"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="nav-left">
              {currentStep > 1 && (
                <button 
                  className="nav-btn secondary" 
                  onClick={prevStep} 
                  disabled={isLoading}
                >
                  <FaArrowLeft /> Précédent
                </button>
              )}
            </div>
            
            <div className="nav-center">
              <button 
                className="nav-btn tertiary" 
                onClick={saveDraft} 
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <span className="loading-spinner"></span> Sauvegarde...
                  </>
                ) : (
                  <>
                    <FaSave /> Sauvegarder brouillon
                  </>
                )}
              </button>
            </div>
            
            <div className="nav-right">
              {currentStep < 3 ? (
                <button 
                  className="nav-btn primary" 
                  onClick={nextStep} 
                  disabled={isLoading}
                >
                  Suivant <FaArrowRight />
                </button>
              ) : (
                <button 
                  className="nav-btn submit" 
                  onClick={handleSubmit} 
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <span className="loading-spinner"></span> Envoi...
                    </>
                  ) : (
                    <>
                      <FaPaperPlane /> Soumettre la déclaration
                    </>
                  )}
                </button>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

export default NewDeclaration;