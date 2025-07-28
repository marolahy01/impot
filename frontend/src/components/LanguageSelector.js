import React, { useEffect } from 'react';
import './styles.css';

const LanguageSelector = ({ language, setLanguage }) => {
  const handleLanguageChange = (e) => {
    const selectedLanguage = e.target.value;
    setLanguage(selectedLanguage);
    localStorage.setItem('language', selectedLanguage);
  };

  useEffect(() => {
    const savedLanguage = localStorage.getItem('language');
    if (savedLanguage) {
      setLanguage(savedLanguage);
    }
  }, [setLanguage]);

  return (
    <select
      className="language-select"
      value={language}
      onChange={handleLanguageChange}
      aria-label="Select language"
    >
      <option value="fr">Français</option>
      <option value="mg">Malagasy</option>
    </select>
  );
};

export default LanguageSelector;