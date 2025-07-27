import React, { useState, useEffect } from 'react';
import ReCAPTCHA from 'react-google-recaptcha';
import { useNavigate } from 'react-router-dom';
import { FaCheck, FaLock, FaBuilding, FaUser } from 'react-icons/fa';
import Footer from './Footer';
import LanguageSelector from './LanguageSelector';
import './styles.css';

const Register = () => {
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
  const [shake, setShake] = useState(false);
  const [recaptchaToken, setRecaptchaToken] = useState(null);
  const [language, setLanguage] = useState('fr');
  const navigate = useNavigate();

  const handleRegister = (e) => {
    e.preventDefault();
    setError('');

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
      setError(translations[language].registerSuccess);
      setTimeout(() => {
        setError('');
        navigate('/login');
      }, 2000);
    }

    if (error) {
      setShake(true);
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
      forgot: 'Mot de passe oublié ?',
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
      forgot: 'Hadino ny teny miafina ?',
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
    },
  };
    const handleLogin = () => {
    navigate('/login'); // Redirection vers la page d'inscription
  };

  return (
    <div className={`container ${shake ? 'shake' : ''}`}>
      <h2>{translations[language].register}</h2>
      <form className="register-form" onSubmit={handleRegister}>
        <div className="input-group">
          <div className="account-type-wrapper">
            <FaBuilding className="account-icon" />
            <select
              value={accountType}
              onChange={(e) => setAccountType(e.target.value)}
              className="account-type-select"
              aria-label={translations[language].accountType}
            >
              <option value="enterprise">{translations[language].enterprise}</option>
              <option value="individual">{translations[language].individual}</option>
            </select>
            <FaUser className="account-icon individual-icon" />
          </div>
        </div>
        <div className="input-group">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={
              accountType === 'enterprise'
                ? translations[language].nameEnterprise
                : translations[language].nameIndividual
            }
            className={!name ? 'error-border' : ''}
            aria-label={
              accountType === 'enterprise'
                ? translations[language].nameEnterprise
                : translations[language].nameIndividual
            }
          />
        </div>
        {accountType === 'enterprise' && (
          <div className="input-group">
            <input
              type="text"
              value={nif}
              onChange={(e) => setNif(e.target.value)}
              placeholder={translations[language].nif}
              className={nif && !/^\d{12}$/.test(nif) ? 'error-border' : ''}
              aria-label={translations[language].nif}
            />
          </div>
        )}
        <div className="input-group">
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder={translations[language].address}
            className={!address ? 'error-border' : ''}
            aria-label={translations[language].address}
          />
        </div>
        <div className="input-group">
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder={translations[language].phone}
            className={phone && !/^\+261\d{9}$/.test(phone) ? 'error-border' : ''}
            aria-label={translations[language].phone}
          />
        </div>
        <div className="input-group">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={translations[language].email}
            className={email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? 'error-border' : ''}
            aria-label={translations[language].email}
          />
        </div>
        <div className="input-group">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={translations[language].password}
            className={password && (password.length < 8 || !/[!@#$%^&*]/.test(password)) ? 'error-border' : ''}
            aria-label={translations[language].password}
          />
          <FaLock className="icon password-icon" />
        </div>
        <div className="input-group">
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder={translations[language].confirm}
            className={confirmPassword && password !== confirmPassword ? 'error-border' : ''}
            aria-label={translations[language].confirm}
          />
          <FaLock className="icon password-icon" />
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
         <button className="login-link" onClick={handleLogin}>
             Retour à la connexion
            </button>
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit">
          <FaCheck className="icon" /> {translations[language].submit}
        </button>
      </form>
      <LanguageSelector language={language} setLanguage={setLanguage} />
      <Footer />
    </div>
  );
};

export default Register;