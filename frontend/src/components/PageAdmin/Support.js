import React, { useState } from 'react';
import './Support.css';
import { FaQuestionCircle, FaEnvelope, FaComments, FaPhone, FaTicketAlt, FaBook, FaSearch, FaFileAlt, FaPaperclip, FaCheckCircle, FaClock, FaSpinner } from 'react-icons/fa';

const Support = () => {
  const [activeSection, setActiveSection] = useState('faq');
  const [searchTerm, setSearchTerm] = useState('');
  const [ticketForm, setTicketForm] = useState({
    subject: '',
    description: '',
    priority: 'normal',
    file: null
  });
  const [tickets, setTickets] = useState([
    { id: 1, subject: 'Problème de connexion', status: 'resolved', date: '2025-01-15', priority: 'high' },
    { id: 2, subject: 'Bug rapport fiscal', status: 'in-progress', date: '2025-01-18', priority: 'normal' },
    { id: 3, subject: 'Question utilisateur', status: 'pending', date: '2025-01-20', priority: 'low' }
  ]);

  const faqData = [
    {
      question: 'Comment créer un nouvel utilisateur (agent/contribuable) ?',
      answer: 'Pour créer un nouvel utilisateur, accédez à la section "Gestion des utilisateurs" > "Ajouter utilisateur". Remplissez les informations requises et assignez les droits appropriés.'
    },
    {
      question: 'Que faire si un paiement est bloqué ?',
      answer: 'Vérifiez d\'abord le statut du paiement dans la section "Paiements". Contactez la banque partenaire si nécessaire. En cas d\'urgence, utilisez le chat support.'
    },
    {
      question: 'Comment générer un rapport fiscal ?',
      answer: 'Allez dans "Rapports" > "Générer rapport". Sélectionnez la période, le type de rapport et cliquez sur "Exporter". Le fichier sera téléchargé automatiquement.'
    },
    {
      question: 'Comment réinitialiser mon mot de passe admin ?',
      answer: 'Utilisez le lien "Mot de passe oublié" sur la page de connexion. Un email de réinitialisation sera envoyé à votre adresse email administrative.'
    }
  ];

  const documentationData = [
    { title: 'Guide d\'utilisation du tableau de bord', type: 'PDF', size: '2.5 MB' },
    { title: 'Tutoriel gestion des déclarations', type: 'Video', size: '15 min' },
    { title: 'Paramétrage sécurité', type: 'PDF', size: '1.8 MB' },
    { title: 'Export rapports avancés', type: 'Video', size: '8 min' }
  ];

  const handleTicketSubmit = (e) => {
    e.preventDefault();
    const newTicket = {
      id: tickets.length + 1,
      subject: ticketForm.subject,
      status: 'pending',
      date: new Date().toISOString().split('T')[0],
      priority: ticketForm.priority
    };
    setTickets([...tickets, newTicket]);
    setTicketForm({ subject: '', description: '', priority: 'normal', file: null });
    alert('Ticket créé avec succès !');
  };

  const filteredFAQ = faqData.filter(item =>
    item.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.answer.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusIcon = (status) => {
    switch(status) {
      case 'resolved': return <FaCheckCircle className="status-icon resolved" />;
      case 'in-progress': return <FaSpinner className="status-icon in-progress" />;
      case 'pending': return <FaClock className="status-icon pending" />;
      default: return <FaClock className="status-icon" />;
    }
  };

  const getStatusText = (status) => {
    switch(status) {
      case 'resolved': return 'Résolu';
      case 'in-progress': return 'En cours';
      case 'pending': return 'En attente';
      default: return 'Inconnu';
    }
  };

  const getPriorityClass = (priority) => {
    switch(priority) {
      case 'high': return 'priority-high';
      case 'normal': return 'priority-normal';
      case 'low': return 'priority-low';
      default: return 'priority-normal';
    }
  };

  return (
    <div className="support-container">
      <div className="support-header">
        <h1>📞 Centre d'Assistance & Support</h1>
        <p>Obtenez de l'aide pour l'administration fiscale</p>
      </div>

      <div className="support-navigation">
        <button
          className={`nav-btn ${activeSection === 'faq' ? 'active' : ''}`}
          onClick={() => setActiveSection('faq')}
        >
          <FaQuestionCircle /> FAQ
        </button>
        <button
          className={`nav-btn ${activeSection === 'contact' ? 'active' : ''}`}
          onClick={() => setActiveSection('contact')}
        >
          <FaEnvelope /> Contact Support
        </button>
        <button
          className={`nav-btn ${activeSection === 'chat' ? 'active' : ''}`}
          onClick={() => setActiveSection('chat')}
        >
          <FaComments /> Chat en Direct
        </button>
        <button
          className={`nav-btn ${activeSection === 'phone' ? 'active' : ''}`}
          onClick={() => setActiveSection('phone')}
        >
          <FaPhone /> Contact Téléphonique
        </button>
        <button
          className={`nav-btn ${activeSection === 'tickets' ? 'active' : ''}`}
          onClick={() => setActiveSection('tickets')}
        >
          <FaTicketAlt /> Mes Tickets
        </button>
        <button
          className={`nav-btn ${activeSection === 'documentation' ? 'active' : ''}`}
          onClick={() => setActiveSection('documentation')}
        >
          <FaBook /> Documentation
        </button>
      </div>

      <div className="support-content">
        {activeSection === 'faq' && (
          <div className="faq-section">
            <div className="section-header">
              <h2>📚 Questions Fréquentes</h2>
              <div className="search-box">
                <FaSearch className="search-icon" />
                <input
                  type="text"
                  placeholder="Rechercher dans la FAQ..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            
            <div className="faq-list">
              {filteredFAQ.map((item, index) => (
                <div key={index} className="faq-item">
                  <div className="faq-question">
                    <FaQuestionCircle className="question-icon" />
                    <h3>{item.question}</h3>
                  </div>
                  <div className="faq-answer">
                    <p>{item.answer}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSection === 'contact' && (
          <div className="contact-section">
            <div className="section-header">
              <h2>📩 Contact Support Technique</h2>
            </div>
            
            <form className="ticket-form" onSubmit={handleTicketSubmit}>
              <div className="form-group">
                <label>Sujet du problème</label>
                <input
                  type="text"
                  value={ticketForm.subject}
                  onChange={(e) => setTicketForm({...ticketForm, subject: e.target.value})}
                  placeholder="Décrivez brièvement votre problème"
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Priorité</label>
                <select
                  value={ticketForm.priority}
                  onChange={(e) => setTicketForm({...ticketForm, priority: e.target.value})}
                >
                  <option value="low">Faible</option>
                  <option value="normal">Normale</option>
                  <option value="high">Urgente</option>
                </select>
              </div>
              
              <div className="form-group">
                <label>Description détaillée</label>
                <textarea
                  value={ticketForm.description}
                  onChange={(e) => setTicketForm({...ticketForm, description: e.target.value})}
                  placeholder="Décrivez votre problème en détail..."
                  rows="5"
                  required
                ></textarea>
              </div>
              
              <div className="form-group">
                <label>Fichier joint (optionnel)</label>
                <div className="file-upload">
                  <FaPaperclip className="file-icon" />
                  <input
                    type="file"
                    onChange={(e) => setTicketForm({...ticketForm, file: e.target.files[0]})}
                    accept=".jpg,.jpeg,.png,.pdf,.doc,.docx"
                  />
                  <span>Capture d'écran ou document</span>
                </div>
              </div>
              
              <button type="submit" className="submit-btn">
                <FaEnvelope /> Envoyer la demande
              </button>
            </form>
          </div>
        )}

        {activeSection === 'chat' && (
          <div className="chat-section">
            <div className="section-header">
              <h2>💬 Assistance en Temps Réel</h2>
            </div>
            
            <div className="chat-container">
              <div className="chat-status">
                <div className="status-indicator online"></div>
                <span>Support en ligne</span>
              </div>
              
              <div className="chat-window">
                <div className="chat-message support">
                  <strong>Support Technique:</strong>
                  <p>Bonjour ! Comment puis-je vous aider aujourd'hui ?</p>
                  <span className="timestamp">10:30</span>
                </div>
              </div>
              
              <div className="chat-input">
                <input type="text" placeholder="Tapez votre message..." />
                <button className="send-btn">Envoyer</button>
              </div>
              
              <div className="chat-options">
                <button className="option-btn">Problème technique</button>
                <button className="option-btn">Question utilisateur</button>
                <button className="option-btn">Bug signalement</button>
              </div>
            </div>
          </div>
        )}

        {activeSection === 'phone' && (
          <div className="phone-section">
            <div className="section-header">
              <h2>📞 Support Téléphonique & Email</h2>
            </div>
            
            <div className="contact-methods">
              <div className="contact-card">
                <FaPhone className="contact-icon phone" />
                <h3>Support Téléphonique</h3>
                <p className="contact-info">+261 20 XX XX XX XX</p>
                <p className="hours">Lundi - Vendredi: 8h00 - 17h00</p>
                <button className="contact-btn">Appeler maintenant</button>
              </div>
              
              <div className="contact-card">
                <FaEnvelope className="contact-icon email" />
                <h3>Support par Email</h3>
                <p className="contact-info">support.fiscal@gov.mg</p>
                <p className="hours">Réponse sous 24h ouvrées</p>
                <button className="contact-btn">Envoyer un email</button>
              </div>
              
              <div className="contact-card">
                <FaComments className="contact-icon urgent" />
                <h3>Urgences</h3>
                <p className="contact-info">Hotline 24h/7j</p>
                <p className="hours">+261 34 XX XX XX XX</p>
                <button className="contact-btn urgent">Urgence</button>
              </div>
            </div>
          </div>
        )}

        {activeSection === 'tickets' && (
          <div className="tickets-section">
            <div className="section-header">
              <h2>🎫 Suivi des Demandes</h2>
            </div>
            
            <div className="tickets-list">
              {tickets.map(ticket => (
                <div key={ticket.id} className="ticket-item">
                  <div className="ticket-header">
                    <span className="ticket-id">#{ticket.id}</span>
                    <span className={`priority-badge ${getPriorityClass(ticket.priority)}`}>
                      {ticket.priority}
                    </span>
                  </div>
                  
                  <div className="ticket-content">
                    <h4>{ticket.subject}</h4>
                    <div className="ticket-meta">
                      <span className="ticket-date">Créé le {ticket.date}</span>
                      <div className="ticket-status">
                        {getStatusIcon(ticket.status)}
                        <span>{getStatusText(ticket.status)}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="ticket-actions">
                    <button className="action-btn">Voir détails</button>
                    {ticket.status !== 'resolved' && (
                      <button className="action-btn cancel">Annuler</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSection === 'documentation' && (
          <div className="documentation-section">
            <div className="section-header">
              <h2>📄 Documentation & Tutoriels</h2>
            </div>
            
            <div className="documentation-grid">
              {documentationData.map((doc, index) => (
                <div key={index} className="doc-card">
                  <div className="doc-icon">
                    <FaFileAlt />
                  </div>
                  <div className="doc-info">
                    <h4>{doc.title}</h4>
                    <div className="doc-meta">
                      <span className="doc-type">{doc.type}</span>
                      <span className="doc-size">{doc.size}</span>
                    </div>
                  </div>
                  <div className="doc-actions">
                    <button className="doc-btn view">Voir</button>
                    <button className="doc-btn download">Télécharger</button>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="tutorial-categories">
              <h3>Catégories de tutoriels</h3>
              <div className="categories-grid">
                <div className="category-card">
                  <h4>Gestion des déclarations</h4>
                  <p>5 guides disponibles</p>
                </div>
                <div className="category-card">
                  <h4>Suivi des paiements</h4>
                  <p>3 guides disponibles</p>
                </div>
                <div className="category-card">
                  <h4>Rapports & Exports</h4>
                  <p>4 guides disponibles</p>
                </div>
                <div className="category-card">
                  <h4>Sécurité & Paramètres</h4>
                  <p>2 guides disponibles</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Support;