import React from 'react';
import Chatbot from './Chatbot';

const Support = () => {
  return (
    <div className="page-container">
      <h1>Support / Aide</h1>
      <div className="support-content">
        <h3>FAQ</h3>
        <p>Comment déclarer l'ISI ? Consultez le guide.</p>
        <h3>Contact</h3>
        <p>Email : support@dgi.mg</p>
        <h3>Guides</h3>
        <p>Téléchargez le manuel PDF.</p>
      </div>
      <Chatbot />
    </div>
  );
};

export default Support;