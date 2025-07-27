import React from 'react';
import { motion } from 'framer-motion';
import './styles.css';

const Footer = () => (
  <motion.div
    className="footer"
    initial={{ y: 20, opacity: 0 }}
    animate={{ y: 0, opacity: 1 }}
    transition={{ delay: 0.5, duration: 0.4 }}
  >
    <p>
      © {new Date().getFullYear()} DGI -{' '}
      <motion.a
        href="#"
        className="footer-link"
        whileHover={{ color: '#0066cc', textDecoration: 'underline' }}
        onClick={(e) => e.preventDefault()}
      >
        Mentions légales
      </motion.a>{' '}
      |{' '}
      <motion.a
        href="#"
        className="footer-link"
        whileHover={{ color: '#0066cc', textDecoration: 'underline' }}
        onClick={(e) => e.preventDefault()}
      >
        Contact
      </motion.a>
    </p>
  </motion.div>
);

export default Footer;