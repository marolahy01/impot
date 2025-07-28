import React, { useState } from 'react';
import Chatbot from './Chatbot';

const Profile = () => {
  const [details, setDetails] = useState({ email: 'user@example.com', password: '' });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setDetails({ ...details, [name]: value });
  };

  return (
    <div className="page-container">
      <h1>Profil Utilisateur</h1>
      <form className="profile-form">
        <label>Email :</label>
        <input type="email" name="email" value={details.email} onChange={handleChange} />
        <label>Nouveau mot de passe :</label>
        <input type="password" name="password" value={details.password} onChange={handleChange} />
        <button>Enregistrer</button>
      </form>
      <Chatbot />
    </div>
  );
};

export default Profile;