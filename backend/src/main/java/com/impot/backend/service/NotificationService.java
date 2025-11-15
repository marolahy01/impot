package com.impot.backend.service;

import com.impot.backend.model.Declaration;
import com.impot.backend.model.Notification;
import com.impot.backend.model.Payment;
import com.impot.backend.model.User;
import com.impot.backend.repository.NotificationRepository;
import com.impot.backend.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

/**
 * Service de gestion complète des notifications - VERSION CORRIGÉE
 * Corrige les problèmes de broadcast et d'envoi automatique
 * 
 * @author Fixed Version
 * @version 2.0
 */
@Service
public class NotificationService {

    private static final Logger logger = LoggerFactory.getLogger(NotificationService.class);
    
    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public NotificationService(NotificationRepository notificationRepository, 
                              UserRepository userRepository) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
        logger.info("✅ NotificationService initialized successfully");
    }

    // ==================== MÉTHODE GÉNÉRIQUE CORRIGÉE ====================

    /**
     * Créer une notification avec validation stricte
     */
    @Transactional
    public Notification createNotification(Long userId, String titre, String message, 
                                          String type, String category, 
                                          String referenceId, String referenceType) {
        logger.info("📧 Creating notification for user {} - Type: {} - Category: {}", userId, type, category);
        
        // Validation stricte
        if (userId == null) {
            logger.error("❌ userId is null");
            throw new IllegalArgumentException("userId ne peut pas être null");
        }
        
        if (titre == null || titre.trim().isEmpty()) {
            logger.error("❌ titre is null or empty");
            throw new IllegalArgumentException("titre ne peut pas être vide");
        }
        
        if (message == null || message.trim().isEmpty()) {
            logger.error("❌ message is null or empty");
            throw new IllegalArgumentException("message ne peut pas être vide");
        }
        
        // Vérifier que l'utilisateur existe
        User user = userRepository.findById(userId)
                .orElseThrow(() -> {
                    logger.error("❌ User {} not found", userId);
                    return new IllegalArgumentException("Utilisateur non trouvé: " + userId);
                });
        
        logger.info("✅ User found: {} - {}", user.getId(), user.getFullName());
        
        try {
            Notification notification = new Notification();
            notification.setUserId(userId);
            notification.setTitre(titre);
            notification.setMessage(message);
            notification.setType(type != null ? type : "info");
            notification.setCategory(category != null ? category : "system");
            notification.setReferenceId(referenceId);
            notification.setReferenceType(referenceType);
            notification.setRead(false);
            notification.setCreatedAt(LocalDateTime.now());
            
            Notification saved = notificationRepository.save(notification);
            logger.info("✅ Notification created successfully with ID: {} for user {}", saved.getId(), userId);
            return saved;
            
        } catch (Exception e) {
            logger.error("❌ Error creating notification for user {}: {}", userId, e.getMessage(), e);
            throw new RuntimeException("Erreur lors de la création de la notification", e);
        }
    }

    // ==================== NOTIFICATIONS DE PAIEMENT ====================

    @Transactional
    public void notifyPaymentConfirmed(Payment payment) {
        if (payment == null) {
            logger.warn("⚠️ Cannot notify payment confirmed: payment is null");
            return;
        }
        
        if (payment.getUser() == null) {
            logger.warn("⚠️ Cannot notify payment confirmed: user is null for payment {}", payment.getId());
            return;
        }
        
        try {
            String titre = "✅ Paiement Confirmé";
            String message = String.format(
                "Votre paiement de %.2f Ar pour %s a été confirmé avec succès le %s. " +
                "Référence: %s. Merci pour votre règlement.",
                payment.getPaymentAmount(), 
                payment.getTypeImpot(),
                LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy à HH:mm")),
                payment.getReference() != null ? payment.getReference() : payment.getId()
            );
            
            createNotification(
                payment.getUser().getId(), 
                titre, 
                message, 
                "success", 
                "payment", 
                payment.getId(), 
                "payment"
            );
            
            logger.info("✅ Payment confirmed notification sent for payment {}", payment.getId());
            
        } catch (Exception e) {
            logger.error("❌ Error sending payment confirmed notification: {}", e.getMessage(), e);
        }
    }

    @Transactional
    public void notifyPaymentPending(Payment payment) {
        if (payment == null || payment.getUser() == null) {
            logger.warn("⚠️ Cannot notify payment pending: payment or user is null");
            return;
        }
        
        try {
            String titre = "⏳ Paiement en Attente";
            String message = String.format(
                "Votre paiement de %.2f Ar pour %s est en cours de traitement. " +
                "Vous serez notifié dès sa confirmation. Référence: %s",
                payment.getPaymentAmount(), 
                payment.getTypeImpot(),
                payment.getId()
            );
            
            createNotification(
                payment.getUser().getId(), 
                titre, 
                message, 
                "info", 
                "payment", 
                payment.getId(), 
                "payment"
            );
            
            logger.info("✅ Payment pending notification sent for payment {}", payment.getId());
            
        } catch (Exception e) {
            logger.error("❌ Error sending payment pending notification: {}", e.getMessage(), e);
        }
    }

    @Transactional
    public void notifyPaymentRejected(Payment payment, String reason) {
        if (payment == null || payment.getUser() == null) {
            logger.warn("⚠️ Cannot notify payment rejected: payment or user is null");
            return;
        }
        
        try {
            String titre = "❌ Paiement Rejeté";
            String message = String.format(
                "Votre paiement de %.2f Ar pour %s a été rejeté. " +
                "Raison: %s. " +
                "Veuillez vérifier vos informations ou contacter le service client. " +
                "Référence: %s",
                payment.getPaymentAmount(), 
                payment.getTypeImpot(), 
                reason != null && !reason.isEmpty() ? reason : "Non spécifiée",
                payment.getId()
            );
            
            createNotification(
                payment.getUser().getId(), 
                titre, 
                message, 
                "error", 
                "payment", 
                payment.getId(), 
                "payment"
            );
            
            logger.info("✅ Payment rejected notification sent for payment {}", payment.getId());
            
        } catch (Exception e) {
            logger.error("❌ Error sending payment rejected notification: {}", e.getMessage(), e);
        }
    }

    @Transactional
    public void notifyPaymentFailed(Payment payment, String errorMessage) {
        if (payment == null || payment.getUser() == null) {
            logger.warn("⚠️ Cannot notify payment failed: payment or user is null");
            return;
        }
        
        try {
            String titre = "⚠️ Échec du Paiement";
            String message = String.format(
                "Le paiement de %.2f Ar pour %s n'a pas pu être traité. " +
                "Erreur: %s. " +
                "Veuillez réessayer ou utiliser un autre mode de paiement. " +
                "Référence: %s",
                payment.getPaymentAmount(), 
                payment.getTypeImpot(),
                errorMessage != null ? errorMessage : "Erreur technique",
                payment.getId()
            );
            
            createNotification(
                payment.getUser().getId(), 
                titre, 
                message, 
                "error", 
                "payment", 
                payment.getId(), 
                "payment"
            );
            
            logger.info("✅ Payment failed notification sent for payment {}", payment.getId());
            
        } catch (Exception e) {
            logger.error("❌ Error sending payment failed notification: {}", e.getMessage(), e);
        }
    }

    // ==================== NOTIFICATIONS DE DÉCLARATION ====================

    @Transactional
    public void notifyDeclarationSubmitted(Declaration declaration) {
        if (declaration == null || declaration.getUser() == null) {
            logger.warn("⚠️ Cannot notify declaration submitted: declaration or user is null");
            return;
        }
        
        try {
            String titre = "✅ Déclaration Soumise";
            String message = String.format(
                "Votre déclaration %s pour la période %s a été soumise avec succès le %s. " +
                "Montant: %.2f Ar. " +
                "Numéro de déclaration: %d. " +
                "Elle sera examinée par nos services dans les plus brefs délais.",
                declaration.getTypeImpot(), 
                declaration.getPeriode(),
                LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy à HH:mm")),
                declaration.getMontant(),
                declaration.getId()
            );
            
            createNotification(
                declaration.getUser().getId(), 
                titre, 
                message, 
                "success", 
                "declaration", 
                declaration.getId().toString(), 
                "declaration"
            );
            
            logger.info("✅ Declaration submitted notification sent for declaration {}", declaration.getId());
            
        } catch (Exception e) {
            logger.error("❌ Error sending declaration submitted notification: {}", e.getMessage(), e);
        }
    }

    @Transactional
    public void notifyDeclarationValidated(Declaration declaration) {
        if (declaration == null || declaration.getUser() == null) {
            logger.warn("⚠️ Cannot notify declaration validated: declaration or user is null");
            return;
        }
        
        try {
            String titre = "✅ Déclaration Validée";
            String message = String.format(
                "Votre déclaration %s (N°%d) a été validée par l'administration fiscale. " +
                "Montant total: %.2f Ar. " +
                "Période: %s. " +
                "Date limite de paiement: %s. " +
                "Vous pouvez maintenant procéder au paiement.",
                declaration.getTypeImpot(),
                declaration.getId(),
                declaration.getMontant(),
                declaration.getPeriode(),
                declaration.getDeadlineDate() != null ? 
                    declaration.getDeadlineDate().format(DateTimeFormatter.ofPattern("dd/MM/yyyy")) : 
                    "À déterminer"
            );
            
            createNotification(
                declaration.getUser().getId(), 
                titre, 
                message, 
                "success", 
                "declaration", 
                declaration.getId().toString(), 
                "declaration"
            );
            
            logger.info("✅ Declaration validated notification sent for declaration {}", declaration.getId());
            
        } catch (Exception e) {
            logger.error("❌ Error sending declaration validated notification: {}", e.getMessage(), e);
        }
    }

    @Transactional
    public void notifyDeclarationRejected(Declaration declaration, String reason) {
        if (declaration == null || declaration.getUser() == null) {
            logger.warn("⚠️ Cannot notify declaration rejected: declaration or user is null");
            return;
        }
        
        try {
            String titre = "❌ Déclaration Rejetée";
            String message = String.format(
                "Votre déclaration %s (N°%d) pour la période %s a été rejetée. " +
                "Raison: %s. " +
                "Veuillez corriger les informations et soumettre une nouvelle déclaration. " +
                "Pour toute question, contactez le service des impôts.",
                declaration.getTypeImpot(),
                declaration.getId(),
                declaration.getPeriode(),
                reason != null && !reason.isEmpty() ? reason : "Informations incomplètes ou incorrectes"
            );
            
            createNotification(
                declaration.getUser().getId(), 
                titre, 
                message, 
                "error", 
                "declaration", 
                declaration.getId().toString(), 
                "declaration"
            );
            
            logger.info("✅ Declaration rejected notification sent for declaration {}", declaration.getId());
            
        } catch (Exception e) {
            logger.error("❌ Error sending declaration rejected notification: {}", e.getMessage(), e);
        }
    }

    @Transactional
    public void notifyDeclarationUnderReview(Declaration declaration) {
        if (declaration == null || declaration.getUser() == null) {
            logger.warn("⚠️ Cannot notify declaration under review: declaration or user is null");
            return;
        }
        
        try {
            String titre = "🔍 Déclaration en Révision";
            String message = String.format(
                "Votre déclaration %s (N°%d) est actuellement en cours de révision par nos services. " +
                "Période: %s. " +
                "Vous serez notifié dès qu'une décision sera prise. " +
                "Délai estimé: 2-5 jours ouvrables.",
                declaration.getTypeImpot(),
                declaration.getId(),
                declaration.getPeriode()
            );
            
            createNotification(
                declaration.getUser().getId(), 
                titre, 
                message, 
                "info", 
                "declaration", 
                declaration.getId().toString(), 
                "declaration"
            );
            
            logger.info("✅ Declaration under review notification sent for declaration {}", declaration.getId());
            
        } catch (Exception e) {
            logger.error("❌ Error sending declaration under review notification: {}", e.getMessage(), e);
        }
    }

    // ==================== NOTIFICATIONS DE SOLDE ====================

    @Transactional
    public void notifyBalanceUpdated(User user, Double amount, String action) {
        if (user == null) {
            logger.warn("⚠️ Cannot notify balance updated: user is null");
            return;
        }
        
        try {
            boolean isCredit = "add".equals(action);
            String titre = isCredit ? "💰 Crédit de Solde" : "💳 Débit de Solde";
            String message = String.format(
                "Votre solde a été %s de %.2f Ar le %s. " +
                "Nouveau solde: %.2f Ar. " +
                "Transaction effectuée par l'administration fiscale.",
                isCredit ? "crédité" : "débité", 
                amount,
                LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy à HH:mm")),
                user.getBalance()
            );
            
            createNotification(
                user.getId(), 
                titre, 
                message, 
                "info", 
                "system", 
                null, 
                null
            );
            
            logger.info("✅ Balance updated notification sent for user {}", user.getId());
            
        } catch (Exception e) {
            logger.error("❌ Error sending balance updated notification: {}", e.getMessage(), e);
        }
    }

    @Transactional
    public void notifyLowBalance(User user) {
        if (user == null) {
            logger.warn("⚠️ Cannot notify low balance: user is null");
            return;
        }
        
        try {
            String titre = "⚠️ Solde Insuffisant";
            String message = String.format(
                "Attention! Votre solde actuel est de %.2f Ar, ce qui est insuffisant pour effectuer cette opération. " +
                "Veuillez recharger votre compte pour continuer. " +
                "Vous pouvez effectuer un rechargement auprès de l'administration fiscale.",
                user.getBalance()
            );
            
            createNotification(
                user.getId(), 
                titre, 
                message, 
                "warning", 
                "system", 
                null, 
                null
            );
            
            logger.info("✅ Low balance notification sent for user {}", user.getId());
            
        } catch (Exception e) {
            logger.error("❌ Error sending low balance notification: {}", e.getMessage(), e);
        }
    }

    @Transactional
    public void notifyBalanceLow(User user, Double threshold) {
        if (user == null) {
            logger.warn("⚠️ Cannot notify balance low: user is null");
            return;
        }
        
        try {
            String titre = "⚠️ Solde Faible";
            String message = String.format(
                "Votre solde est faible: %.2f Ar. " +
                "Pour éviter toute interruption de service, nous vous recommandons de recharger votre compte. " +
                "Seuil de sécurité: %.2f Ar.",
                user.getBalance(),
                threshold != null ? threshold : 1000.0
            );
            
            createNotification(
                user.getId(), 
                titre, 
                message, 
                "warning", 
                "system", 
                null, 
                null
            );
            
            logger.info("✅ Balance low warning sent for user {}", user.getId());
            
        } catch (Exception e) {
            logger.error("❌ Error sending balance low notification: {}", e.getMessage(), e);
        }
    }

    // ==================== NOTIFICATIONS D'ÉCHÉANCE ====================

    @Transactional
    public void notifyDeadlineApproaching(Declaration declaration) {
        if (declaration == null || declaration.getUser() == null) {
            logger.warn("⚠️ Cannot notify deadline approaching: declaration or user is null");
            return;
        }
        
        try {
            String titre = "⏰ Échéance Proche";
            String message = String.format(
                "RAPPEL: La date limite de votre déclaration %s (N°%d) approche. " +
                "Date limite: %s (dans 7 jours). " +
                "Période: %s. " +
                "Montant: %.2f Ar. " +
                "Pensez à finaliser votre paiement avant l'échéance pour éviter les pénalités.",
                declaration.getTypeImpot(),
                declaration.getId(),
                declaration.getDeadlineDate() != null ? 
                    declaration.getDeadlineDate().format(DateTimeFormatter.ofPattern("dd/MM/yyyy")) : 
                    "Non définie",
                declaration.getPeriode(),
                declaration.getMontant()
            );
            
            createNotification(
                declaration.getUser().getId(), 
                titre, 
                message, 
                "warning", 
                "declaration", 
                declaration.getId().toString(), 
                "declaration"
            );
            
            logger.info("✅ Deadline approaching notification sent for declaration {}", declaration.getId());
            
        } catch (Exception e) {
            logger.error("❌ Error sending deadline approaching notification: {}", e.getMessage(), e);
        }
    }

    @Transactional
    public void notifyDeadlineUrgent(Declaration declaration, int daysLeft) {
        if (declaration == null || declaration.getUser() == null) {
            logger.warn("⚠️ Cannot notify deadline urgent: declaration or user is null");
            return;
        }
        
        try {
            String titre = "🚨 ÉCHÉANCE URGENTE";
            String message = String.format(
                "URGENT: Il ne reste que %d jour%s pour finaliser votre déclaration %s (N°%d). " +
                "Date limite: %s. " +
                "Montant: %.2f Ar. " +
                "ATTENTION: Des pénalités de retard seront appliquées en cas de non-paiement avant l'échéance.",
                daysLeft,
                daysLeft > 1 ? "s" : "",
                declaration.getTypeImpot(),
                declaration.getId(),
                declaration.getDeadlineDate() != null ? 
                    declaration.getDeadlineDate().format(DateTimeFormatter.ofPattern("dd/MM/yyyy")) : 
                    "Non définie",
                declaration.getMontant()
            );
            
            createNotification(
                declaration.getUser().getId(), 
                titre, 
                message, 
                "error", 
                "declaration", 
                declaration.getId().toString(), 
                "declaration"
            );
            
            logger.info("✅ Deadline urgent notification sent for declaration {}", declaration.getId());
            
        } catch (Exception e) {
            logger.error("❌ Error sending deadline urgent notification: {}", e.getMessage(), e);
        }
    }

    @Transactional
    public void notifyDeadlineExpired(Declaration declaration) {
        if (declaration == null || declaration.getUser() == null) {
            logger.warn("⚠️ Cannot notify deadline expired: declaration or user is null");
            return;
        }
        
        try {
            String titre = "🚨 ÉCHÉANCE DÉPASSÉE";
            String message = String.format(
                "IMPORTANT: La date limite de votre déclaration %s (N°%d) est dépassée. " +
                "Date limite: %s. " +
                "Montant: %.2f Ar. " +
                "Des pénalités de retard s'appliquent. " +
                "Veuillez régulariser votre situation au plus vite en contactant l'administration fiscale.",
                declaration.getTypeImpot(),
                declaration.getId(),
                declaration.getDeadlineDate() != null ? 
                    declaration.getDeadlineDate().format(DateTimeFormatter.ofPattern("dd/MM/yyyy")) : 
                    "Non définie",
                declaration.getMontant()
            );
            
            createNotification(
                declaration.getUser().getId(), 
                titre, 
                message, 
                "error", 
                "declaration", 
                declaration.getId().toString(), 
                "declaration"
            );
            
            logger.info("✅ Deadline expired notification sent for declaration {}", declaration.getId());
            
        } catch (Exception e) {
            logger.error("❌ Error sending deadline expired notification: {}", e.getMessage(), e);
        }
    }

    // ==================== NOTIFICATIONS SYSTÈME ====================

    @Transactional
    public void notifyWelcome(User user) {
        if (user == null) {
            logger.warn("⚠️ Cannot send welcome notification: user is null");
            return;
        }
        
        try {
            String titre = "🎉 Bienvenue!";
            String message = String.format(
                "Bienvenue %s! Votre compte a été créé avec succès. " +
                "Vous pouvez maintenant gérer vos déclarations fiscales et effectuer vos paiements en ligne. " +
                "NIF: %s. " +
                "N'hésitez pas à contacter le service d'assistance si vous avez des questions.",
                user.getFullName(),
                user.getNif()
            );
            
            createNotification(
                user.getId(), 
                titre, 
                message, 
                "success", 
                "system", 
                null, 
                null
            );
            
            logger.info("✅ Welcome notification sent for user {}", user.getId());
            
        } catch (Exception e) {
            logger.error("❌ Error sending welcome notification: {}", e.getMessage(), e);
        }
    }

    // ==================== MÉTHODES DE RÉCUPÉRATION ====================

    public List<Notification> getUserNotifications(String token) {
        logger.debug("📥 Fetching all notifications for token");
        User user = userRepository.findByToken(token)
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur non trouvé"));
        List<Notification> notifications = notificationRepository.findByUserIdOrderByCreatedAtDesc(user.getId());
        logger.info("✅ Retrieved {} notifications for user {}", notifications.size(), user.getId());
        return notifications;
    }

    public List<Notification> getUnreadNotifications(String token) {
        logger.debug("📥 Fetching unread notifications for token");
        User user = userRepository.findByToken(token)
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur non trouvé"));
        List<Notification> notifications = notificationRepository.findByUserIdAndIsReadFalseOrderByCreatedAtDesc(user.getId());
        logger.info("✅ Retrieved {} unread notifications for user {}", notifications.size(), user.getId());
        return notifications;
    }

    public long getUnreadCount(String token) {
        logger.debug("📊 Counting unread notifications for token");
        User user = userRepository.findByToken(token)
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur non trouvé"));
        long count = notificationRepository.countUnreadByUserId(user.getId());
        logger.info("✅ Unread notification count: {} for user {}", count, user.getId());
        return count;
    }

    public List<Notification> getNotificationsByCategory(String token, String category) {
        logger.debug("📥 Fetching notifications by category {} for token", category);
        User user = userRepository.findByToken(token)
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur non trouvé"));
        List<Notification> notifications = notificationRepository.findByUserIdAndCategoryOrderByCreatedAtDesc(user.getId(), category);
        logger.info("✅ Retrieved {} notifications for category {} and user {}", notifications.size(), category, user.getId());
        return notifications;
    }

    // ==================== MÉTHODES DE GESTION ====================

    @Transactional
    public void markAsRead(Long notificationId, String token) {
        logger.info("📖 Marking notification {} as read", notificationId);
        
        User user = userRepository.findByToken(token)
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur non trouvé"));
        
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new IllegalArgumentException("Notification non trouvée"));
        
        if (!notification.getUserId().equals(user.getId())) {
            logger.error("❌ User {} attempted to read notification {} owned by user {}", 
                        user.getId(), notificationId, notification.getUserId());
            throw new IllegalArgumentException("Accès non autorisé à cette notification");
        }
        
        if (!notification.isRead()) {
            notification.setRead(true);
            notification.setReadAt(LocalDateTime.now());
            notificationRepository.save(notification);
            logger.info("✅ Notification {} marked as read", notificationId);
        }
    }

    @Transactional
    public void markAllAsRead(String token) {
        logger.info("📖 Marking all notifications as read");
        
        User user = userRepository.findByToken(token)
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur non trouvé"));
        
        notificationRepository.markAllAsReadByUserId(user.getId());
        logger.info("✅ All notifications marked as read for user {}", user.getId());
    }

    @Transactional
    public void deleteNotification(Long notificationId, String token) {
        logger.info("🗑️ Deleting notification {}", notificationId);
        
        User user = userRepository.findByToken(token)
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur non trouvé"));
        
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new IllegalArgumentException("Notification non trouvée"));
        
        if (!notification.getUserId().equals(user.getId())) {
            logger.error("❌ User {} attempted to delete notification {} owned by user {}", 
                        user.getId(), notificationId, notification.getUserId());
            throw new IllegalArgumentException("Accès non autorisé à cette notification");
        }
        
        notificationRepository.delete(notification);
        logger.info("✅ Notification {} deleted successfully", notificationId);
    }

    @Transactional
    public void deleteAllNotifications(String token) {
        logger.info("🗑️ Deleting all notifications");
        
        User user = userRepository.findByToken(token)
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur non trouvé"));
        
        notificationRepository.deleteAllByUserId(user.getId());
        logger.info("✅ All notifications deleted for user {}", user.getId());
    }

    // ==================== MÉTHODES UTILITAIRES ====================

    public boolean hasUnreadNotifications(String token) {
        try {
            return getUnreadCount(token) > 0;
        } catch (Exception e) {
            logger.error("❌ Error checking unread notifications: {}", e.getMessage());
            return false;
        }
    }

    public List<Notification> getRecentNotifications(String token, int limit) {
        logger.debug("📥 Fetching {} recent notifications", limit);
        
        User user = userRepository.findByToken(token)
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur non trouvé"));
        
        List<Notification> allNotifications = notificationRepository.findByUserIdOrderByCreatedAtDesc(user.getId());
        
        return allNotifications.stream()
                .limit(limit)
                .toList();
    }

    /**
     * CORRIGÉ: Envoyer une notification personnalisée à un utilisateur (admin uniquement)
     */
    @Transactional
    public void sendCustomNotification(Long userId, String titre, String message, String type) {
        logger.info("📧 Sending custom notification to user {}", userId);
        
        // Vérifier que l'utilisateur existe
        User user = userRepository.findById(userId)
                .orElseThrow(() -> {
                    logger.error("❌ User {} not found for custom notification", userId);
                    return new IllegalArgumentException("Utilisateur non trouvé: " + userId);
                });
        
        logger.info("✅ User found: {} - {}", user.getId(), user.getFullName());
        
        createNotification(
            userId,
            titre,
            message,
            type != null ? type : "info",
            "system",
            null,
            null
        );
        
        logger.info("✅ Custom notification sent to user {}", userId);
    }

    /**
     * CORRIGÉ: Envoyer une notification à tous les utilisateurs (broadcast)
     */
    @Transactional
    public void broadcastNotification(String titre, String message, String type) {
        logger.info("📢 Broadcasting notification to all users");
        
        // Récupérer TOUS les utilisateurs
        List<User> allUsers = userRepository.findAll();
        logger.info("📊 Found {} users in database", allUsers.size());
        
        if (allUsers.isEmpty()) {
            logger.warn("⚠️ No users found in database for broadcast");
            return;
        }
        
        int successCount = 0;
        int errorCount = 0;
        List<String> errors = new ArrayList<>();
        
        for (User user : allUsers) {
            try {
                logger.debug("📧 Sending broadcast to user {} - {}", user.getId(), user.getFullName());
                
                createNotification(
                    user.getId(),
                    titre,
                    message,
                    type != null ? type : "info",
                    "system",
                    null,
                    null
                );
                successCount++;
                
            } catch (Exception e) {
                logger.error("❌ Error broadcasting to user {}: {}", user.getId(), e.getMessage());
                errors.add(String.format("User %d: %s", user.getId(), e.getMessage()));
                errorCount++;
            }
        }
        
        logger.info("✅ Broadcast completed: {} success, {} errors out of {} users", 
                   successCount, errorCount, allUsers.size());
        
        if (!errors.isEmpty()) {
            logger.warn("⚠️ Broadcast errors: {}", String.join("; ", errors));
        }
    }

    /**
     * Nettoyer les anciennes notifications (plus de X jours)
     */
    @Transactional
    public int cleanOldNotifications(int daysOld) {
        logger.info("🧹 Cleaning notifications older than {} days", daysOld);
        
        LocalDateTime cutoffDate = LocalDateTime.now().minusDays(daysOld);
        List<Notification> allNotifications = notificationRepository.findAll();
        
        int deletedCount = 0;
        for (Notification notification : allNotifications) {
            if (notification.getCreatedAt().isBefore(cutoffDate) && notification.isRead()) {
                try {
                    notificationRepository.delete(notification);
                    deletedCount++;
                } catch (Exception e) {
                    logger.error("❌ Error deleting notification {}: {}", notification.getId(), e.getMessage());
                }
            }
        }
        
        logger.info("✅ Cleaned {} old notifications", deletedCount);
        return deletedCount;
    }

    /**
     * Obtenir des statistiques sur les notifications
     */
    public NotificationStats getNotificationStats(String token) {
        logger.debug("📊 Getting notification statistics");
        
        User user = userRepository.findByToken(token)
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur non trouvé"));
        
        List<Notification> allNotifications = notificationRepository.findByUserIdOrderByCreatedAtDesc(user.getId());
        
        long totalCount = allNotifications.size();
        long unreadCount = allNotifications.stream().filter(n -> !n.isRead()).count();
        long readCount = totalCount - unreadCount;
        
        long paymentCount = allNotifications.stream().filter(n -> "payment".equals(n.getCategory())).count();
        long declarationCount = allNotifications.stream().filter(n -> "declaration".equals(n.getCategory())).count();
        long systemCount = allNotifications.stream().filter(n -> "system".equals(n.getCategory())).count();
        
        long successCount = allNotifications.stream().filter(n -> "success".equals(n.getType())).count();
        long warningCount = allNotifications.stream().filter(n -> "warning".equals(n.getType())).count();
        long errorCount = allNotifications.stream().filter(n -> "error".equals(n.getType())).count();
        long infoCount = allNotifications.stream().filter(n -> "info".equals(n.getType())).count();
        
        NotificationStats stats = new NotificationStats();
        stats.setTotalCount(totalCount);
        stats.setUnreadCount(unreadCount);
        stats.setReadCount(readCount);
        stats.setPaymentCount(paymentCount);
        stats.setDeclarationCount(declarationCount);
        stats.setSystemCount(systemCount);
        stats.setSuccessCount(successCount);
        stats.setWarningCount(warningCount);
        stats.setErrorCount(errorCount);
        stats.setInfoCount(infoCount);
        
        logger.info("✅ Statistics retrieved for user {}: total={}, unread={}", 
                   user.getId(), totalCount, unreadCount);
        
        return stats;
    }

    // ==================== CLASSE INTERNE POUR LES STATISTIQUES ====================

    public static class NotificationStats {
        private long totalCount;
        private long unreadCount;
        private long readCount;
        private long paymentCount;
        private long declarationCount;
        private long systemCount;
        private long successCount;
        private long warningCount;
        private long errorCount;
        private long infoCount;

        // Getters et Setters
        public long getTotalCount() { return totalCount; }
        public void setTotalCount(long totalCount) { this.totalCount = totalCount; }

        public long getUnreadCount() { return unreadCount; }
        public void setUnreadCount(long unreadCount) { this.unreadCount = unreadCount; }

        public long getReadCount() { return readCount; }
        public void setReadCount(long readCount) { this.readCount = readCount; }

        public long getPaymentCount() { return paymentCount; }
        public void setPaymentCount(long paymentCount) { this.paymentCount = paymentCount; }

        public long getDeclarationCount() { return declarationCount; }
        public void setDeclarationCount(long declarationCount) { this.declarationCount = declarationCount; }

        public long getSystemCount() { return systemCount; }
        public void setSystemCount(long systemCount) { this.systemCount = systemCount; }

        public long getSuccessCount() { return successCount; }
        public void setSuccessCount(long successCount) { this.successCount = successCount; }

        public long getWarningCount() { return warningCount; }
        public void setWarningCount(long warningCount) { this.warningCount = warningCount; }

        public long getErrorCount() { return errorCount; }
        public void setErrorCount(long errorCount) { this.errorCount = errorCount; }

        public long getInfoCount() { return infoCount; }
        public void setInfoCount(long infoCount) { this.infoCount = infoCount; }
    }
}