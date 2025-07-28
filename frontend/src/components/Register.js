import React, { useState, useEffect } from 'react';
import ReCAPTCHA from 'react-google-recaptcha';
import { useNavigate } from 'react-router-dom';
import { FaCheckCircle, FaKey, FaIndustry, FaUserCircle, FaPhone } from 'react-icons/fa';
import Footer from './Footer';
import LanguageSelector from './LanguageSelector';
import './styles.css';

const Register = ({ language, setLanguage }) => {
  const [accountType, setAccountType] = useState('enterprise');
  const [name, setName] = useState('');
  const [nif, setNif] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [shake, setShake] = useState(false);
  const [recaptchaToken, setRecaptchaToken] = useState(null);
  const navigate = useNavigate();

  const translations = {
    fr: {
      register: 'Inscription',
      accountType: 'Type de compte',
      enterprise: 'Entreprise',
      individual: 'Contribuable individuel',
      nameEnterprise: 'Nom de l’entreprise',
      nameIndividual: 'Nom complet',
      nif: 'NIF (Numéro d’Identification Fiscale)',
      address: 'Adresse',
      phone: 'Téléphone',
      email: 'Email',
      password: 'Mot de passe',
      confirm: 'Confirmer le mot de passe',
      terms: 'J’accepte les ',
      termsLink: 'conditions générales',
      submit: 'Soumettre',
      fillAllFields: 'Veuillez remplir tous les champs obligatoires.',
      fillNif: 'Veuillez entrer un NIF pour les entreprises.',
      invalidEmail: 'L’email saisi est invalide.',
      invalidNif: 'Le NIF doit contenir exactement 12 chiffres.',
      invalidPhone: 'Le numéro de téléphone doit commencer par +261 suivi de 9 chiffres.',
      invalidPassword: 'Le mot de passe doit contenir au moins 8 caractères, incluant un caractère spécial.',
      passwordMismatch: 'Les mots de passe ne correspondent pas.',
      termsNotAccepted: 'Vous devez accepter les conditions générales.',
      recaptchaError: 'Veuillez vérifier que vous n’êtes pas un robot.',
      registerSuccess: 'Inscription réussie ! Redirection vers la connexion...',
      backToLogin: 'Retour à la connexion',
    },
    mg: {
      register: 'Hisoratra anarana',
      accountType: 'Karazana kaonty',
      enterprise: 'Orinasa',
      individual: 'Mpandoa hetra tsirairay',
      nameEnterprise: 'Anaran’ny orinasa',
      nameIndividual: 'Anarana feno',
      nif: 'NIF (Laharan’ny fiahiana ara-bola)',
      address: 'Adiresy',
      phone: 'Laharana finday',
      email: 'Email',
      password: 'Teny miafina',
      confirm: 'Hamafiso ny teny miafina',
      terms: 'Manaiky ny ',
      termsLink: 'fepetra ankapobeny',
      submit: 'Alefa',
      fillAllFields: 'Fenoy ny saha ilaina rehetra.',
      fillNif: 'Ampidiro ny NIF ho an’ny orinasa.',
      invalidEmail: 'Tsy mety ny email nampidirinao.',
      invalidNif: 'Ny NIF dia tokony misy isa 12 marina.',
      invalidPhone: 'Ny laharana finday dia tokony manomboka amin’ny +261 ary misy isa 9.',
      invalidPassword: 'Ny teny miafina dia tokony misy toetra 8 farafahakeliny, misy toetra manokana.',
      passwordMismatch: 'Tsy mifanaraka ny teny miafina.',
      termsNotAccepted: 'Tsy maintsy manaiky ny fepetra ankapobeny ianao.',
      recaptchaError: 'Hamafiso fa tsy robot ianao.',
      registerSuccess: 'Nisoratra anarana soa aman-tsara ! Manodina mankany amin’ny fidirana...',
      backToLogin: 'Hiverina amin’ny fidirana',
    },
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsLoading(true);

    if (!recaptchaToken) {
      setError(translations[language].recaptchaError);
    } else if (!name || !address || !phone || !email || !password || !confirmPassword) {
      setError(translations[language].fillAllFields);
    } else if (accountType === 'enterprise' && !nif) {
      setError(translations[language].fillNif);
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError(translations[language].invalidEmail);
    } else if (accountType === 'enterprise' && !/^\d{12}$/.test(nif)) {
      setError(translations[language].invalidNif);
    } else if (!/^\+261\d{9}$/.test(phone)) {
      setError(translations[language].invalidPhone);
    } else if (password.length < 8 || !/[!@#$%^&*]/.test(password)) {
      setError(translations[language].invalidPassword);
    } else if (password !== confirmPassword) {
      setError(translations[language].passwordMismatch);
    } else if (!acceptTerms) {
      setError(translations[language].termsNotAccepted);
    } else {
      // Simulate API call
      setTimeout(() => {
        setSuccess(translations[language].registerSuccess);
        setIsLoading(false);
        setTimeout(() => {
          setSuccess('');
          navigate('/login');
        }, 2000);
      }, 1000);
    }

    if (error) {
      setShake(true);
      setIsLoading(false);
      setTimeout(() => setShake(false), 500);
    }
  };

  useEffect(() => {
    if (error) {
      setShake(true);
      const timer = setTimeout(() => setShake(false), 500);
      return () => clearTimeout(timer);
    }
  }, [error]);

  return (
    <div className="app-container">
      <div className={`container ${shake ? 'shake' : ''}`}>
        <div className="language-selector-wrapper">
          <LanguageSelector language={language} setLanguage={setLanguage} />
        </div>
        <div className="logo" aria-label="Logo" />
        <h2>{translations[language].register}</h2>
        <form className="register-form" onSubmit={handleRegister}>
          <div className="register-left">
            <div className="input-group">
              <div className="account-type-wrapper">
                <FaIndustry className="account-icon" />
                <select
                  value={accountType}
                  onChange={(e) => setAccountType(e.target.value)}
                  className="account-type-select"
                  aria-label={translations[language].accountType}
                >
                  <option value="enterprise">{translations[language].enterprise}</option>
                  <option value="individual">{translations[language].individual}</option>
                </select>
                <FaUserCircle className="account-icon individual-icon" />
              </div>
            </div>
            <div className="input-group">
              <FaUserCircle className="input-icon" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={
                  accountType === 'enterprise'
                    ? translations[language].nameEnterprise
                    : translations[language].nameIndividual
                }
                className={!name && error ? 'error-border' : ''}
                aria-label={
                  accountType === 'enterprise'
                    ? translations[language].nameEnterprise
                    : translations[language].nameIndividual
                }
                autoComplete="name"
              />
            </div>
            {accountType === 'enterprise' && (
              <div className="input-group">
                <FaIndustry className="input-icon" />
                <input
                  type="text"
                  value={nif}
                  onChange={(e) => setNif(e.target.value)}
                  placeholder={translations[language].nif}
                  className={nif && !/^\d{12}$/.test(nif) && error ? 'error-border' : ''}
                  aria-label={translations[language].nif}
                  autoComplete="off"
                />
              </div>
            )}
            <div className="input-group">
              <FaIndustry className="input-icon" />
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder={translations[language].address}
                className={!address && error ? 'error-border' : ''}
                aria-label={translations[language].address}
                autoComplete="street-address"
              />
            </div>
          </div>
          <div className="register-right">
            <div className="input-group">
              <FaPhone className="input-icon" />
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={translations[language].phone}
                className={phone && !/^\+261\d{9}$/.test(phone) && error ? 'error-border' : ''}
                aria-label={translations[language].phone}
                autoComplete="tel"
              />
            </div>
            <div className="input-group">
              <FaPhone className="input-icon" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={translations[language].email}
                className={email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && error ? 'error-border' : ''}
                aria-label={translations[language].email}
                autoComplete="email"
              />
            </div>
            <div className="input-group">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={translations[language].password}
                className={password && (password.length < 8 || !/[!@#$%^&*]/.test(password)) && error ? 'error-border' : ''}
                aria-label={translations[language].password}
                autoComplete="new-password"
              />
              <FaKey className="password-icon" />
            </div>
            <div className="input-group">
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder={translations[language].confirm}
                className={confirmPassword && password !== confirmPassword && error ? 'error-border' : ''}
                aria-label={translations[language].confirm}
                autoComplete="new-password"
              />
              <FaKey className="password-icon" />
            </div>
          </div>
          <div className="terms-group">
            <input
              type="checkbox"
              checked={acceptTerms}
              onChange={(e) => setAcceptTerms(e.target.checked)}
              id="terms"
              aria-label={translations[language].terms}
            />
            <label htmlFor="terms">
              {translations[language].terms}
              <a
                href="/terms"
                className="terms-link"
                onClick={(e) => {
                  e.preventDefault();
                  alert(translations[language].termsLink);
                }}
                aria-label={translations[language].termsLink}
              >
                {translations[language].termsLink}
              </a>
            </label>
          </div>
          <div className="recaptcha">
            <ReCAPTCHA
              sitekey={process.env.REACT_APP_RECAPTCHA_KEY || 'YOUR_RECAPTCHA_SITE_KEY'}
              onChange={(token) => setRecaptchaToken(token)}
              aria-label="reCAPTCHA verification"
            />
          </div>
          {error && <p className="error" role="alert">{error}</p>}
          {success && <p className="success" role="alert">{success}</p>}
          <button type="submit" disabled={isLoading} className={isLoading ? 'loading' : ''}>
            <FaCheckCircle className="icon" /> {isLoading ? 'Chargement...' : translations[language].submit}
          </button>
          <div className="navigation-buttons">
            <button
              type="button"
              className="back-button login-link"
              onClick={() => navigate('/login')}
              disabled={isLoading}
            >
              {translations[language].backToLogin}
            </button>
          </div>
        </form>
      </div>
      <Footer />
    </div>
  );
};

export default Register;