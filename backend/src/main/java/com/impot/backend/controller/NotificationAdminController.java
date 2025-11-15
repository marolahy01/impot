package com.impot.backend.controller;

import com.impot.backend.model.User;
import com.impot.backend.service.NotificationService;
import com.impot.backend.repository.UserRepository;
import lombok.Data;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.HashMap;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Contrôleur Admin pour la gestion des notifications - VERSION FINALE CORRIGÉE
 * Tous les endpoints sont maintenant fonctionnels
 * 
 * @version 5.0 FINAL
 */
@RestController
@RequestMapping("/api/admin/notifications")
@CrossOrigin(origins = "*", maxAge = 3600)
public class NotificationAdminController {

    private static final Logger logger = LoggerFactory.getLogger(NotificationAdminController.class);
    private final NotificationService notificationService;
    private final UserRepository userRepository;

    public NotificationAdminController(NotificationService notificationService,
                                      UserRepository userRepository) {
        this.notificationService = notificationService;
        this.userRepository = userRepository;
        logger.info("✅ NotificationAdminController initialized - All endpoints ready");
        logger.info("📍 Base URL: /api/admin/notifications");
    }

    /**
     * ENDPOINT: Récupérer la liste des utilisateurs
     * URL: GET /api/admin/notifications/users
     * Authorization: Bearer token (admin)
     */
    @GetMapping("/users")
    public ResponseEntity<?> getUsers(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        logger.info("🔥 GET /api/admin/notifications/users - Request received");
        
        try {
            // Validation du header Authorization
            if (authHeader == null || authHeader.trim().isEmpty()) {
                logger.error("❌ Authorization header is missing");
                return ResponseEntity.status(401)
                    .body(new Response("En-tête Authorization manquant", false));
            }
            
            if (!authHeader.startsWith("Bearer ")) {
                logger.error("❌ Invalid Authorization header format: {}", authHeader.substring(0, Math.min(20, authHeader.length())));
                return ResponseEntity.status(401)
                    .body(new Response("Format du token invalide (Bearer token requis)", false));
            }
            
            String token = authHeader.substring(7).trim();
            
            if (token.isEmpty()) {
                logger.error("❌ Token is empty after Bearer");
                return ResponseEntity.status(401)
                    .body(new Response("Token vide", false));
            }
            
            logger.debug("🔑 Token extracted: {}...", token.substring(0, Math.min(20, token.length())));
            
            // Vérifier que l'utilisateur existe et est admin
            User admin = userRepository.findByToken(token)
                    .orElseThrow(() -> {
                        logger.error("❌ No user found for token");
                        return new IllegalArgumentException("Token invalide ou expiré");
                    });
            
            logger.info("👤 User found: ID={}, Name={}, isAdmin={}", 
                       admin.getId(), admin.getFullName(), admin.isAdmin());
            
            if (!admin.isAdmin()) {
                logger.error("❌ User {} is not admin", admin.getId());
                return ResponseEntity.status(403)
                    .body(new Response("Accès administrateur requis", false));
            }
            
            logger.info("✅ Admin authenticated: {} - {}", admin.getId(), admin.getFullName());
            
            // Récupérer TOUS les utilisateurs
            List<User> allUsers = userRepository.findAll();
            logger.info("📊 Total users in database: {}", allUsers.size());
            
            if (allUsers.isEmpty()) {
                logger.warn("⚠️ No users found in database");
                return ResponseEntity.ok(new Response("Aucun utilisateur trouvé", true, List.of()));
            }
            
            // Log détaillé des utilisateurs
            logger.info("👥 Users list ({} total):", allUsers.size());
            for (int i = 0; i < Math.min(5, allUsers.size()); i++) {
                User user = allUsers.get(i);
                logger.info("  {}. User ID={}: {} {} ({})", 
                    i+1, user.getId(), user.getNom(), user.getPrenoms(), user.getEmail());
            }
            if (allUsers.size() > 5) {
                logger.info("  ... and {} more users", allUsers.size() - 5);
            }
            
            // Créer des DTOs pour éviter d'exposer les données sensibles
            List<Map<String, Object>> userDtos = allUsers.stream().map(user -> {
                Map<String, Object> dto = new HashMap<>();
                dto.put("id", user.getId());
                dto.put("nom", user.getNom() != null ? user.getNom() : "");
                dto.put("prenoms", user.getPrenoms() != null ? user.getPrenoms() : "");
                dto.put("email", user.getEmail() != null ? user.getEmail() : "");
                dto.put("nif", user.getNif() != null ? user.getNif() : "");
                dto.put("cin", user.getCin() != null ? user.getCin() : "");
                dto.put("telephone", user.getTelephone() != null ? user.getTelephone() : "");
                dto.put("region", user.getRegion() != null ? user.getRegion() : "");
                dto.put("district", user.getDistrict() != null ? user.getDistrict() : "");
                dto.put("isAdmin", user.isAdmin());
                dto.put("isVerified", user.isVerified());
                dto.put("balance", user.getBalance() != null ? user.getBalance() : 0.0);
                dto.put("statut", user.getStatut() != null ? user.getStatut() : "");
                return dto;
            }).collect(Collectors.toList());
            
            logger.info("✅ Returning {} users to admin", userDtos.size());
            
            return ResponseEntity.ok(new Response(
                String.format("%d utilisateur(s) trouvé(s)", userDtos.size()), 
                true,
                userDtos
            ));
            
        } catch (IllegalArgumentException e) {
            logger.error("❌ Validation error: {}", e.getMessage());
            return ResponseEntity.status(401)
                .body(new Response(e.getMessage(), false));
        } catch (Exception e) {
            logger.error("❌ Unexpected error getting users: {}", e.getMessage(), e);
            return ResponseEntity.status(500)
                .body(new Response("Erreur interne du serveur: " + e.getMessage(), false));
        }
    }

