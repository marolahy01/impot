import React, { useState, useEffect, useMemo } from 'react';
import { FaUser, FaLock, FaEye, FaEyeSlash, FaCheckCircle, FaExclamationTriangle, FaPhone, FaEnvelope, FaMapMarkerAlt, FaIdCard } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import axiosRetry from 'axios-retry';
import ReCAPTCHA from 'react-google-recaptcha';
import './Auth.css';

// Configure axios-retry
axiosRetry(axios, {
  retries: 3,
  retryDelay: (retryCount) => retryCount * 1000,
  retryCondition: (error) => {
    return axiosRetry.isNetworkOrIdempotentRequestError(error) || (error.response && error.response.status >= 500);
  },
});

const Register = () => {
  const [formData, setFormData] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [registerStep, setRegisterStep] = useState(1);
  const [showSuccess, setShowSuccess] = useState(false);
  const [recaptchaToken, setRecaptchaToken] = useState('');
  const [regions, setRegions] = useState([]);
  const [districts, setDistricts] = useState([]);

  const madagascarRegions = useMemo(() => ({
    'Analamanga': ['Antananarivo-Renivohitra', 'Antananarivo-Avaradrano', 'Ambohidratrimo', 'Anjozorobe', 'Ankazobe', 'Manjakandriana'],
    'Vakinankaratra': ['Antsirabe I', 'Antsirabe II', 'Ambatolampy', 'Antanifotsy', 'Betafo', 'Faratsiho', 'Mandoto'],
    'Itasy': ['Miarinarivo', 'Arivonimamo', 'Soavinandriana', 'Tsiroanomandidy'],
    'Bongolava': ['Tsiroanomandidy', 'Fenoarivohitra'],
    'Haute Matsiatra': ['Fianarantsoa', 'Ambositra', 'Ambatofinandrahana', 'Ikalamavony', 'Lalangina', 'Isandra', 'Vohibato'],
    'Amoron\'i Mania': ['Ambositra', 'Fandriana', 'Manandriana', 'Ambohimahasoa'],
    'Vatovavy-Fitovinany': ['Mananjary', 'Manakara', 'Vohipeno', 'Farafangana', 'Vangaindrano', 'Ifanadiana', 'Nosy Varika'],
    'Ihorombe': ['Ihosy', 'Ivohibe'],
    'Atsimo-Atsinanana': ['Farafangana', 'Vangaindrano', 'Vohipeno', 'Befotaka', 'Midongy du Sud'],
    'Atsinanana': ['Tamatave', 'Brickaville', 'Vatomandry', 'Mahanoro', 'Marolambo'],
    'Analanjirofo': ['Fenerive Est', 'Vavatenina', 'Soanierana-Ivongo', 'Sainte Marie', 'Maroantsetra', 'Mananara Nord'],
    'Alaotra-Mangoro': ['Ambatondrazaka', 'Moramanga', 'Anosibe An\'Ala', 'Amparafaravola', 'Andilamena'],
    'Boeny': ['Majunga', 'Ambato-Boeni', 'Soalala', 'Mitsinjo', 'Marovoay', 'Kandreho'],
    'Sofia': ['Antsohihy', 'Mandritsara', 'Befandriana-Nord', 'Bealanana', 'Port-Bergé', 'Analalava', 'Mampikony'],
    'Betsiboka': ['Kandreho', 'Maevatanana', 'Tsaratanana'],
    'Melaky': ['Maintirano', 'Antsalova', 'Besalampy', 'Morafenobe'],
    'Atsimo-Andrefana': ['Toliara', 'Sakaraha', 'Ankazoabo', 'Morombe', 'Betioky', 'Ampanihy', 'Beloha'],
    'Androy': ['Ambovombe', 'Bekily', 'Beloha', 'Tsihombe'],
    'Anosy': ['Fort Dauphin', 'Amboasary', 'Betroka', 'Taolanaro']
  }), []);

  useEffect(() => {
    setRegions(Object.keys(madagascarRegions));
  }, [madagascarRegions]);

  useEffect(() => {
    if (formData.region) {
      setDistricts(madagascarRegions[formData.region] || []);
      setFormData(prev => {
        if (!madagascarRegions[prev.region]?.includes(prev.district)) {
          return { ...prev, district: '' };
        }
        return prev;
      });
    } else {
      setDistricts([]);
    }
  }, [formData.region, madagascarRegions]);

  const handleInputChange = (field, value) => {
    const processedValue = typeof value === 'string' && ['nom', 'prenoms', 'nif', 'cin', 'email', 'telephone', 'region', 'district', 'password', 'confirmPassword'].includes(field) ? value.trim() : value;
    setFormData(prev => ({ ...prev, [field]: processedValue }));
    setErrors(prev => ({ ...prev, [field]: null }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (registerStep === 1) {
      if (!formData.nom || formData.nom.length < 2) {
        newErrors.nom = 'Nom requis (2+ caractères)';
      }
      if (!formData.prenoms || formData.prenoms.length < 2) {
        newErrors.prenoms = 'Prénoms requis (2+ caractères)';
      }
      if (!formData.nif || !/^\d{10}$/.test(formData.nif)) {
        newErrors.nif = 'NIF doit contenir exactement 10 chiffres';
      }
      if (!formData.cin || !/^\d{12}$/.test(formData.cin)) {
        newErrors.cin = 'CIN doit contenir exactement 12 chiffres';
      }
    } else if (registerStep === 2) {
      if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        newErrors.email = 'Email valide requis';
      }
      if (!formData.telephone || !/^(0(33|34|32|38|39|37)\d{7}|\+261(33|34|32|38|39|37)\d{7})$/.test(formData.telephone)) {
        newErrors.telephone = 'Numéro de téléphone invalide. Utilisez le format 0 ou +261 suivi de 33/34/32/38/39/37 et 7 chiffres';
      }
    } else if (registerStep === 3) {
      if (!formData.region) {
        newErrors.region = 'Région requise';
      }
      if (!formData.district) {
        newErrors.district = 'District requis';
      }
    } else if (registerStep === 4) {
      if (!formData.password || !/(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}/.test(formData.password)) {
        newErrors.password = 'Mot de passe doit contenir 8+ caractères avec majuscule, minuscule et chiffre';
      }
      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Les mots de passe ne correspondent pas';
      }
      if (!formData.acceptCGU) {
        newErrors.acceptCGU = 'Vous devez accepter les CGU';
      }
      if (!recaptchaToken) {
        newErrors.recaptcha = 'Veuillez vérifier le reCAPTCHA';
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRecaptchaChange = (token) => {
    setRecaptchaToken(token);
    if (errors.recaptcha) {
      setErrors(prev => ({ ...prev, recaptcha: null }));
    }
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    if (registerStep < 4) {
      setRegisterStep(registerStep + 1);
      return;
    }

    setIsLoading(true);
    try {
      console.log('Sending registration request:', {
        nom: formData.nom,
        prenoms: formData.prenoms,
        nif: formData.nif,
        cin: formData.cin,
        email: formData.email,
        telephone: formData.telephone,
        region: formData.region,
        district: formData.district,
        password: '****',
        recaptchaToken: recaptchaToken ? '****' : 'missing'
      });

      const response = await axios.post('http://localhost:8080/api/auth/user/register', {
        nom: formData.nom,
        prenoms: formData.prenoms,
        nif: formData.nif,
        cin: formData.cin,
        email: formData.email,
        telephone: formData.telephone,
        region: formData.region,
        district: formData.district,
        password: formData.password,
        recaptchaToken
      }, {
        headers: { 'Content-Type': 'application/json' }
      });

      console.log('Registration response:', response.data);

      if (response.data.success) {
        setShowSuccess(true);
        setTimeout(() => {
          setShowSuccess(false);
          window.location.href = '/login';
        }, 3000);
      } else {
        throw new Error(response.data.message || 'Erreur lors de l\'inscription');
      }
    } catch (error) {
      console.error('Registration error:', error.response?.data, error.message);
      let errorMessage = error.response?.data?.message || error.message || 'Erreur de connexion au serveur. Vérifiez votre réseau ou réessayez.';
      if (error.response?.data?.message.includes('email est déjà utilisé')) {
        errorMessage = 'Cet email est déjà enregistré.';
        setErrors(prev => ({ ...prev, email: errorMessage }));
      } else if (error.response?.data?.message.includes('NIF est déjà utilisé')) {
        errorMessage = 'Ce NIF est déjà enregistré.';
        setErrors(prev => ({ ...prev, nif: errorMessage }));
      } else if (error.response?.data?.message.includes('CIN est déjà utilisé')) {
        errorMessage = 'Ce CIN est déjà enregistré.';
        setErrors(prev => ({ ...prev, cin: errorMessage }));
      } else if (error.response?.data?.message.includes('reCAPTCHA')) {
        errorMessage = 'Échec de la vérification reCAPTCHA.';
        setErrors(prev => ({ ...prev, recaptcha: errorMessage }));
      } else if (error.code === 'ERR_NETWORK') {
        errorMessage = 'Impossible de contacter le serveur. Vérifiez si le serveur est en cours d\'exécution sur http://localhost:8080.';
      } else if (error.response?.status >= 500) {
        errorMessage = 'Erreur interne du serveur. Veuillez réessayer plus tard.';
      } else if (error.response?.status === 403) {
        errorMessage = 'Accès refusé. Vérifiez la configuration CORS ou les permissions du serveur.';
      } else if (error.response?.status === 404) {
        errorMessage = 'Endpoint non trouvé. Vérifiez si l\'URL http://localhost:8080/api/auth/user/register est correcte.';
      }
      if (!errorMessage.includes('email') && !errorMessage.includes('NIF') && !errorMessage.includes('CIN') && !errorMessage.includes('reCAPTCHA')) {
        setErrors(prev => ({ ...prev, server: errorMessage }));
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-wrapper">
        <div className="left-panel">
          <div className="logo"></div>
          <h1 className="left-title">Centre Fiscal A</h1>
          <p className="left-subtitle">Système ISI - Création de compte sécurisée</p>
        </div>
        <div className="right-panel">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="form-title">Création de Compte 🔒</h2>
            <p className="form-subtitle">
              Étape {registerStep} : {registerStep === 1 ? 'Informations personnelles' : registerStep === 2 ? 'Contact' : registerStep === 3 ? 'Localisation' : 'Sécurité'}
            </p>

            {showSuccess && (
              <motion.div
                className="success-message"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
              >
                <FaCheckCircle />
                Compte créé avec succès ! Redirection...
              </motion.div>
            )}
            {errors.server && (
              <div className="error-message">
                <FaExclamationTriangle />
                {errors.server}
              </div>
            )}

            <div className="form">
              <AnimatePresence>
                {registerStep === 1 && (
                  <motion.div
                    key="step1"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="input-group">
                      <div className="input-icon">
                        <FaUser />
                      </div>
                      <input
                        type="text"
                        placeholder="Nom"
                        value={formData.nom || ''}
                        onChange={(e) => handleInputChange('nom', e.target.value)}
                        className={`input ${errors.nom ? 'input-error' : ''}`}
                      />
                      {errors.nom && (
                        <div className="error-message">
                          <FaExclamationTriangle />
                          {errors.nom}
                        </div>
                      )}
                    </div>
                    <div className="input-group">
                      <div className="input-icon">
                        <FaUser />
                      </div>
                      <input
                        type="text"
                        placeholder="Prénoms"
                        value={formData.prenoms || ''}
                        onChange={(e) => handleInputChange('prenoms', e.target.value)}
                        className={`input ${errors.prenoms ? 'input-error' : ''}`}
                      />
                      {errors.prenoms && (
                        <div className="error-message">
                          <FaExclamationTriangle />
                          {errors.prenoms}
                        </div>
                      )}
                    </div>
                    <div className="input-group">
                      <div className="input-icon">
                        <FaIdCard />
                      </div>
                      <input
                        type="text"
                        placeholder="NIF (10 chiffres)"
                        value={formData.nif || ''}
                        onChange={(e) => handleInputChange('nif', e.target.value)}
                        className={`input ${errors.nif ? 'input-error' : ''}`}
                      />
                      {errors.nif && (
                        <div className="error-message">
                          <FaExclamationTriangle />
                          {errors.nif}
                        </div>
                      )}
                    </div>
                    <div className="input-group">
                      <div className="input-icon">
                        <FaIdCard />
                      </div>
                      <input
                        type="text"
                        placeholder="CIN (12 chiffres)"
                        value={formData.cin || ''}
                        onChange={(e) => handleInputChange('cin', e.target.value)}
                        className={`input ${errors.cin ? 'input-error' : ''}`}
                      />
                      {errors.cin && (
                        <div className="error-message">
                          <FaExclamationTriangle />
                          {errors.cin}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
                {registerStep === 2 && (
                  <motion.div
                    key="step2"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="input-group">
                      <div className="input-icon">
                        <FaEnvelope />
                      </div>
                      <input
                        type="email"
                        placeholder="Email"
                        value={formData.email || ''}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        className={`input ${errors.email ? 'input-error' : ''}`}
                      />
                      {errors.email && (
                        <div className="error-message">
                          <FaExclamationTriangle />
                          {errors.email}
                        </div>
                      )}
                    </div>
                    <div className="input-group">
                      <div className="input-icon">
                        <FaPhone />
                      </div>
                      <input
                        type="text"
                        placeholder="Téléphone (ex: +26133xxxxxxx)"
                        value={formData.telephone || ''}
                        onChange={(e) => handleInputChange('telephone', e.target.value)}
                        className={`input ${errors.telephone ? 'input-error' : ''}`}
                      />
                      {errors.telephone && (
                        <div className="error-message">
                          <FaExclamationTriangle />
                          {errors.telephone}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
                {registerStep === 3 && (
                  <motion.div
                    key="step3"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="input-group">
                      <div className="input-icon">
                        <FaMapMarkerAlt />
                      </div>
                      <select
                        value={formData.region || ''}
                        onChange={(e) => handleInputChange('region', e.target.value)}
                        className={`input ${errors.region ? 'input-error' : ''}`}
                      >
                        <option value="">Sélectionnez une région</option>
                        {regions.map(region => (
                          <option key={region} value={region}>{region}</option>
                        ))}
                      </select>
                      {errors.region && (
                        <div className="error-message">
                          <FaExclamationTriangle />
                          {errors.region}
                        </div>
                      )}
                    </div>
                    <div className="input-group">
                      <div className="input-icon">
                        <FaMapMarkerAlt />
                      </div>
                      <select
                        value={formData.district || ''}
                        onChange={(e) => handleInputChange('district', e.target.value)}
                        className={`input ${errors.district ? 'input-error' : ''}`}
                        disabled={!formData.region}
                      >
                        <option value="">Sélectionnez un district</option>
                        {districts.map(district => (
                          <option key={district} value={district}>{district}</option>
                        ))}
                      </select>
                      {errors.district && (
                        <div className="error-message">
                          <FaExclamationTriangle />
                          {errors.district}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
                {registerStep === 4 && (
                  <motion.div
                    key="step4"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="input-group">
                      <div className="input-icon">
                        <FaLock />
                      </div>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Mot de passe"
                        value={formData.password || ''}
                        onChange={(e) => handleInputChange('password', e.target.value)}
                        className={`input ${errors.password ? 'input-error' : ''}`}
                      />
                      <div
                        className="eye-icon"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <FaEyeSlash /> : <FaEye />}
                      </div>
                      {errors.password && (
                        <div className="error-message">
                          <FaExclamationTriangle />
                          {errors.password}
                        </div>
                      )}
                    </div>
                    <div className="input-group">
                      <div className="input-icon">
                        <FaLock />
                      </div>
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        placeholder="Confirmer le mot de passe"
                        value={formData.confirmPassword || ''}
                        onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                        className={`input ${errors.confirmPassword ? 'input-error' : ''}`}
                      />
                      <div
                        className="eye-icon"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      >
                        {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                      </div>
                      {errors.confirmPassword && (
                        <div className="error-message">
                          <FaExclamationTriangle />
                          {errors.confirmPassword}
                        </div>
                      )}
                    </div>
                    <div className="password-strength">
                      <h4>Critères du mot de passe :</h4>
                      <div className="criteria">
                        <div className={`criterion ${formData.password && formData.password.length >= 8 ? 'valid' : ''}`}>
                          <span>✓</span> Au moins 8 caractères
                        </div>
                        <div className={`criterion ${formData.password && /(?=.*[a-z])/.test(formData.password) ? 'valid' : ''}`}>
                          <span>✓</span> Une lettre minuscule
                        </div>
                        <div className={`criterion ${formData.password && /(?=.*[A-Z])/.test(formData.password) ? 'valid' : ''}`}>
                          <span>✓</span> Une lettre majuscule
                        </div>
                        <div className={`criterion ${formData.password && /(?=.*\d)/.test(formData.password) ? 'valid' : ''}`}>
                          <span>✓</span> Un chiffre
                        </div>
                      </div>
                    </div>
                    <div className="checkbox-group">
                      <input
                        type="checkbox"
                        id="cgu"
                        className="checkbox-input"
                        onChange={(e) => handleInputChange('acceptCGU', e.target.checked)}
                      />
                      <label htmlFor="cgu" className="checkbox-label">
                        J'accepte les <button style={{ color: '#007bff', background: 'none', border: 'none', textDecoration: 'underline', cursor: 'pointer', padding: 0 }} onClick={() => alert('Afficher les Conditions Générales d\'Utilisation')}>Conditions Générales d\'Utilisation</button> et 
                        la <button style={{ color: '#007bff', background: 'none', border: 'none', textDecoration: 'underline', cursor: 'pointer', padding: 0 }} onClick={() => alert('Afficher la Politique de Confidentialité')}>Politique de Confidentialité</button>
                      </label>
                    </div>
                    {errors.acceptCGU && (
                      <div className="error-message">
                        <FaExclamationTriangle />
                        {errors.acceptCGU}
                      </div>
                    )}
                    <ReCAPTCHA
                      sitekey={process.env.REACT_APP_RECAPTCHA_KEY}
                      onChange={handleRecaptchaChange}
                      className={errors.recaptcha ? 'recaptcha-error' : ''}
                    />
                    {errors.recaptcha && (
                      <div className="error-message">
                        <FaExclamationTriangle />
                        {errors.recaptcha}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="button-group">
                {registerStep > 1 && (
                  <button
                    type="button"
                    onClick={() => setRegisterStep(registerStep - 1)}
                    className="secondary-button"
                  >
                    ← Retour
                  </button>
                )}
                <button
                  onClick={handleSubmit}
                  disabled={isLoading}
                  className={`button ${isLoading ? 'button-loading' : ''}`}
                >
                  {isLoading ? '🔄 Traitement...' : registerStep === 4 ? '✅ Créer le compte' : 'Suivant →'}
                </button>
              </div>

              <div className="center-links">
                <a href="/login" className="link">Déjà un compte ? Se connecter</a>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Register;