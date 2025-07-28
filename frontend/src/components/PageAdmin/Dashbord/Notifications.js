import React, { useState } from 'react';
import Chatbot from './Chatbot';

const Notifications = () => {
  const [notifications, setNotifications] = useState([
    { id: 1, text: 'Échéance le 2025-08-01', read: false },
  ]);

  const markAsRead = (id) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
  };

  return (
    <div className="page-container">
      <h1>Notifications</h1>
      <ul className="notification-list">
        {notifications.map((n) => (
          <li key={n.id} className={n.read ? 'read' : ''}>
            {n.text}
            {!n.read && <button onClick={() => markAsRead(n.id)}>Marquer lu</button>}
          </li>
        ))}
      </ul>
      <Chatbot />
    </div>
  );
};

export default Notifications;