import React, { useState, useEffect, useCallback } from 'react';
import { Send, Users, Trash2, Bell, User, AlertCircle, CheckCircle, Info, XCircle, Search, RefreshCw } from 'lucide-react';

const NotificationAdmin = () => {
  const [users, setUsers] = useState([]);
  const [activeTab, setActiveTab] = useState('send');
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalNotifications: 0,
    recentlySent: 0
  });

  const [sendForm, setSendForm] = useState({
    userId: '',
    titre: '',
    message: '',
    type: 'info'
  });

  const [broadcastForm, setBroadcastForm] = useState({
    titre: '',
    message: '',
    type: 'info'
  });

  const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';
  
  const getAuthHeader = useCallback(() => {
    const token = localStorage.getItem('adminToken') || 
                  localStorage.getItem('authToken') || 
                  localStorage.getItem('token');
    
    console.log('🔑 Token search results:', {
      adminToken: !!localStorage.getItem('adminToken'),
      authToken: !!localStorage.getItem('authToken'),
      token: !!localStorage.getItem('token'),
      finalToken: token ? 'Found' : 'Not found'
    });
    
    if (!token) {
      console.error('❌ No auth token found in any storage');
      setError('Session expirée. Veuillez vous reconnecter.');
      return null;
    }
    
    console.log('✅ Using token:', token.substring(0, 20) + '...');
    
    return { 
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
  }, []);

  const fetchUsers = useCallback(async () => {
    // CORRECTION CRITIQUE: Vérifier que l'URL contient bien /api
    const baseUrl = API_BASE_URL.endsWith('/api') ? API_BASE_URL : `${API_BASE_URL}/api`;
    const endpoint = `${baseUrl}/admin/notifications/users`;
    
    console.log('👥 Fetching users from:', endpoint);
    console.log('🔧 API_BASE_URL original:', API_BASE_URL);
    console.log('🔧 Base URL corrigée:', baseUrl);
    console.log('🔧 Endpoint final:', endpoint);
    
    setLoading(true);
    setError(null);
    
    try {
      const headers = getAuthHeader();
      
      if (!headers) {
        console.error('❌ Cannot fetch users: no authorization headers');
        setError('Authentification requise. Veuillez vous reconnecter.');
        setLoading(false);
        return;
      }

      console.log('📤 Sending request to:', endpoint);
      console.log('📤 Headers:', { ...headers, Authorization: 'Bearer ***' });

      const response = await fetch(endpoint, {
        method: 'GET',
        headers: headers
      });
      
      console.log('📥 Response status:', response.status);
      console.log('📥 Response headers:', Object.fromEntries(response.headers.entries()));
      
      const responseText = await response.text();
      console.log('📥 Response text:', responseText.substring(0, 200));
      
      if (response.ok) {
        let responseData;
        try {
          responseData = JSON.parse(responseText);
        } catch (e) {
          console.error('❌ Failed to parse JSON:', e);
          throw new Error('Réponse invalide du serveur');
        }
        
        console.log('✅ Users data received:', responseData);
        
        const userList = responseData.data || responseData || [];
        const finalUserList = Array.isArray(userList) ? userList : [];
        
        console.log('👥 User count:', finalUserList.length);
        
        if (finalUserList.length > 0) {
          console.log('👤 First user:', finalUserList[0]);
        }
        
        setUsers(finalUserList);
        setStats(prev => ({ 
          ...prev, 
          totalUsers: finalUserList.length 
        }));
        setError(null);
        
      } else if (response.status === 401) {
        console.error('❌ Unauthorized - Token invalid');
        setError('Session expirée. Veuillez vous reconnecter.');
        localStorage.clear();
        setTimeout(() => {
          window.location.href = '/login';
        }, 2000);
        
      } else if (response.status === 403) {
        console.error('❌ Forbidden - Not admin');
        setError('Accès refusé. Droits administrateur requis.');
        
      } else if (response.status === 404) {
        console.error('❌ Endpoint not found - Check API URL');
        setError(`Endpoint introuvable: ${endpoint}. Vérifiez la configuration du serveur.`);
        
      } else {
        let errorMessage = 'Erreur inconnue';
        try {
          const errorData = JSON.parse(responseText);
          errorMessage = errorData.message || errorMessage;
        } catch (e) {
          errorMessage = responseText || errorMessage;
        }
        console.error('❌ Failed to fetch users:', response.status, errorMessage);
        setError(`Erreur ${response.status}: ${errorMessage}`);
      }
      
    } catch (error) {
      console.error('❌ Network error fetching users:', error);
      setError(`Erreur de connexion: ${error.message}`);
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL, getAuthHeader]);

  const sendCustomNotification = async (e) => {
    e.preventDefault();
    
    if (!sendForm.userId) {
      alert('Veuillez sélectionner un utilisateur');
      return;
    }
    
    if (!sendForm.titre.trim()) {
      alert('Veuillez saisir un titre');
      return;
    }
    
    if (!sendForm.message.trim()) {
      alert('Veuillez saisir un message');
      return;
    }
    
    setLoading(true);
    setError(null);
    console.log('📧 Sending custom notification:', sendForm);
    
    try {
      const headers = getAuthHeader();
      
      if (!headers) {
        alert('Erreur d\'authentification. Veuillez vous reconnecter.');
        setLoading(false);
        return;
      }

      const payload = {
        userId: parseInt(sendForm.userId),
        titre: sendForm.titre.trim(),
        message: sendForm.message.trim(),
        type: sendForm.type || 'info'
      };
      
      console.log('📤 Sending payload:', payload);

      // CORRECTION: Utiliser la même logique pour l'URL
      const baseUrl = API_BASE_URL.endsWith('/api') ? API_BASE_URL : `${API_BASE_URL}/api`;
      const endpoint = `${baseUrl}/admin/notifications/send`;

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(payload)
      });
      
      console.log('📥 Response status:', response.status);
      const responseText = await response.text();
      
      if (response.ok) {
        let responseData;
        try {
          responseData = JSON.parse(responseText);
        } catch {
          responseData = { success: true };
        }
        console.log('✅ Notification sent successfully');
        
        alert('✅ Notification envoyée avec succès !');
        
        setSendForm({
          userId: '',
          titre: '',
          message: '',
          type: 'info'
        });
        
        setStats(prev => ({ 
          ...prev, 
          recentlySent: prev.recentlySent + 1 
        }));
        
      } else {
        let errorMessage = 'Erreur inconnue';
        try {
          const errorData = JSON.parse(responseText);
          errorMessage = errorData.message || errorMessage;
        } catch (e) {
          errorMessage = responseText || errorMessage;
        }
        
        console.error('❌ Error response:', errorMessage);
        alert(`❌ Erreur: ${errorMessage}`);
      }
      
    } catch (error) {
      console.error('❌ Error sending notification:', error);
      alert('❌ Erreur lors de l\'envoi: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const sendBroadcast = async (e) => {
    e.preventDefault();
    
    if (!broadcastForm.titre.trim()) {
      alert('Veuillez saisir un titre');
      return;
    }
    
    if (!broadcastForm.message.trim()) {
      alert('Veuillez saisir un message');
      return;
    }
    
    if (users.length === 0) {
      alert('⚠️ Aucun utilisateur trouvé. Impossible d\'envoyer un broadcast.');
      return;
    }
    
    const confirmed = window.confirm(
      `📢 Envoyer cette notification à ${users.length} utilisateur(s) ?\n\n` +
      `Titre: ${broadcastForm.titre}\n` +
      `Type: ${broadcastForm.type}`
    );
    
    if (!confirmed) {
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      const headers = getAuthHeader();
      
      if (!headers) {
        alert('Erreur d\'authentification. Veuillez vous reconnecter.');
        setLoading(false);
        return;
      }

      const payload = {
        titre: broadcastForm.titre.trim(),
        message: broadcastForm.message.trim(),
        type: broadcastForm.type || 'info'
      };

      // CORRECTION: Utiliser la même logique pour l'URL
      const baseUrl = API_BASE_URL.endsWith('/api') ? API_BASE_URL : `${API_BASE_URL}/api`;
      const endpoint = `${baseUrl}/admin/notifications/broadcast`;

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(payload)
      });
      
      const responseText = await response.text();
      
      if (response.ok) {
        let sentCount = users.length;
        try {
          const responseData = JSON.parse(responseText);
          sentCount = responseData.data || users.length;
        } catch {
          // Utiliser le count des users
        }
        
        alert(`✅ Notification broadcast envoyée avec succès à ${sentCount} utilisateur(s) !`);
        
        setBroadcastForm({
          titre: '',
          message: '',
          type: 'info'
        });
        
        setStats(prev => ({ 
          ...prev, 
          recentlySent: prev.recentlySent + sentCount
        }));
        
      } else {
        let errorMessage = 'Erreur inconnue';
        try {
          const errorData = JSON.parse(responseText);
          errorMessage = errorData.message || errorMessage;
        } catch (e) {
          errorMessage = responseText || errorMessage;
        }
        
        alert(`❌ Erreur: ${errorMessage}`);
      }
      
    } catch (error) {
      console.error('❌ Error broadcasting:', error);
      alert('❌ Erreur lors du broadcast: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const cleanOldNotifications = async () => {
    const days = prompt('Supprimer les notifications lues de plus de combien de jours ?', '30');
    
    if (!days || isNaN(days) || parseInt(days) <= 0) {
      alert('Veuillez saisir un nombre de jours valide');
      return;
    }
    
    const confirmed = window.confirm(
      `🗑️ Supprimer les notifications lues de plus de ${days} jours ?\n\n` +
      `Cette action est irréversible.`
    );
    
    if (!confirmed) {
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      const headers = getAuthHeader();
      
      if (!headers) {
        alert('Erreur d\'authentification. Veuillez vous reconnecter.');
        setLoading(false);
        return;
      }

      // CORRECTION: Utiliser la même logique pour l'URL
      const baseUrl = API_BASE_URL.endsWith('/api') ? API_BASE_URL : `${API_BASE_URL}/api`;
      const endpoint = `${baseUrl}/admin/notifications/clean?daysOld=${days}`;

      const response = await fetch(endpoint, {
        method: 'DELETE',
        headers: headers
      });
      
      if (response.ok) {
        const responseData = await response.json();
        const deletedCount = responseData.data || 0;
        alert(`✅ ${deletedCount} notification(s) supprimée(s) avec succès !`);
      } else {
        const error = await response.json();
        alert(`❌ Erreur: ${error.message}`);
      }
      
    } catch (error) {
      console.error('❌ Error cleaning notifications:', error);
      alert('❌ Erreur lors du nettoyage: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    console.log('🚀 NotificationAdmin mounted');
    
    const headers = getAuthHeader();
    if (headers) {
      console.log('✅ Authentication OK, fetching users...');
      fetchUsers();
    } else {
      console.error('❌ No authentication token found');
      setError('Vous devez être connecté comme administrateur pour accéder à cette page');
    }
  }, [fetchUsers, getAuthHeader]);

  const filteredUsers = users.filter(user => {
    const search = searchTerm.toLowerCase();
    return (
      (user.nom && user.nom.toLowerCase().includes(search)) ||
      (user.prenoms && user.prenoms.toLowerCase().includes(search)) ||
      (user.email && user.email.toLowerCase().includes(search)) ||
      (user.nif && user.nif.toLowerCase().includes(search))
    );
  });

  const getTypeIcon = (type) => {
    switch (type) {
      case 'success': return <CheckCircle size={20} />;
      case 'warning': return <AlertCircle size={20} />;
      case 'error': return <XCircle size={20} />;
      case 'info': return <Info size={20} />;
      default: return <Bell size={20} />;
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'success': return '#10b981';
      case 'warning': return '#f59e0b';
      case 'error': return '#ef4444';
      case 'info': return '#3b82f6';
      default: return '#64748b';
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.headerContent}>
          <div style={styles.headerLeft}>
            <div style={styles.iconWrapper}>
              <Bell size={32} style={{color: 'white'}} />
            </div>
            <div>
              <h1 style={styles.title}>Gestion des Notifications</h1>
              <p style={styles.subtitle}>Administration et envoi de notifications</p>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div style={styles.errorBanner}>
          <AlertCircle size={20} />
          <span>{error}</span>
          <button onClick={() => setError(null)} style={styles.errorClose}>×</button>
        </div>
      )}

      <div style={styles.statsGrid}>
        <div style={{...styles.statCard, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)'}}>
          <div style={styles.statIcon}>
            <Users size={24} />
          </div>
          <div style={styles.statContent}>
            <div style={styles.statValue}>{stats.totalUsers}</div>
            <div style={styles.statLabel}>Utilisateurs</div>
          </div>
        </div>
        
        <div style={{...styles.statCard, background: 'linear-gradient(135deg, #10b981, #059669)'}}>
          <div style={styles.statIcon}>
            <Send size={24} />
          </div>
          <div style={styles.statContent}>
            <div style={styles.statValue}>{stats.recentlySent}</div>
            <div style={styles.statLabel}>Envoyées</div>
          </div>
        </div>
        
        <div style={{...styles.statCard, background: 'linear-gradient(135deg, #3b82f6, #2563eb)'}}>
          <div style={styles.statIcon}>
            <Bell size={24} />
          </div>
          <div style={styles.statContent}>
            <div style={styles.statValue}>{stats.totalNotifications}</div>
            <div style={styles.statLabel}>Total</div>
          </div>
        </div>
      </div>

      <div style={styles.tabsContainer}>
        <button
          style={{
            ...styles.tab,
            ...(activeTab === 'send' ? styles.tabActive : {})
          }}
          onClick={() => setActiveTab('send')}
        >
          <User size={18} />
          <span>Envoi Individuel</span>
        </button>
        <button
          style={{
            ...styles.tab,
            ...(activeTab === 'broadcast' ? styles.tabActive : {})
          }}
          onClick={() => setActiveTab('broadcast')}
        >
          <Users size={18} />
          <span>Broadcast</span>
        </button>
        <button
          style={{
            ...styles.tab,
            ...(activeTab === 'cleanup' ? styles.tabActive : {})
          }}
          onClick={() => setActiveTab('cleanup')}
        >
          <Trash2 size={18} />
          <span>Nettoyage</span>
        </button>
      </div>

      <div style={styles.content}>
        {activeTab === 'send' && (
          <div style={styles.formContainer}>
            <div style={styles.formHeader}>
              <User size={24} style={{color: '#6366f1'}} />
              <h2 style={styles.formTitle}>Envoyer une notification à un utilisateur</h2>
            </div>
            
            <form onSubmit={sendCustomNotification}>
              <div style={styles.formGroup}>
                <label style={styles.label}>
                  <User size={16} />
                  <span>Sélectionner un utilisateur *</span>
                </label>
                
                <div style={styles.searchBox}>
                  <Search size={18} style={{color: '#64748b'}} />
                  <input
                    type="text"
                    placeholder="Rechercher par nom, email, NIF..."
                    style={styles.searchInput}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                
                <div style={styles.userList}>
                  {filteredUsers.length === 0 ? (
                    <div style={styles.emptyUsers}>
                      <User size={48} style={{color: '#e2e8f0'}} />
                      <p>{users.length === 0 ? 'Aucun utilisateur trouvé' : 'Pas de résultat pour cette recherche'}</p>
                      {users.length === 0 && (
                        <button 
                          type="button"
                          onClick={fetchUsers}
                          style={styles.reloadButton}
                          disabled={loading}
                        >
                          <RefreshCw size={16} style={{marginRight: '8px'}} />
                          {loading ? 'Chargement...' : 'Recharger'}
                        </button>
                      )}
                    </div>
                  ) : (
                    filteredUsers.map(user => (
                      <div
                        key={user.id}
                        style={{
                          ...styles.userItem,
                          ...(sendForm.userId === user.id ? styles.userItemSelected : {})
                        }}
                        onClick={() => setSendForm({...sendForm, userId: user.id})}
                      >
                        <div style={styles.userAvatar}>
                          {user.nom?.charAt(0) || 'U'}{user.prenoms?.charAt(0) || ''}
                        </div>
                        <div style={styles.userInfo}>
                          <div style={styles.userName}>
                            {user.nom || 'Sans nom'} {user.prenoms || ''}
                          </div>
                          <div style={styles.userDetails}>
                            <span>{user.email || 'Pas d\'email'}</span>
                            <span>•</span>
                            <span>NIF: {user.nif || 'N/A'}</span>
                          </div>
                        </div>
                        {sendForm.userId === user.id && (
                          <CheckCircle size={20} style={{color: '#10b981'}} />
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>
                  <Bell size={16} />
                  <span>Type de notification *</span>
                </label>
                <div style={styles.typeGrid}>
                  {['success', 'info', 'warning', 'error'].map(type => (
                    <button
                      key={type}
                      type="button"
                      style={{
                        ...styles.typeButton,
                        ...(sendForm.type === type ? {
                          borderColor: getTypeColor(type),
                          background: `${getTypeColor(type)}10`
                        } : {})
                      }}
                      onClick={() => setSendForm({...sendForm, type})}
                    >
                      <div style={{color: getTypeColor(type)}}>
                        {getTypeIcon(type)}
                      </div>
                      <span style={{textTransform: 'capitalize'}}>{type}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>
                  <span>Titre *</span>
                </label>
                <input
                  type="text"
                  style={styles.input}
                  placeholder="Ex: Paiement confirmé"
                  value={sendForm.titre}
                  onChange={(e) => setSendForm({...sendForm, titre: e.target.value})}
                  required
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>
                  <span>Message *</span>
                </label>
                <textarea
                  style={styles.textarea}
                  placeholder="Entrez le message de la notification..."
                  value={sendForm.message}
                  onChange={(e) => setSendForm({...sendForm, message: e.target.value})}
                  rows={5}
                  required
                />
                <div style={styles.charCount}>
                  {sendForm.message.length} caractères
                </div>
              </div>

              {sendForm.titre && sendForm.message && (
                <div style={styles.preview}>
                  <div style={styles.previewHeader}>Prévisualisation</div>
                  <div style={styles.previewCard}>
                    <div style={{
                      ...styles.previewIcon,
                      backgroundColor: `${getTypeColor(sendForm.type)}15`,
                      color: getTypeColor(sendForm.type)
                    }}>
                      {getTypeIcon(sendForm.type)}
                    </div>
                    <div style={styles.previewContent}>
                      <div style={styles.previewTitle}>{sendForm.titre}</div>
                      <div style={styles.previewMessage}>{sendForm.message}</div>
                    </div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                style={{
                  ...styles.submitButton,
                  opacity: loading || !sendForm.userId ? 0.5 : 1,
                  cursor: loading || !sendForm.userId ? 'not-allowed' : 'pointer'
                }}
                disabled={loading || !sendForm.userId}
              >
                <Send size={20} />
                <span>{loading ? 'Envoi en cours...' : 'Envoyer la notification'}</span>
              </button>
            </form>
          </div>
        )}

        {activeTab === 'broadcast' && (
          <div style={styles.formContainer}>
            <div style={styles.formHeader}>
              <Users size={24} style={{color: '#6366f1'}} />
              <h2 style={styles.formTitle}>Envoyer un broadcast à tous les utilisateurs</h2>
            </div>
            
            <div style={styles.warningBox}>
              <AlertCircle size={20} />
              <div>
                <strong>Attention !</strong> Cette notification sera envoyée à tous les {users.length} utilisateurs du système.
              </div>
            </div>

            <form onSubmit={sendBroadcast}>
              <div style={styles.formGroup}>
                <label style={styles.label}>
                  <Bell size={16} />
                  <span>Type de notification *</span>
                </label>
                <div style={styles.typeGrid}>
                  {['success', 'info', 'warning', 'error'].map(type => (
                    <button
                      key={type}
                      type="button"
                      style={{
                        ...styles.typeButton,
                        ...(broadcastForm.type === type ? {
                          borderColor: getTypeColor(type),
                          background: `${getTypeColor(type)}10`
                        } : {})
                      }}
                      onClick={() => setBroadcastForm({...broadcastForm, type})}
                    >
                      <div style={{color: getTypeColor(type)}}>
                        {getTypeIcon(type)}
                      </div>
                      <span style={{textTransform: 'capitalize'}}>{type}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>
                  <span>Titre *</span>
                </label>
                <input
                  type="text"
                  style={styles.input}
                  placeholder="Ex: Maintenance programmée"
                  value={broadcastForm.titre}
                  onChange={(e) => setBroadcastForm({...broadcastForm, titre: e.target.value})}
                  required
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>
                  <span>Message *</span>
                </label>
                <textarea
                  style={styles.textarea}
                  placeholder="Entrez le message du broadcast..."
                  value={broadcastForm.message}
                  onChange={(e) => setBroadcastForm({...broadcastForm, message: e.target.value})}
                  rows={6}
                  required
                />
                <div style={styles.charCount}>
                  {broadcastForm.message.length} caractères
                </div>
              </div>

              {broadcastForm.titre && broadcastForm.message && (
                <div style={styles.preview}>
                  <div style={styles.previewHeader}>Prévisualisation</div>
                  <div style={styles.previewCard}>
                    <div style={{
                      ...styles.previewIcon,
                      backgroundColor: `${getTypeColor(broadcastForm.type)}15`,
                      color: getTypeColor(broadcastForm.type)
                    }}>
                      {getTypeIcon(broadcastForm.type)}
                    </div>
                    <div style={styles.previewContent}>
                      <div style={styles.previewTitle}>{broadcastForm.titre}</div>
                      <div style={styles.previewMessage}>{broadcastForm.message}</div>
                    </div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                style={{
                  ...styles.submitButton,
                  background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                  opacity: loading || users.length === 0 ? 0.5 : 1,
                  cursor: loading || users.length === 0 ? 'not-allowed' : 'pointer'
                }}
                disabled={loading || users.length === 0}
              >
                <Users size={20} />
                <span>{loading ? 'Envoi en cours...' : `Envoyer à ${users.length} utilisateurs`}</span>
              </button>
            </form>
          </div>
        )}

        {activeTab === 'cleanup' && (
          <div style={styles.formContainer}>
            <div style={styles.formHeader}>
              <Trash2 size={24} style={{color: '#ef4444'}} />
              <h2 style={styles.formTitle}>Nettoyage des notifications</h2>
            </div>
            
            <div style={styles.cleanupInfo}>
              <Trash2 size={48} style={{color: '#6366f1', marginBottom: '16px'}} />
              <h3 style={styles.cleanupTitle}>Supprimer les anciennes notifications</h3>
              <p style={styles.cleanupText}>
                Cette fonctionnalité permet de supprimer les notifications <strong>lues</strong> qui sont plus anciennes qu'un nombre de jours spécifié.
              </p>
              <p style={styles.cleanupNote}>
                ⚠️ Cette action est irréversible. Les notifications non lues ne seront pas affectées.
              </p>
            </div>

            <button
              style={{
                ...styles.submitButton, 
                background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                opacity: loading ? 0.5 : 1,
                cursor: loading ? 'not-allowed' : 'pointer'
              }}
              onClick={cleanOldNotifications}
              disabled={loading}
            >
              <Trash2 size={20} />
              <span>{loading ? 'Nettoyage en cours...' : 'Nettoyer les notifications'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    padding: '32px',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  },
  header: {
    background: 'rgba(255, 255, 255, 0.98)',
    borderRadius: '24px',
    padding: '32px',
    marginBottom: '24px',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.2)'
  },
  headerContent: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px'
  },
  iconWrapper: {
    width: '64px',
    height: '64px',
    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    borderRadius: '20px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 8px 32px rgba(99, 102, 241, 0.3)'
  },
  title: {
    fontSize: '32px',
    fontWeight: '700',
    color: '#1a202c',
    margin: '0 0 4px 0'
  },
  subtitle: {
    fontSize: '16px',
    color: '#64748b',
    margin: 0
  },
  errorBanner: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '16px 20px',
    background: '#fee2e2',
    border: '2px solid #ef4444',
    borderRadius: '12px',
    color: '#991b1b',
    marginBottom: '24px',
    fontSize: '15px',
    fontWeight: '500',
    position: 'relative'
  },
  errorClose: {
    position: 'absolute',
    right: '12px',
    background: 'transparent',
    border: 'none',
    fontSize: '24px',
    color: '#991b1b',
    cursor: 'pointer',
    padding: '0',
    width: '24px',
    height: '24px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '20px',
    marginBottom: '24px'
  },
  statCard: {
    borderRadius: '20px',
    padding: '24px',
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
    transition: 'all 0.3s ease'
  },
  statIcon: {
    width: '56px',
    height: '56px',
    borderRadius: '16px',
    background: 'rgba(255, 255, 255, 0.2)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'white'
  },
  statContent: {
    flex: 1
  },
  statValue: {
    fontSize: '32px',
    fontWeight: '700',
    color: 'white',
    lineHeight: 1
  },
  statLabel: {
    fontSize: '14px',
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: '4px'
  },
  tabsContainer: {
    background: 'rgba(255, 255, 255, 0.98)',
    borderRadius: '20px',
    padding: '8px',
    marginBottom: '24px',
    display: 'flex',
    gap: '8px',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)'
  },
  tab: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    padding: '16px 24px',
    borderRadius: '14px',
    border: 'none',
    background: 'transparent',
    color: '#64748b',
    fontSize: '15px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  },
  tabActive: {
    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    color: 'white',
    boxShadow: '0 4px 16px rgba(99, 102, 241, 0.3)'
  },
  content: {
    background: 'rgba(255, 255, 255, 0.98)',
    borderRadius: '24px',
    padding: '32px',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.2)'
  },
  formContainer: {
    maxWidth: '800px',
    margin: '0 auto'
  },
  formHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    marginBottom: '32px',
    paddingBottom: '24px',
    borderBottom: '2px solid #e2e8f0'
  },
  formTitle: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#1a202c',
    margin: 0
  },
  formGroup: {
    marginBottom: '28px'
  },
  label: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '15px',
    fontWeight: '600',
    color: '#1a202c',
    marginBottom: '12px'
  },
  input: {
    width: '100%',
    padding: '14px 16px',
    borderRadius: '12px',
    border: '2px solid #e2e8f0',
    fontSize: '15px',
    color: '#1a202c',
    outline: 'none',
    transition: 'all 0.3s ease',
    boxSizing: 'border-box'
  },
  textarea: {
    width: '100%',
    padding: '14px 16px',
    borderRadius: '12px',
    border: '2px solid #e2e8f0',
    fontSize: '15px',
    color: '#1a202c',
    outline: 'none',
    transition: 'all 0.3s ease',
    resize: 'vertical',
    fontFamily: 'inherit',
    boxSizing: 'border-box'
  },
  charCount: {
    textAlign: 'right',
    fontSize: '13px',
    color: '#94a3b8',
    marginTop: '8px'
  },
  searchBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px 16px',
    background: '#f8fafc',
    borderRadius: '12px',
    border: '2px solid #e2e8f0',
    marginBottom: '16px'
  },
  searchInput: {
    flex: 1,
    border: 'none',
    background: 'transparent',
    fontSize: '15px',
    color: '#1a202c',
    outline: 'none'
  },
  userList: {
    maxHeight: '400px',
    overflowY: 'auto',
    border: '2px solid #e2e8f0',
    borderRadius: '12px',
    background: 'white'
  },
  userItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    padding: '16px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    borderBottom: '1px solid #f1f5f9'
  },
  userItemSelected: {
    background: 'linear-gradient(to right, #ede9fe, white)',
    borderLeft: '4px solid #6366f1'
  },
  userAvatar: {
    width: '48px',
    height: '48px',
    borderRadius: '12px',
    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '18px',
    fontWeight: '700',
    flexShrink: 0
  },
  userInfo: {
    flex: 1,
    minWidth: 0
  },
  userName: {
    fontSize: '15px',
    fontWeight: '600',
    color: '#1a202c',
    marginBottom: '4px'
  },
  userDetails: {
    fontSize: '13px',
    color: '#64748b',
    display: 'flex',
    gap: '8px',
    alignItems: 'center'
  },
  emptyUsers: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '48px 24px',
    color: '#64748b'
  },
  reloadButton: {
    marginTop: '16px',
    padding: '10px 20px',
    background: '#6366f1',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  typeGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
    gap: '12px'
  },
  typeButton: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '8px',
    padding: '16px',
    borderRadius: '12px',
    border: '2px solid #e2e8f0',
    background: 'white',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    fontSize: '14px',
    fontWeight: '500',
    color: '#1a202c'
  },
  preview: {
    background: '#f8fafc',
    borderRadius: '16px',
    padding: '24px',
    marginBottom: '24px',
    border: '2px solid #e2e8f0'
  },
  previewHeader: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#64748b',
    marginBottom: '16px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  },
  previewCard: {
    display: 'flex',
    gap: '16px',
    padding: '20px',
    background: 'white',
    borderRadius: '12px',
    border: '2px solid #e2e8f0'
  },
  previewIcon: {
    width: '48px',
    height: '48px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0
  },
  previewContent: {
    flex: 1
  },
  previewTitle: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#1a202c',
    marginBottom: '8px'
  },
  previewMessage: {
    fontSize: '14px',
    color: '#64748b',
    lineHeight: 1.6
  },
  submitButton: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '12px',
    padding: '16px 32px',
    borderRadius: '12px',
    border: 'none',
    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    color: 'white',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 16px rgba(99, 102, 241, 0.3)'
  },
  warningBox: {
    display: 'flex',
    alignItems: 'start',
    gap: '12px',
    padding: '16px',
    background: '#fef3c7',
    border: '2px solid #fbbf24',
    borderRadius: '12px',
    color: '#78350f',
    marginBottom: '24px',
    fontSize: '14px',
    lineHeight: 1.6
  },
  cleanupInfo: {
    textAlign: 'center',
    padding: '48px 24px',
    marginBottom: '32px'
  },
  cleanupTitle: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#1a202c',
    margin: '0 0 12px 0'
  },
  cleanupText: {
    fontSize: '16px',
    color: '#64748b',
    lineHeight: 1.6,
    marginBottom: '16px',
    maxWidth: '600px',
    marginLeft: 'auto',
    marginRight: 'auto'
  },
  cleanupNote: {
    fontSize: '14px',
    color: '#f59e0b',
    fontWeight: '500',
    maxWidth: '600px',
    marginLeft: 'auto',
    marginRight: 'auto'
  }
};

export default NotificationAdmin;