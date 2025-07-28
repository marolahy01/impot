import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './components/Login';
import Register from './components/Register';
import ForgotPassword from './components/ForgotPassword';
import EmailConfirmation from './components/ConfirmationViaEmail'; // Fixed import (no space)
import LoginAdmin from './components/PageAdmin/LoginAdmin';
import ForgotPasswordAdmin from './components/PageAdmin/ForgotPasswordAdmin';

const App = () => {
  const [language, setLanguage] = useState('fr');

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login setLanguage={setLanguage} language={language} />} />
        <Route path="/register" element={<Register setLanguage={setLanguage} language={language} />} />
        <Route path="/forgot-password" element={<ForgotPassword setLanguage={setLanguage} language={language} />} />
        <Route path="/email-confirmation" element={<EmailConfirmation setLanguage={setLanguage} language={language} />} />
        <Route path="/" element={<Login setLanguage={setLanguage} language={language} />} />
        <Route path="/loginAdmin" element={<LoginAdmin setLanguage={setLanguage} language={language} />} />
        <Route path="/forgot-password-admin" element={<ForgotPasswordAdmin setLanguage={setLanguage} language={language} />} />
      </Routes>
    </Router>
  );
};

export default App;