/**
 * Service API pour les notifications
 * Centralise tous les appels API liés aux notifications
 * 
 * @version 2.0
 * @author Fixed Version
 */

const API_BASE_URL = 'http://localhost:8080/api';

/**
 * Obtenir les headers d'authentification
 */
const getAuthHeader = () => {
  const token = localStorage.getItem('authToken') || 
                localStorage.getItem('token') || 
                localStorage.getItem('adminToken');
  
  if (!token) {
    console.error('❌ No authentication token found');
    throw new Error('Authentication token not found');
  }
  
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  };
};

/**
 * Gérer les réponses API
 */
const handleResponse = async (response) => {
  const data = await response.json().catch(() => ({}));
  
  if (!response.ok) {
    console.error('❌ API Error:', {
      status: response.status,
      data: data
    });
    throw new Error(data.message || `HTTP Error ${response.status}`);
  }
  
  return data;
};

/**
 * Service de notifications
 */
const notificationApi = {
  /**
   * Récupérer toutes les notifications de l'utilisateur
   */
  getAll: async () => {
    try {
      console.log('📥 Fetching all notifications...');
      const response = await fetch(`${API_BASE_URL}/notifications`, {
        method: 'GET',
        headers: getAuthHeader()
      });
      const data = await handleResponse(response);
      console.log('✅ All notifications fetched:', data);
      return data;
    } catch (error) {
      console.error('❌ Error fetching all notifications:', error);
      throw error;
    }
  },

  /**
   * Récupérer les notifications non lues
   */
  getUnread: async () => {
    try {
      console.log('📥 Fetching unread notifications...');
      const response = await fetch(`${API_BASE_URL}/notifications/unread`, {
        method: 'GET',
        headers: getAuthHeader()
      });
      const data = await handleResponse(response);
      console.log('✅ Unread notifications fetched:', data);
      return data;
    } catch (error) {
      console.error('❌ Error fetching unread notifications:', error);
      throw error;
    }
  },

  /**
   * Récupérer le nombre de notifications non lues
   */
  getUnreadCount: async () => {
    try {
      console.log('🔢 Fetching unread count...');
      const response = await fetch(`${API_BASE_URL}/notifications/unread/count`, {
        method: 'GET',
        headers: getAuthHeader()
      });
      const data = await handleResponse(response);
      console.log('✅ Unread count fetched:', data);
      return data;
    } catch (error) {
      console.error('❌ Error fetching unread count:', error);
      // Retourner 0 en cas d'erreur au lieu de lever une exception
      return { success: false, data: 0, message: error.message };
    }
  },

  /**
   * Récupérer les notifications par catégorie
   */
  getByCategory: async (category) => {
    try {
      console.log(`📥 Fetching notifications for category: ${category}`);
      const response = await fetch(`${API_BASE_URL}/notifications/category/${category}`, {
        method: 'GET',
        headers: getAuthHeader()
      });
      const data = await handleResponse(response);
      console.log('✅ Category notifications fetched:', data);
      return data;
    } catch (error) {
      console.error('❌ Error fetching category notifications:', error);
      throw error;
    }
  },

  /**
   * Récupérer les N dernières notifications
   */
  getRecent: async (limit = 5) => {
    try {
      console.log(`📥 Fetching ${limit} recent notifications...`);
      const response = await fetch(`${API_BASE_URL}/notifications/recent/${limit}`, {
        method: 'GET',
        headers: getAuthHeader()
      });
      const data = await handleResponse(response);
      console.log('✅ Recent notifications fetched:', data);
      return data;
    } catch (error) {
      console.error('❌ Error fetching recent notifications:', error);
      throw error;
    }
  },

  /**
   * Marquer une notification comme lue
   */
  markAsRead: async (notificationId) => {
    try {
      console.log(`✓ Marking notification ${notificationId} as read...`);
      const response = await fetch(`${API_BASE_URL}/notifications/${notificationId}/read`, {
        method: 'PUT',
        headers: getAuthHeader()
      });
      const data = await handleResponse(response);
      console.log('✅ Notification marked as read:', data);
      return data;
    } catch (error) {
      console.error('❌ Error marking notification as read:', error);
      throw error;
    }
  },

  /**
   * Marquer toutes les notifications comme lues
   */
  markAllAsRead: async () => {
    try {
      console.log('✓ Marking all notifications as read...');
      const response = await fetch(`${API_BASE_URL}/notifications/read-all`, {
        method: 'PUT',
        headers: getAuthHeader()
      });
      const data = await handleResponse(response);
      console.log('✅ All notifications marked as read:', data);
      return data;
    } catch (error) {
      console.error('❌ Error marking all as read:', error);
      throw error;
    }
  },

  /**
   * Supprimer une notification
   */
  delete: async (notificationId) => {
    try {
      console.log(`🗑️ Deleting notification ${notificationId}...`);
      const response = await fetch(`${API_BASE_URL}/notifications/${notificationId}`, {
        method: 'DELETE',
        headers: getAuthHeader()
      });
      const data = await handleResponse(response);
      console.log('✅ Notification deleted:', data);
      return data;
    } catch (error) {
      console.error('❌ Error deleting notification:', error);
      throw error;
    }
  },

  /**
   * Supprimer toutes les notifications
   */
  deleteAll: async () => {
    try {
      console.log('🗑️ Deleting all notifications...');
      const response = await fetch(`${API_BASE_URL}/notifications/all`, {
        method: 'DELETE',
        headers: getAuthHeader()
      });
      const data = await handleResponse(response);
      console.log('✅ All notifications deleted:', data);
      return data;
    } catch (error) {
      console.error('❌ Error deleting all notifications:', error);
      throw error;
    }
  },

  /**
   * Récupérer les statistiques des notifications
   */
  getStats: async () => {
    try {
      console.log('📊 Fetching notification stats...');
      const response = await fetch(`${API_BASE_URL}/notifications/stats`, {
        method: 'GET',
        headers: getAuthHeader()
      });
      const data = await handleResponse(response);
      console.log('✅ Notification stats fetched:', data);
      return data;
    } catch (error) {
      console.error('❌ Error fetching notification stats:', error);
      throw error;
    }
  },

  /**
   * ADMIN: Envoyer une notification personnalisée à un utilisateur
   */
  sendCustom: async (userId, titre, message, type = 'info') => {
    try {
      console.log('📤 Sending custom notification...', { userId, titre, type });
      const response = await fetch(`${API_BASE_URL}/admin/notifications/send`, {
        method: 'POST',
        headers: getAuthHeader(),
        body: JSON.stringify({
          userId: parseInt(userId),
          titre: titre.trim(),
          message: message.trim(),
          type: type
        })
      });
      const data = await handleResponse(response);
      console.log('✅ Custom notification sent:', data);
      return data;
    } catch (error) {
      console.error('❌ Error sending custom notification:', error);
      throw error;
    }
  },

  /**
   * ADMIN: Envoyer un broadcast à tous les utilisateurs
   */
  broadcast: async (titre, message, type = 'info') => {
    try {
      console.log('📢 Broadcasting notification...', { titre, type });
      const response = await fetch(`${API_BASE_URL}/admin/notifications/broadcast`, {
        method: 'POST',
        headers: getAuthHeader(),
        body: JSON.stringify({
          titre: titre.trim(),
          message: message.trim(),
          type: type
        })
      });
      const data = await handleResponse(response);
      console.log('✅ Broadcast notification sent:', data);
      return data;
    } catch (error) {
      console.error('❌ Error broadcasting notification:', error);
      throw error;
    }
  },

  /**
   * ADMIN: Nettoyer les anciennes notifications
   */
  cleanOld: async (daysOld = 30) => {
    try {
      console.log(`🧹 Cleaning notifications older than ${daysOld} days...`);
      const response = await fetch(`${API_BASE_URL}/admin/notifications/clean?daysOld=${daysOld}`, {
        method: 'DELETE',
        headers: getAuthHeader()
      });
      const data = await handleResponse(response);
      console.log('✅ Old notifications cleaned:', data);
      return data;
    } catch (error) {
      console.error('❌ Error cleaning old notifications:', error);
      throw error;
    }
  },

  /**
   * ADMIN: Récupérer les statistiques admin
   */
  getAdminStats: async () => {
    try {
      console.log('📊 Fetching admin notification stats...');
      const response = await fetch(`${API_BASE_URL}/admin/notifications/stats`, {
        method: 'GET',
        headers: getAuthHeader()
      });
      const data = await handleResponse(response);
      console.log('✅ Admin stats fetched:', data);
      return data;
    } catch (error) {
      console.error('❌ Error fetching admin stats:', error);
      throw error;
    }
  }
};

export default notificationApi;