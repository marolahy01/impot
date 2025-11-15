import React, { useState, useEffect } from 'react';
import { Bell, Check, Trash2, X, Filter, RefreshCw, CheckCheck, AlertCircle, Info, DollarSign, FileText, Settings } from 'lucide-react';

const NotificationsClient = () => {
  const [notifications, setNotifications] = useState([]);
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [stats, setStats] = useState({
    totalCount: 0,
    unreadCount: 0,
    readCount: 0,
    paymentCount: 0,
    declarationCount: 0,
    systemCount: 0
  });

  // Configuration de l'API
  const API_BASE_URL = 'http://localhost:8080/api';
  const getAuthHeader = () => {
    const token = localStorage.getItem('authToken');
    return token ? { 'Authorization': `Bearer ${token}` } : {};
  };

  // Charger les notifications
  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/notifications`, {
        headers: getAuthHeader()
      });
      
      if (response.ok) {
        const data = await response.json();
        setNotifications(data.data || []);
      } else {
        console.error('Erreur lors du chargement des notifications');
      }
    } catch (error) {
      console.error('Erreur réseau:', error);
    } finally {
      setLoading(false);
    }
  };

  // Charger les statistiques
  const fetchStats = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/notifications/stats`, {
        headers: getAuthHeader()
      });
      
      if (response.ok) {
        const data = await response.json();
        setStats(data.data || stats);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des stats:', error);
    }
  };

  // Marquer comme lu
  const markAsRead = async (notificationId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/notifications/${notificationId}/read`, {
        method: 'PUT',
        headers: getAuthHeader()
      });
      
      if (response.ok) {
        setNotifications(notifications.map(n => 
          n.id === notificationId ? { ...n, read: true } : n
        ));
        fetchStats();
      }
    } catch (error) {
      console.error('Erreur lors du marquage comme lu:', error);
    }
  };

  // Marquer tout comme lu
  const markAllAsRead = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/notifications/read-all`, {
        method: 'PUT',
        headers: getAuthHeader()
      });
      
      if (response.ok) {
        setNotifications(notifications.map(n => ({ ...n, read: true })));
        fetchStats();
      }
    } catch (error) {
      console.error('Erreur lors du marquage global:', error);
    }
  };

  // Supprimer une notification
  const deleteNotification = async (notificationId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/notifications/${notificationId}`, {
        method: 'DELETE',
        headers: getAuthHeader()
      });
      
      if (response.ok) {
        setNotifications(notifications.filter(n => n.id !== notificationId));
        if (selectedNotification?.id === notificationId) {
          setSelectedNotification(null);
        }
        fetchStats();
      }
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
    }
  };

  // Supprimer toutes les notifications
  const deleteAllNotifications = async () => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer toutes les notifications ?')) {
      return;
    }
    
    try {
      const response = await fetch(`${API_BASE_URL}/notifications/all`, {
        method: 'DELETE',
        headers: getAuthHeader()
      });
      
      if (response.ok) {
        setNotifications([]);
        setSelectedNotification(null);
        fetchStats();
      }
    } catch (error) {
      console.error('Erreur lors de la suppression globale:', error);
    }
  };

  useEffect(() => {
    fetchNotifications();
    fetchStats();
    
    // Auto-refresh toutes les 30 secondes
    const interval = setInterval(() => {
      fetchNotifications();
      fetchStats();
    }, 30000);
    
    return () => clearInterval(interval);
  }, []);

  // Filtrer les notifications
  const filteredNotifications = notifications.filter(n => {
    if (filterCategory !== 'all' && n.category !== filterCategory) return false;
    if (filterStatus === 'unread' && n.read) return false;
    if (filterStatus === 'read' && !n.read) return false;
    return true;
  });

  // Obtenir l'icône selon le type
  const getNotificationIcon = (type) => {
    switch (type) {
      case 'success': return '✓';
      case 'warning': return '⚠';
      case 'error': return '✕';
      case 'info': return 'ℹ';
      default: return '•';
    }
  };

  // Obtenir la couleur selon le type
  const getTypeColor = (type) => {
    switch (type) {
      case 'success': return '#10b981';
      case 'warning': return '#f59e0b';
      case 'error': return '#ef4444';
      case 'info': return '#3b82f6';
      default: return '#64748b';
    }
  };

  // Obtenir l'icône de catégorie
  const getCategoryIcon = (category) => {
    switch (category) {
      case 'payment': return <DollarSign size={16} />;
      case 'declaration': return <FileText size={16} />;
      case 'system': return <Settings size={16} />;
      default: return <Bell size={16} />;
    }
  };

  // Formater la date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 1) return 'À l\'instant';
    if (minutes < 60) return `Il y a ${minutes} min`;
    if (hours < 24) return `Il y a ${hours}h`;
    if (days < 7) return `Il y a ${days}j`;
    return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });
  };

  return (
    <div style={styles.container}>
      {/* Header avec gradient */}
      <div style={styles.header}>
        <div style={styles.headerContent}>
          <div style={styles.headerLeft}>
            <div style={styles.iconWrapper}>
              <Bell size={32} style={styles.bellIcon} />
              {stats.unreadCount > 0 && (
                <span style={styles.badge}>{stats.unreadCount}</span>
              )}
            </div>
            <div>
              <h1 style={styles.title}>Notifications</h1>
              <p style={styles.subtitle}>
                {stats.unreadCount} non lue{stats.unreadCount > 1 ? 's' : ''} sur {stats.totalCount} total{stats.totalCount > 1 ? 'es' : ''}
              </p>
            </div>
          </div>
          
          <div style={styles.headerActions}>
            <button 
              style={styles.iconButton}
              onClick={fetchNotifications}
              disabled={loading}
            >
              <RefreshCw size={18} className={loading ? 'spinning' : ''} />
            </button>
            <button 
              style={{...styles.button, ...styles.buttonSuccess}}
              onClick={markAllAsRead}
              disabled={stats.unreadCount === 0}
            >
              <CheckCheck size={18} />
              <span>Tout marquer lu</span>
            </button>
            <button 
              style={{...styles.button, ...styles.buttonDanger}}
              onClick={deleteAllNotifications}
              disabled={notifications.length === 0}
            >
              <Trash2 size={18} />
              <span>Tout supprimer</span>
            </button>
          </div>
        </div>
      </div>

      {/* Statistiques */}
      <div style={styles.statsGrid}>
        <div style={{...styles.statCard, ...styles.statTotal}}>
          <div style={styles.statIcon}>
            <Bell size={24} />
          </div>
          <div style={styles.statContent}>
            <div style={styles.statValue}>{stats.totalCount}</div>
            <div style={styles.statLabel}>Total</div>
          </div>
        </div>
        
        <div style={{...styles.statCard, ...styles.statUnread}}>
          <div style={styles.statIcon}>
            <AlertCircle size={24} />
          </div>
          <div style={styles.statContent}>
            <div style={styles.statValue}>{stats.unreadCount}</div>
            <div style={styles.statLabel}>Non lues</div>
          </div>
        </div>
        
        <div style={{...styles.statCard, ...styles.statPayment}}>
          <div style={styles.statIcon}>
            <DollarSign size={24} />
          </div>
          <div style={styles.statContent}>
            <div style={styles.statValue}>{stats.paymentCount}</div>
            <div style={styles.statLabel}>Paiements</div>
          </div>
        </div>
        
        <div style={{...styles.statCard, ...styles.statDeclaration}}>
          <div style={styles.statIcon}>
            <FileText size={24} />
          </div>
          <div style={styles.statContent}>
            <div style={styles.statValue}>{stats.declarationCount}</div>
            <div style={styles.statLabel}>Déclarations</div>
          </div>
        </div>
      </div>

      {/* Filtres */}
      <div style={styles.filtersContainer}>
        <div style={styles.filterGroup}>
          <Filter size={18} style={styles.filterIcon} />
          <select 
            style={styles.select}
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
          >
            <option value="all">Toutes les catégories</option>
            <option value="payment">Paiements</option>
            <option value="declaration">Déclarations</option>
            <option value="system">Système</option>
          </select>
        </div>
        
        <div style={styles.filterGroup}>
          <select 
            style={styles.select}
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="all">Tous les statuts</option>
            <option value="unread">Non lues</option>
            <option value="read">Lues</option>
          </select>
        </div>
      </div>

      {/* Contenu */}
      <div style={styles.mainContent}>
        {/* Liste des notifications */}
        <div style={styles.notificationsList}>
          {loading ? (
            <div style={styles.loadingState}>
              <RefreshCw size={48} className="spinning" style={{color: '#6366f1'}} />
              <p style={styles.loadingText}>Chargement des notifications...</p>
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div style={styles.emptyState}>
              <Bell size={64} style={{color: '#e2e8f0', marginBottom: '16px'}} />
              <h3 style={styles.emptyTitle}>Aucune notification</h3>
              <p style={styles.emptyText}>
                {filterCategory !== 'all' || filterStatus !== 'all' 
                  ? 'Aucune notification ne correspond à vos filtres'
                  : 'Vous n\'avez pas encore de notifications'}
              </p>
            </div>
          ) : (
            filteredNotifications.map(notification => (
              <div
                key={notification.id}
                style={{
                  ...styles.notificationItem,
                  ...(notification.read ? {} : styles.notificationUnread),
                  ...(selectedNotification?.id === notification.id ? styles.notificationSelected : {})
                }}
                onClick={() => {
                  setSelectedNotification(notification);
                  if (!notification.read) {
                    markAsRead(notification.id);
                  }
                }}
              >
                <div 
                  style={{
                    ...styles.notificationIcon,
                    backgroundColor: `${getTypeColor(notification.type)}15`,
                    color: getTypeColor(notification.type)
                  }}
                >
                  {getNotificationIcon(notification.type)}
                </div>
                
                <div style={styles.notificationContent}>
                  <div style={styles.notificationHeader}>
                    <h3 style={styles.notificationTitle}>
                      {notification.titre}
                    </h3>
                    <div style={styles.notificationMeta}>
                      <span style={styles.categoryBadge}>
                        {getCategoryIcon(notification.category)}
                        <span>{notification.category}</span>
                      </span>
                      {!notification.read && (
                        <span style={styles.unreadDot}>•</span>
                      )}
                    </div>
                  </div>
                  
                  <p style={styles.notificationMessage}>
                    {notification.message.length > 100 
                      ? `${notification.message.substring(0, 100)}...`
                      : notification.message}
                  </p>
                  
                  <div style={styles.notificationFooter}>
                    <span style={styles.notificationDate}>
                      {formatDate(notification.createdAt)}
                    </span>
                    <button
                      style={styles.deleteButton}
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteNotification(notification.id);
                      }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Panneau de détails */}
        {selectedNotification && (
          <div style={styles.detailsPanel}>
            <div style={styles.detailsHeader}>
              <h2 style={styles.detailsHeaderTitle}>Détails</h2>
              <button
                style={styles.closeButton}
                onClick={() => setSelectedNotification(null)}
              >
                <X size={20} />
              </button>
            </div>
            
            <div style={styles.detailsContent}>
              <div 
                style={{
                  ...styles.detailIconLarge,
                  backgroundColor: `${getTypeColor(selectedNotification.type)}15`,
                  color: getTypeColor(selectedNotification.type)
                }}
              >
                {getNotificationIcon(selectedNotification.type)}
              </div>
              
              <h2 style={styles.detailTitle}>{selectedNotification.titre}</h2>
              
              <div style={styles.detailMeta}>
                <span style={styles.detailBadge}>
                  {getCategoryIcon(selectedNotification.category)}
                  <span>{selectedNotification.category}</span>
                </span>
                <span style={{
                  ...styles.detailBadge,
                  backgroundColor: `${getTypeColor(selectedNotification.type)}15`,
                  color: getTypeColor(selectedNotification.type)
                }}>
                  <span>{selectedNotification.type}</span>
                </span>
              </div>
              
              <div style={styles.detailMessage}>
                {selectedNotification.message}
              </div>
              
              <div style={styles.detailFooter}>
                <div style={styles.detailInfo}>
                  <strong>Date:</strong> {new Date(selectedNotification.createdAt).toLocaleString('fr-FR')}
                </div>
                {selectedNotification.referenceId && (
                  <div style={styles.detailInfo}>
                    <strong>Référence:</strong> {selectedNotification.referenceType} #{selectedNotification.referenceId}
                  </div>
                )}
                {selectedNotification.readAt && (
                  <div style={styles.detailInfo}>
                    <strong>Lu le:</strong> {new Date(selectedNotification.readAt).toLocaleString('fr-FR')}
                  </div>
                )}
              </div>
              
              <button
                style={styles.deleteButtonLarge}
                onClick={() => deleteNotification(selectedNotification.id)}
              >
                <Trash2 size={20} />
                <span>Supprimer cette notification</span>
              </button>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        .spinning {
          animation: spin 1s linear infinite;
        }
        
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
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
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '24px'
  },
  
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px'
  },
  
  iconWrapper: {
    position: 'relative',
    width: '64px',
    height: '64px',
    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    borderRadius: '20px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 8px 32px rgba(99, 102, 241, 0.3)'
  },
  
  bellIcon: {
    color: 'white'
  },
  
  badge: {
    position: 'absolute',
    top: '-8px',
    right: '-8px',
    background: '#ef4444',
    color: 'white',
    borderRadius: '12px',
    padding: '4px 8px',
    fontSize: '12px',
    fontWeight: '700',
    boxShadow: '0 4px 16px rgba(239, 68, 68, 0.4)'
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
  
  headerActions: {
    display: 'flex',
    gap: '12px',
    alignItems: 'center',
    flexWrap: 'wrap'
  },
  
  iconButton: {
    width: '48px',
    height: '48px',
    borderRadius: '12px',
    border: '2px solid #e2e8f0',
    background: 'white',
    color: '#64748b',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.3s ease',
    fontSize: '16px'
  },
  
  button: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '12px 24px',
    borderRadius: '12px',
    border: 'none',
    fontSize: '15px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    color: 'white'
  },
  
  buttonSuccess: {
    background: 'linear-gradient(135deg, #10b981, #059669)'
  },
  
  buttonDanger: {
    background: 'linear-gradient(135deg, #ef4444, #dc2626)'
  },
  
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: '20px',
    marginBottom: '24px'
  },
  
  statCard: {
    background: 'rgba(255, 255, 255, 0.98)',
    borderRadius: '20px',
    padding: '24px',
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
    transition: 'all 0.3s ease',
    cursor: 'pointer'
  },
  
  statTotal: {
    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)'
  },
  
  statUnread: {
    background: 'linear-gradient(135deg, #3b82f6, #2563eb)'
  },
  
  statPayment: {
    background: 'linear-gradient(135deg, #10b981, #059669)'
  },
  
  statDeclaration: {
    background: 'linear-gradient(135deg, #f59e0b, #d97706)'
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
  
  filtersContainer: {
    background: 'rgba(255, 255, 255, 0.98)',
    borderRadius: '20px',
    padding: '20px',
    marginBottom: '24px',
    display: 'flex',
    gap: '16px',
    flexWrap: 'wrap',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)'
  },
  
  filterGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    flex: '1 1 200px'
  },
  
  filterIcon: {
    color: '#6366f1'
  },
  
  select: {
    flex: 1,
    padding: '12px 16px',
    borderRadius: '12px',
    border: '2px solid #e2e8f0',
    fontSize: '15px',
    background: 'white',
    color: '#1a202c',
    cursor: 'pointer',
    outline: 'none',
    transition: 'all 0.3s ease'
  },
  
  mainContent: {
    display: 'grid',
    gridTemplateColumns: '1fr 400px',
    gap: '24px',
    alignItems: 'start'
  },
  
  notificationsList: {
    background: 'rgba(255, 255, 255, 0.98)',
    borderRadius: '20px',
    padding: '24px',
    minHeight: '600px',
    maxHeight: '800px',
    overflowY: 'auto',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)'
  },
  
  notificationItem: {
    display: 'flex',
    gap: '16px',
    padding: '20px',
    borderRadius: '16px',
    marginBottom: '12px',
    background: 'white',
    border: '2px solid #e2e8f0',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    animation: 'fadeIn 0.3s ease'
  },
  
  notificationUnread: {
    background: 'linear-gradient(to right, #f0f9ff, white)',
    borderLeftWidth: '4px',
    borderLeftColor: '#3b82f6'
  },
  
  notificationSelected: {
    borderColor: '#6366f1',
    background: 'linear-gradient(to right, #ede9fe, white)',
    boxShadow: '0 4px 16px rgba(99, 102, 241, 0.2)'
  },
  
  notificationIcon: {
    width: '48px',
    height: '48px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '24px',
    fontWeight: 'bold',
    flexShrink: 0
  },
  
  notificationContent: {
    flex: 1,
    minWidth: 0
  },
  
  notificationHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'start',
    gap: '12px',
    marginBottom: '8px'
  },
  
  notificationTitle: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#1a202c',
    margin: 0,
    lineHeight: 1.4
  },
  
  notificationMeta: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    flexShrink: 0
  },
  
  categoryBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    padding: '4px 12px',
    background: '#f8fafc',
    borderRadius: '8px',
    fontSize: '12px',
    fontWeight: '500',
    color: '#64748b',
    textTransform: 'capitalize'
  },
  
  unreadDot: {
    fontSize: '24px',
    color: '#3b82f6',
    lineHeight: 1
  },
  
  notificationMessage: {
    fontSize: '14px',
    color: '#64748b',
    lineHeight: 1.6,
    margin: '0 0 12px 0'
  },
  
  notificationFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  
  notificationDate: {
    fontSize: '13px',
    color: '#94a3b8'
  },
  
  deleteButton: {
    width: '32px',
    height: '32px',
    borderRadius: '8px',
    border: 'none',
    background: '#fee',
    color: '#ef4444',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.3s ease'
  },
  
  detailsPanel: {
    position: 'sticky',
    top: '32px',
    background: 'rgba(255, 255, 255, 0.98)',
    borderRadius: '20px',
    overflow: 'hidden',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.2)'
  },
  
  detailsHeader: {
    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    padding: '24px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  
  detailsHeaderTitle: {
    fontSize: '20px',
    fontWeight: '700',
    color: 'white',
    margin: 0
  },
  
  closeButton: {
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    border: 'none',
    background: 'rgba(255, 255, 255, 0.2)',
    color: 'white',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.3s ease'
  },
  
  detailsContent: {
    padding: '32px'
  },
  
  detailIconLarge: {
    width: '80px',
    height: '80px',
    borderRadius: '20px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '40px',
    fontWeight: 'bold',
    margin: '0 auto 24px'
  },
  
  detailTitle: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#1a202c',
    textAlign: 'center',
    margin: '0 0 20px 0',
    lineHeight: 1.3
  },
  
  detailMeta: {
    display: 'flex',
    justifyContent: 'center',
    gap: '12px',
    marginBottom: '24px',
    flexWrap: 'wrap'
  },
  
  detailBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 16px',
    background: '#f8fafc',
    borderRadius: '12px',
    fontSize: '14px',
    fontWeight: '500',
    color: '#64748b',
    textTransform: 'capitalize'
  },
  
  detailMessage: {
    background: '#f8fafc',
    padding: '20px',
    borderRadius: '16px',
    fontSize: '15px',
    lineHeight: 1.8,
    color: '#1a202c',
    marginBottom: '24px',
    borderLeft: '4px solid #6366f1'
  },
  
  detailFooter: {
    borderTop: '1px solid #e2e8f0',
    paddingTop: '20px',
    marginBottom: '24px'
  },
  
  detailInfo: {
    fontSize: '14px',
    color: '#64748b',
    marginBottom: '12px',
    display: 'flex',
    gap: '8px'
  },
  
  deleteButtonLarge: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '12px',
    padding: '16px',
    borderRadius: '12px',
    border: 'none',
    background: 'linear-gradient(135deg, #ef4444, #dc2626)',
    color: 'white',
    fontSize: '15px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease'
  },
  
  loadingState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '80px 32px',
    textAlign: 'center'
  },
  
  loadingText: {
    fontSize: '16px',
    color: '#64748b',
    marginTop: '16px'
  },
  
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '80px 32px',
    textAlign: 'center'
  },
  
  emptyTitle: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#1a202c',
    margin: '0 0 8px 0'
  },
  
  emptyText: {
    fontSize: '16px',
    color: '#64748b',
    margin: 0,
    maxWidth: '400px'
  }
};

export default NotificationsClient;