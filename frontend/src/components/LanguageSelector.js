import React from 'react';
import { motion } from 'framer-motion'; // Import motion from framer-motion
import './styles.css';

const LanguageSelector = ({ language, setLanguage }) => (
  <motion.select
    className="language-select"
    value={language}
    onChange={(e) => setLanguage(e.target.value)}
    initial={{ y: -10, opacity: 0 }}
    animate={{ y: 0, opacity: 1 }}
    transition={{ delay: 0.4, duration: 0.3 }}
    aria-label="Sélectionner la langue"
  >
    <option value="fr">Français</option>
    <option value="mg">Malgache</option>
  </motion.select>
);

export default LanguageSelector;