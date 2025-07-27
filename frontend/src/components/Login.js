import React, { useState } from 'react';
import { FaSignInAlt, FaLock,FaUserPlus } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Veuillez remplir tous les champs.');
    } else {
      setError('');
      navigate('/dashboard'); // Redirection après login
    }
  };

  const handleForgotPassword = () => {
    navigate('/forgot-password');
  };

  const handleRegister = () => {
    navigate('/register'); // Redirection vers la page d'inscription
  };

  return (
    <div className="app-container">
      <div className="form-container">
        <div className="container">
          <div className="logo"></div>
          <h2>Connexion</h2>
          <form onSubmit={handleLogin}>
            <div className="input-group">
              <input
                type="email"
                placeholder="Adresse email ou NIF"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="input-group">
              <input
                type="password"
                placeholder="Mot de passe"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <FaLock className="password-icon" />
            </div>
            {error && <div className="error">{error}</div>}
            <button type="submit">
              <FaSignInAlt className="input-icon" /> Se connecter
            </button>
          </form>
          <div className="links-group">
            <button className="forgot-link" onClick={handleForgotPassword}>
              <FaLock className="input-icon" /> Mot de passe oublié
            </button>
            <button className="register-link" onClick={handleRegister}>
              <FaUserPlus className="input-icon" /> S'inscrire
            </button>
          </div>
          <div className="footer-text">© 2025 DGI - Tous droits réservés</div>
        </div>
      </div>
    </div>
  );
};

export default Login;