import React, { useState } from 'react';
import Chatbot from './Chatbot';

const DeclarationHistory = () => {
  const [filter, setFilter] = useState('');
  const declarations = [{ id: 1, date: '2025-07-01', status: 'Soumis' }];

  return (
    <div className="page-container">
      <h1>Consultation Déclarations</h1>
      <input
        type="text"
        placeholder="Filtrer..."
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
      />
      <table className="history-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Date</th>
            <th>Statut</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {declarations
            .filter((d) => d.id.toString().includes(filter) || d.date.includes(filter))
            .map((d) => (
              <tr key={d.id}>
                <td>{d.id}</td>
                <td>{d.date}</td>
                <td>{d.status}</td>
                <td><button>PDF</button></td>
              </tr>
            ))}
        </tbody>
      </table>
      <Chatbot />
    </div>
  );
};

export default DeclarationHistory;