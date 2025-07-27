import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route} from 'react-router-dom';
import Login from './components/Login';
import Register from './components/Register';
import ForgotPassword from './components/ForgotPassword';
import EmailConfirmation from './components/ ConfirmationViaEmail';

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
          </Routes>
       
    </Router>
  );
};

export default App;