    /**
     * ENDPOINT: Envoyer une notification à un utilisateur spécifique
     * URL: POST /api/admin/notifications/send
     * Authorization: Bearer token (admin)
     * Body: { userId, titre, message, type }
     */
    @PostMapping("/send")
    public ResponseEntity<?> sendCustomNotification(
            @RequestBody CustomNotificationRequest request,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        logger.info("📧 POST /api/admin/notifications/send - Sending to user {}", 
                   request != null ? request.getUserId() : "null");
        
        try {
            // Validation du header
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                logger.error("❌ Invalid or missing authorization header");
                return ResponseEntity.status(401)
                    .body(new Response("Token manquant ou invalide", false));
            }
            
            String token = authHeader.substring(7).trim();
            
            // Vérifier l'admin
            User admin = userRepository.findByToken(token)
                    .orElseThrow(() -> {
                        logger.error("❌ Admin not authenticated");
                        return new IllegalArgumentException("Admin non authentifié");
                    });
            
            if (!admin.isAdmin()) {
                logger.error("❌ User {} is not admin", admin.getId());
                return ResponseEntity.status(403)
                    .body(new Response("Accès administrateur requis", false));
            }
            
            logger.info("✅ Admin authenticated: {} - {}", admin.getId(), admin.getFullName());
            
            // Validation des données
            if (request == null) {
                return ResponseEntity.badRequest()
                    .body(new Response("Corps de la requête manquant", false));
            }
            
            if (request.getUserId() == null) {
                logger.error("❌ userId is null");
                return ResponseEntity.badRequest()
                    .body(new Response("userId est requis", false));
            }
            
            if (request.getTitre() == null || request.getTitre().trim().isEmpty()) {
                logger.error("❌ titre is null or empty");
                return ResponseEntity.badRequest()
                    .body(new Response("Le titre est requis", false));
            }
            
            if (request.getMessage() == null || request.getMessage().trim().isEmpty()) {
                logger.error("❌ message is null or empty");
                return ResponseEntity.badRequest()
                    .body(new Response("Le message est requis", false));
            }
            
            // Vérifier que l'utilisateur cible existe
            User targetUser = userRepository.findById(request.getUserId())
                    .orElseThrow(() -> {
                        logger.error("❌ Target user {} not found", request.getUserId());
                        return new IllegalArgumentException("Utilisateur cible non trouvé: " + request.getUserId());
                    });
            
            logger.info("✅ Target user found: {} - {}", targetUser.getId(), targetUser.getFullName());
            
            // Envoyer la notification
            notificationService.sendCustomNotification(
                request.getUserId(),
                request.getTitre().trim(),
                request.getMessage().trim(),
                request.getType() != null ? request.getType() : "info"
            );
            
            logger.info("✅ Custom notification sent successfully to user {}", request.getUserId());
            
            return ResponseEntity.ok(new Response(
                String.format("Notification envoyée à %s %s", 
                             targetUser.getNom(), targetUser.getPrenoms()), 
                true
            ));
            
        } catch (IllegalArgumentException e) {
            logger.error("❌ Validation error: {}", e.getMessage());
            return ResponseEntity.badRequest()
                .body(new Response(e.getMessage(), false));
        } catch (Exception e) {
            logger.error("❌ Error sending custom notification: {}", e.getMessage(), e);
            return ResponseEntity.status(500)
                .body(new Response("Erreur interne: " + e.getMessage(), false));
        }
    }

    /**
     * ENDPOINT: Envoyer une notification broadcast à tous les utilisateurs
     * URL: POST /api/admin/notifications/broadcast
     * Authorization: Bearer token (admin)
     * Body: { titre, message, type }
     */
    @PostMapping("/broadcast")
    public ResponseEntity<?> broadcastNotification(
            @RequestBody BroadcastNotificationRequest request,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        logger.info("📢 POST /api/admin/notifications/broadcast - Broadcasting to all users");
        
        try {
            // Validation du header
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                logger.error("❌ Invalid or missing authorization header");
                return ResponseEntity.status(401)
                    .body(new Response("Token manquant ou invalide", false));
            }
            
            String token = authHeader.substring(7).trim();
            
            // Vérifier l'admin
            User admin = userRepository.findByToken(token)
                    .orElseThrow(() -> {
                        logger.error("❌ Admin not authenticated");
                        return new IllegalArgumentException("Admin non authentifié");
                    });
            
            if (!admin.isAdmin()) {
                logger.error("❌ User {} is not admin", admin.getId());
                return ResponseEntity.status(403)
                    .body(new Response("Accès administrateur requis", false));
            }
            
            logger.info("✅ Admin authenticated: {} - {}", admin.getId(), admin.getFullName());
            
            // Validation des données
            if (request == null) {
                return ResponseEntity.badRequest()
                    .body(new Response("Corps de la requête manquant", false));
            }
            
            if (request.getTitre() == null || request.getTitre().trim().isEmpty()) {
                logger.error("❌ titre is null or empty");
                return ResponseEntity.badRequest()
                    .body(new Response("Le titre est requis", false));
            }
            
            if (request.getMessage() == null || request.getMessage().trim().isEmpty()) {
                logger.error("❌ message is null or empty");
                return ResponseEntity.badRequest()
                    .body(new Response("Le message est requis", false));
            }
            
            // Compter les utilisateurs AVANT le broadcast
            List<User> allUsers = userRepository.findAll();
            int userCount = allUsers.size();
            logger.info("📊 Total users for broadcast: {}", userCount);
            
            if (userCount == 0) {
                logger.warn("⚠️ No users found for broadcast");
                return ResponseEntity.ok(new Response("Aucun utilisateur trouvé pour le broadcast", false));
            }
            
            // Envoyer le broadcast
            notificationService.broadcastNotification(
                request.getTitre().trim(),
                request.getMessage().trim(),
                request.getType() != null ? request.getType() : "info"
            );
            
            logger.info("✅ Broadcast notification sent to {} users", userCount);
            
            return ResponseEntity.ok(new Response(
                String.format("Notification envoyée à %d utilisateur(s)", userCount), 
                true,
                userCount
            ));
            
        } catch (IllegalArgumentException e) {
            logger.error("❌ Validation error: {}", e.getMessage());
            return ResponseEntity.badRequest()
                .body(new Response(e.getMessage(), false));
        } catch (Exception e) {
            logger.error("❌ Error broadcasting notification: {}", e.getMessage(), e);
            return ResponseEntity.status(500)
                .body(new Response("Erreur interne: " + e.getMessage(), false));
        }
    }

    /**
     * ENDPOINT: Nettoyer les anciennes notifications
     * URL: DELETE /api/admin/notifications/clean?daysOld=30
     * Authorization: Bearer token (admin)
     */
    @DeleteMapping("/clean")
    public ResponseEntity<?> cleanOldNotifications(
            @RequestParam(defaultValue = "30") int daysOld,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        logger.info("🧹 DELETE /api/admin/notifications/clean?daysOld={}", daysOld);
        
        try {
            // Validation du header
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                return ResponseEntity.status(401)
                    .body(new Response("Token manquant ou invalide", false));
            }
            
            String token = authHeader.substring(7).trim();
            
            // Vérifier l'admin
            User admin = userRepository.findByToken(token)
                    .orElseThrow(() -> new IllegalArgumentException("Admin non authentifié"));
            
            if (!admin.isAdmin()) {
                logger.error("❌ User {} is not admin", admin.getId());
                return ResponseEntity.status(403)
                    .body(new Response("Accès administrateur requis", false));
            }
            
            logger.info("✅ Admin authenticated: {}", admin.getId());
            
            // Nettoyer les notifications
            int deletedCount = notificationService.cleanOldNotifications(daysOld);
            
            logger.info("✅ Cleaned {} old notifications", deletedCount);
            
            return ResponseEntity.ok(new Response(
                String.format("%d notification(s) supprimée(s)", deletedCount), 
                true, 
                deletedCount
            ));
            
        } catch (IllegalArgumentException e) {
            logger.error("❌ Validation error: {}", e.getMessage());
            return ResponseEntity.status(401)
                .body(new Response(e.getMessage(), false));
        } catch (Exception e) {
            logger.error("❌ Error cleaning notifications: {}", e.getMessage(), e);
            return ResponseEntity.status(500)
                .body(new Response("Erreur interne: " + e.getMessage(), false));
        }
    }

    /**
     * ENDPOINT: Obtenir les statistiques
     * URL: GET /api/admin/notifications/stats
     * Authorization: Bearer token (admin)
     */
    @GetMapping("/stats")
    public ResponseEntity<?> getNotificationStats(
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        logger.info("📊 GET /api/admin/notifications/stats");
        
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                return ResponseEntity.status(401)
                    .body(new Response("Token manquant ou invalide", false));
            }
            
            String token = authHeader.substring(7).trim();
            
            User admin = userRepository.findByToken(token)
                    .orElseThrow(() -> new IllegalArgumentException("Admin non authentifié"));
            
            if (!admin.isAdmin()) {
                logger.error("❌ User {} is not admin", admin.getId());
                return ResponseEntity.status(403)
                    .body(new Response("Accès administrateur requis", false));
            }
            
            // Statistiques globales
            long totalUsers = userRepository.count();
            
            logger.info("✅ Statistics: {} total users", totalUsers);
            
            return ResponseEntity.ok(new Response(
                "Statistiques récupérées", 
                true,
                new AdminStats(totalUsers)
            ));
            
        } catch (IllegalArgumentException e) {
            logger.error("❌ Validation error: {}", e.getMessage());
            return ResponseEntity.status(401)
                .body(new Response(e.getMessage(), false));
        } catch (Exception e) {
            logger.error("❌ Error getting statistics: {}", e.getMessage(), e);
            return ResponseEntity.status(500)
                .body(new Response("Erreur interne: " + e.getMessage(), false));
        }
    }

    // ==================== CLASSES INTERNES ====================

    @Data
    public static class CustomNotificationRequest {
        private Long userId;
        private String titre;
        private String message;
        private String type;
    }

    @Data
    public static class BroadcastNotificationRequest {
        private String titre;
        private String message;
        private String type;
    }

    @Data
    public static class AdminStats {
        private long totalUsers;
        
        public AdminStats(long totalUsers) {
            this.totalUsers = totalUsers;
        }
    }

    @Data
    public static class Response {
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