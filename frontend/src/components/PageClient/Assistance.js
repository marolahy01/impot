import React, { useState } from 'react';
import { FiSearch, FiMessageCircle, FiBookOpen, FiHelpCircle, FiSend, FiPaperclip, FiEye, FiClock, FiCheck, FiX, FiFilter, FiDownload, FiPlay, FiFileText } from 'react-icons/fi';
import './Assistance.css';


const Assistance = () => {
  const [activeTab, setActiveTab] = useState('faq');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [chatActive, setChatActive] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [tickets, setTickets] = useState([]);
  const [contactForm, setContactForm] = useState({
    subject: '',
    message: '',
    attachment: null
  });
  const [playingVideo, setPlayingVideo] = useState(null);
  const [videoError, setVideoError] = useState(null);

  const faqData = [
    {
      id: 1,
      category: 'declaration',
      question: 'Comment faire une déclaration ?',
      answer: 'Cliquez sur "Nouvelle déclaration" puis remplissez le formulaire étape par étape. Assurez-vous d\'avoir tous les documents nécessaires.'
    },
    {
      id: 2,
      category: 'paiement',
      question: 'Comment payer par mobile money ?',
      answer: 'Allez dans Paiements → Choisissez mobile money → Sélectionnez votre opérateur → Confirmez via OTP.'
    },
    {
      id: 3,
      category: 'compte',
      question: 'Comment modifier mes informations personnelles ?',
      answer: 'Rendez-vous dans Paramètres → Mon Profil → Modifier les informations → Enregistrer les modifications.'
    },
    {
      id: 4,
      category: 'declaration',
      question: 'Quels documents sont nécessaires pour déclarer ?',
      answer: 'Vous devez fournir : relevé de revenus, justificatifs de charges, pièce d\'identité et attestation de résidence.'
    },
    {
      id: 5,
      category: 'paiement',
      question: 'Puis-je payer en plusieurs fois ?',
      answer: 'Oui, vous pouvez opter pour un paiement échelonné. Contactez notre service pour établir un plan de paiement.'
    }
  ];

  const tutorialsData = [
    {
      id: 1,
      type: 'video',
      title: 'Première déclaration - Guide complet',
      duration: '5:32',
      description: 'Apprenez à faire votre première déclaration fiscale étape par étape.',
      url: '/Tuto.mp4' // Assumes Tuto.mp4 is in the public directory
    },
    {
      id: 2,
      type: 'pdf',
      title: 'Guide utilisateur complet',
      size: '2.3 MB',
      description: 'Documentation complète pour utiliser la plateforme de déclaration.',
      url: '/files/guide-utilisateur-complet.pdf'
    },
    {
      id: 3,
      type: 'interactive',
      title: 'Tutoriel interactif - Paiement',
      steps: 8,
      description: 'Découvrez les différents modes de paiement disponibles.'
    },
    {
      id: 4,
      type: 'pdf',
      title: 'Réglementation fiscale 2024',
      size: '1.8 MB',
      description: 'Textes officiels et réglementation en vigueur.',
      url: '/files/reglementation-fiscale-2024.pdf'
    }
  ];

  const [ticketsList] = useState([
    {
      id: 'TK001',
      subject: 'Problème de connexion',
      status: 'En cours',
      date: '2024-08-15',
      lastUpdate: '2024-08-16',
      messages: [
        { sender: 'user', content: 'Je n\'arrive pas à me connecter à mon compte', time: '10:30' },
        { sender: 'agent', content: 'Avez-vous essayé de réinitialiser votre mot de passe ?', time: '14:20' }
      ]
    },
    {
      id: 'TK002',
      subject: 'Erreur lors du paiement',
      status: 'Résolu',
      date: '2024-08-10',
      lastUpdate: '2024-08-12',
      messages: [
        { sender: 'user', content: 'Le paiement mobile money ne fonctionne pas', time: '09:15' },
        { sender: 'agent', content: 'Problème résolu, veuillez réessayer', time: '16:45' }
      ]
    }
  ]);

  const filteredFAQ = faqData.filter(item => {
    const matchesSearch = item.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.answer.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleSendMessage = () => {
    if (newMessage.trim()) {
      setChatMessages([...chatMessages, { sender: 'user', content: newMessage, time: new Date().toLocaleTimeString() }]);
      setNewMessage('');
      setTimeout(() => {
        setChatMessages(prev => [...prev, { sender: 'bot', content: 'Merci pour votre message. Un agent va vous répondre sous peu.', time: new Date().toLocaleTimeString() }]);
      }, 1000);
    }
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    const newTicket = {
      id: 'TK' + String(Date.now()).slice(-3),
      subject: contactForm.subject,
      status: 'Nouveau',
      date: new Date().toISOString().split('T')[0],
      lastUpdate: new Date().toISOString().split('T')[0],
      messages: [{ sender: 'user', content: contactForm.message, time: new Date().toLocaleTimeString() }]
    };
    setTickets([newTicket, ...tickets]);
    setContactForm({ subject: '', message: '', attachment: null });
    alert('Votre demande a été envoyée avec succès !');
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Nouveau':
        return <FiClock className="status-icon new" />;
      case 'En cours':
        return <FiEye className="status-icon progress" />;
      case 'Résolu':
        return <FiCheck className="status-icon resolved" />;
      case 'Fermé':
        return <FiX className="status-icon closed" />;
      default:
        return <FiClock className="status-icon" />;
    }
  };

  const getTutorialIcon = (type) => {
    switch (type) {
      case 'video':
        return <FiPlay />;
      case 'pdf':
        return <FiFileText />;
      case 'interactive':
        return <FiBookOpen />;
      default:
        return <FiFileText />;
    }
  };

  const handlePlayVideo = (tutorial) => {
    setVideoError(null); // Reset error state
    setPlayingVideo(tutorial.id === playingVideo ? null : tutorial.id);
  };

  const handleVideoError = (e, title) => {
    console.error(`Video error for "${title}":`, e.target.error);
    const errorMsg = `Impossible de charger la vidéo "${title}". Vérifiez que le fichier existe à l'emplacement "/Tuto.mp4" dans le dossier public et qu'il est au format MP4 ou WebM compatible avec votre navigateur. Code d'erreur: ${e.target.error?.code || 'inconnu'}`;
    setVideoError(errorMsg);
  };

  return (
    <div className="assistance-container">
      <div className="assistance-header">
        <h1>Centre d'Aide</h1>
        <p>Trouvez rapidement les réponses à vos questions</p>
      </div>

      <div className="assistance-tabs">
        <button 
          className={`tab-button ${activeTab === 'faq' ? 'active' : ''}`}
          onClick={() => setActiveTab('faq')}
        >
          <FiHelpCircle /> FAQ
        </button>
        <button 
          className={`tab-button ${activeTab === 'tutorials' ? 'active' : ''}`}
          onClick={() => setActiveTab('tutorials')}
        >
          <FiBookOpen /> Tutoriels
        </button>
        <button 
          className={`tab-button ${activeTab === 'contact' ? 'active' : ''}`}
          onClick={() => setActiveTab('contact')}
        >
          <FiMessageCircle /> Contact
        </button>
        <button 
          className={`tab-button ${activeTab === 'tickets' ? 'active' : ''}`}
          onClick={() => setActiveTab('tickets')}
        >
          <FiEye /> Mes Demandes
        </button>
      </div>

      <div className="assistance-content">
        {activeTab === 'faq' && (
          <div className="faq-section">
            <div className="faq-controls">
              <div className="search-box">
                <FiSearch />
                <input
                  type="text"
                  placeholder="Rechercher dans la FAQ..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="category-filter">
                <FiFilter />
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                >
                  <option value="all">Toutes catégories</option>
                  <option value="declaration">Déclaration</option>
                  <option value="paiement">Paiement</option>
                  <option value="compte">Compte</option>
                </select>
              </div>
            </div>

            <div className="faq-list">
              {filteredFAQ.map(item => (
                <div key={item.id} className="faq-item">
                  <div className="faq-question">
                    <FiHelpCircle />
                    {item.question}
                  </div>
                  <div className="faq-answer">
                    {item.answer}
                  </div>
                  <div className="faq-category">
                    Catégorie: {item.category}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'tutorials' && (
          <div className="tutorials-section">
            <div className="tutorials-grid">
              {tutorialsData.map(tutorial => (
                <div key={tutorial.id} className="tutorial-card">
                  <div className="tutorial-icon">
                    {getTutorialIcon(tutorial.type)}
                  </div>
                  <div className="tutorial-content">
                    <h3>{tutorial.title}</h3>
                    <p>{tutorial.description}</p>
                    <div className="tutorial-meta">
                      {tutorial.duration && <span>⏱️ {tutorial.duration}</span>}
                      {tutorial.size && <span>📁 {tutorial.size}</span>}
                      {tutorial.steps && <span>📝 {tutorial.steps} étapes</span>}
                    </div>
                    {tutorial.type === 'video' && playingVideo === tutorial.id && (
                      <>
                        <video
                          controls
                          style={{ width: '100%', marginTop: '15px', borderRadius: '8px' }}
                          onError={(e) => handleVideoError(e, tutorial.title)}
                        >
                          <source src={tutorial.url} type="video/mp4" />
                          <source src={tutorial.url.replace('.mp4', '.webm')} type="video/webm" />
                          Votre navigateur ne supporte pas la lecture de vidéos.
                        </video>
                        {videoError && playingVideo === tutorial.id && (
                          <div style={{ color: '#e74c3c', marginTop: '10px', fontSize: '0.9rem' }}>
                            {videoError}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                  <div className="tutorial-actions">
                    {tutorial.type === 'video' && (
                      <button
                        className="btn-primary"
                        onClick={() => handlePlayVideo(tutorial)}
                      >
                        <FiPlay /> {playingVideo === tutorial.id ? 'Fermer' : 'Regarder'}
                      </button>
                    )}
                    {tutorial.type === 'pdf' && (
                      <a href={tutorial.url} download className="btn-primary">
                        <FiDownload /> Télécharger
                      </a>
                    )}
                    {tutorial.type === 'interactive' && (
                      <button className="btn-primary">
                        <FiBookOpen /> Commencer
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'contact' && (
          <div className="contact-section">
            <div className="contact-methods">
              <div className="contact-method">
                <div className="method-header">
                  <FiMessageCircle />
                  <h3>Chat en direct</h3>
                </div>
                <p>Discutez avec un agent en temps réel</p>
                <button 
                  className="btn-primary"
                  onClick={() => setChatActive(!chatActive)}
                >
                  {chatActive ? 'Fermer Chat' : 'Démarrer Chat'}
                </button>
              </div>

              <div className="contact-method">
                <div className="method-header">
                  <FiSend />
                  <h3>Formulaire de contact</h3>
                </div>
                <p>Envoyez-nous votre demande détaillée</p>
                <form onSubmit={handleContactSubmit} className="contact-form">
                  <input
                    type="text"
                    placeholder="Sujet de votre demande"
                    value={contactForm.subject}
                    onChange={(e) => setContactForm({...contactForm, subject: e.target.value})}
                    required
                  />
                  <textarea
                    placeholder="Décrivez votre problème en détail..."
                    value={contactForm.message}
                    onChange={(e) => setContactForm({...contactForm, message: e.target.value})}
                    required
                  />
                  <div className="file-upload">
                    <input
                      type="file"
                      id="attachment"
                      onChange={(e) => setContactForm({...contactForm, attachment: e.target.files[0]})}
                    />
                    <label htmlFor="attachment">
                      <FiPaperclip /> Joindre un fichier
                    </label>
                  </div>
                  <button type="submit" className="btn-primary">
                    <FiSend /> Envoyer
                  </button>
                </form>
              </div>
            </div>

            {chatActive && (
              <div className="chat-widget">
                <div className="chat-header">
                  <h4>Chat Support</h4>
                  <button onClick={() => setChatActive(false)}><FiX /></button>
                </div>
                <div className="chat-messages">
                  {chatMessages.map((msg, index) => (
                    <div key={index} className={`message ${msg.sender}`}>
                      <div className="message-content">{msg.content}</div>
                      <div className="message-time">{msg.time}</div>
                    </div>
                  ))}
                </div>
                <div className="chat-input">
                  <input
                    type="text"
                    placeholder="Tapez votre message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  />
                  <button onClick={handleSendMessage}><FiSend /></button>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'tickets' && (
          <div className="tickets-section">
            <div className="tickets-header">
              <h3>Mes Demandes de Support</h3>
              <div className="tickets-stats">
                <span>Total: {[...ticketsList, ...tickets].length}</span>
              </div>
            </div>

            <div className="tickets-list">
              {[...tickets, ...ticketsList].map(ticket => (
                <div key={ticket.id} className="ticket-item">
                  <div className="ticket-header">
                    <div className="ticket-id">#{ticket.id}</div>
                    <div className="ticket-status">
                      {getStatusIcon(ticket.status)}
                      {ticket.status}
                    </div>
                  </div>
                  <div className="ticket-subject">{ticket.subject}</div>
                  <div className="ticket-meta">
                    <span>Créé le: {ticket.date}</span>
                    <span>Dernière mise à jour: {ticket.lastUpdate}</span>
                  </div>
                  <div className="ticket-messages">
                    {ticket.messages.map((msg, index) => (
                      <div key={index} className={`ticket-message ${msg.sender}`}>
                        <div className="message-content">{msg.content}</div>
                        <div className="message-time">{msg.time}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="quick-links">
        <h4>Liens rapides</h4>
        <div className="links-grid">
          <a href="/documentation" className="quick-link">
            <FiFileText />
            Documentation fiscale
          </a>
          <a href="/settings" className="quick-link">
            <FiEye />
            Paramètres du compte
          </a>
          <a href="/history" className="quick-link">
            <FiClock />
            Historique des déclarations
          </a>
        </div>
      </div>
    </div>
  );
};

export default Assistance;