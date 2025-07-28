import React, { useState } from 'react';
import Chatbot from './Chatbot';

const DeclarationISI = () => {
  const [formData, setFormData] = useState({ section1: '', section2: '' });
  const [total, setTotal] = useState(0);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    // Simulate automatic calculation
    setTotal(parseFloat(value) || 0);
  };

  return (
    <div className="page-container">
      <h1>Déclaration ISI</h1>
      <form className="declaration-form">
        <div className="form-section">
          <label>Section 1 :</label>
          <input type="number" name="section1" value={formData.section1} onChange={handleChange} />
        </div>
        <div className="form-section">
          <label>Section 2 :</label>
          <input type="number" name="section2" value={formData.section2} onChange={handleChange} />
        </div>
        <div>Total ISI dû : {total} Ar</div>
      </form>
      <Chatbot />
    </div>
  );
};

export default DeclarationISI;