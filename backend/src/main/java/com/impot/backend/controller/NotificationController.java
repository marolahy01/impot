package com.impot.backend.controller;

import com.impot.backend.model.Notification;
import com.impot.backend.service.NotificationService;
import com.impot.backend.service.NotificationService.NotificationStats;
import lombok.Data;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Contrôleur pour la gestion des notifications
 * Expose les endpoints REST pour les opérations sur les notifications
 * 
 * @author Votre Nom
 * @version 1.0
 */
@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = "*")
public class NotificationController {

    private static final Logger logger = LoggerFactory.getLogger(NotificationController.class);
    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    /**
     * Récupérer toutes les notifications d'un utilisateur
     */
    @GetMapping
    public ResponseEntity<?> getUserNotifications(@RequestHeader("Authorization") String authHeader) {
        logger.info("Fetching all notifications for user");
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                return ResponseEntity.badRequest().body(new Response("Token manquant ou invalide", false));
            }
            
            String token = authHeader.substring(7);
            List<Notification> notifications = notificationService.getUserNotifications(token);
            
            logger.info("Retrieved {} notifications", notifications.size());
            return ResponseEntity.ok(new Response("Notifications récupérées avec succès", true, notifications));
            
        } catch (IllegalArgumentException e) {
            logger.error("Validation error: {}", e.getMessage());
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        } catch (Exception e) {
            logger.error("Error fetching notifications: {}", e.getMessage(), e);
            return ResponseEntity.status(500).body(new Response("Erreur interne du serveur", false));
        }
    }

    /**
     * Récupérer uniquement les notifications non lues
     */
    @GetMapping("/unread")
    public ResponseEntity<?> getUnreadNotifications(@RequestHeader("Authorization") String authHeader) {
        logger.info("Fetching unread notifications");
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                return ResponseEntity.badRequest().body(new Response("Token manquant ou invalide", false));
            }
            
            String token = authHeader.substring(7);
            List<Notification> notifications = notificationService.getUnreadNotifications(token);
            
            logger.info("Retrieved {} unread notifications", notifications.size());
            return ResponseEntity.ok(new Response("Notifications non lues récupérées", true, notifications));
            
        } catch (Exception e) {
            logger.error("Error fetching unread notifications: {}", e.getMessage());
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        }
    }

    /**
     * Compter les notifications non lues
     */
    @GetMapping("/unread/count")
    public ResponseEntity<?> getUnreadCount(@RequestHeader("Authorization") String authHeader) {
        logger.info("Fetching unread notification count");
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                return ResponseEntity.badRequest().body(new Response("Token manquant ou invalide", false));
            }
            
            String token = authHeader.substring(7);
            long count = notificationService.getUnreadCount(token);
            
            logger.info("Unread notification count: {}", count);
            return ResponseEntity.ok(new Response("Nombre de notifications non lues", true, count));
            
        } catch (Exception e) {
            logger.error("Error fetching unread count: {}", e.getMessage());
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        }
    }

    /**
     * Récupérer les notifications par catégorie
     */
    @GetMapping("/category/{category}")
    public ResponseEntity<?> getNotificationsByCategory(
            @PathVariable String category,
            @RequestHeader("Authorization") String authHeader) {
        logger.info("Fetching notifications for category: {}", category);
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                return ResponseEntity.badRequest().body(new Response("Token manquant ou invalide", false));
            }
            
            String token = authHeader.substring(7);
            List<Notification> notifications = notificationService.getNotificationsByCategory(token, category);
            
            logger.info("Retrieved {} notifications for category {}", notifications.size(), category);
            return ResponseEntity.ok(new Response("Notifications récupérées par catégorie", true, notifications));
            
        } catch (Exception e) {
            logger.error("Error fetching notifications by category: {}", e.getMessage());
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        }
    }

    /**
     * Marquer une notification comme lue
     */
    @PutMapping("/{notificationId}/read")
    public ResponseEntity<?> markAsRead(
            @PathVariable Long notificationId,
            @RequestHeader("Authorization") String authHeader) {
        logger.info("Marking notification {} as read", notificationId);
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                return ResponseEntity.badRequest().body(new Response("Token manquant ou invalide", false));
            }
            
            String token = authHeader.substring(7);
            notificationService.markAsRead(notificationId, token);
            
            logger.info("Notification {} marked as read", notificationId);
            return ResponseEntity.ok(new Response("Notification marquée comme lue", true));
            
        } catch (Exception e) {
            logger.error("Error marking notification as read: {}", e.getMessage());
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        }
    }

    /**
     * Marquer toutes les notifications comme lues
     */
    @PutMapping("/read-all")
    public ResponseEntity<?> markAllAsRead(@RequestHeader("Authorization") String authHeader) {
        logger.info("Marking all notifications as read");
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                return ResponseEntity.badRequest().body(new Response("Token manquant ou invalide", false));
            }
            
            String token = authHeader.substring(7);
            notificationService.markAllAsRead(token);
            
            logger.info("All notifications marked as read");
            return ResponseEntity.ok(new Response("Toutes les notifications marquées comme lues", true));
            
        } catch (Exception e) {
            logger.error("Error marking all notifications as read: {}", e.getMessage());
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        }
    }

    /**
     * Supprimer une notification
     */
    @DeleteMapping("/{notificationId}")
    public ResponseEntity<?> deleteNotification(
            @PathVariable Long notificationId,
            @RequestHeader("Authorization") String authHeader) {
        logger.info("Deleting notification {}", notificationId);
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                return ResponseEntity.badRequest().body(new Response("Token manquant ou invalide", false));
            }
            
            String token = authHeader.substring(7);
            notificationService.deleteNotification(notificationId, token);
            
            logger.info("Notification {} deleted", notificationId);
            return ResponseEntity.ok(new Response("Notification supprimée", true));
            
        } catch (Exception e) {
            logger.error("Error deleting notification: {}", e.getMessage());
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        }
    }

    /**
     * Supprimer toutes les notifications
     */
    @DeleteMapping("/all")
    public ResponseEntity<?> deleteAllNotifications(@RequestHeader("Authorization") String authHeader) {
        logger.info("Deleting all notifications");
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                return ResponseEntity.badRequest().body(new Response("Token manquant ou invalide", false));
            }
            
            String token = authHeader.substring(7);
            notificationService.deleteAllNotifications(token);
            
            logger.info("All notifications deleted");
            return ResponseEntity.ok(new Response("Toutes les notifications supprimées", true));
            
        } catch (Exception e) {
            logger.error("Error deleting all notifications: {}", e.getMessage());
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        }
    }

    /**
     * Obtenir les statistiques des notifications
     */
    @GetMapping("/stats")
    public ResponseEntity<?> getNotificationStats(@RequestHeader("Authorization") String authHeader) {
        logger.info("Fetching notification statistics");
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                return ResponseEntity.badRequest().body(new Response("Token manquant ou invalide", false));
            }
            
            String token = authHeader.substring(7);
            NotificationStats stats = notificationService.getNotificationStats(token);
            
            logger.info("Notification statistics retrieved");
            return ResponseEntity.ok(new Response("Statistiques récupérées", true, stats));
            
        } catch (Exception e) {
            logger.error("Error fetching notification stats: {}", e.getMessage());
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        }
    }

    /**
     * Récupérer les N dernières notifications
     */
    @GetMapping("/recent/{limit}")
    public ResponseEntity<?> getRecentNotifications(
            @PathVariable int limit,
            @RequestHeader("Authorization") String authHeader) {
        logger.info("Fetching {} recent notifications", limit);
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                return ResponseEntity.badRequest().body(new Response("Token manquant ou invalide", false));
            }
            
            String token = authHeader.substring(7);
            List<Notification> notifications = notificationService.getRecentNotifications(token, limit);
            
            logger.info("Retrieved {} recent notifications", notifications.size());
            return ResponseEntity.ok(new Response("Notifications récentes récupérées", true, notifications));
            
        } catch (Exception e) {
            logger.error("Error fetching recent notifications: {}", e.getMessage());
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        }
    }

    /**
     * Classe de réponse standard
     */
    @Data
    static class Response {
        private final String message;
        private final boolean success;
        private Object data;

        public Response(String message, boolean success) {
            this.message = message;
            this.success = success;
        }

        public Response(String message, boolean success, Object data) {
            this.message = message;
            this.success = success;
            this.data = data;
        }
    }
}