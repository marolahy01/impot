package com.impot.backend.repository;

import com.impot.backend.model.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Repository pour la gestion des notifications
 * Gère toutes les opérations CRUD sur la table notifications
 * 
 * @author Votre Nom
 * @version 1.0
 */
@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {

    /**
     * Récupérer toutes les notifications d'un utilisateur triées par date (plus récentes en premier)
     * 
     * @param userId ID de l'utilisateur
     * @return Liste des notifications
     */
    List<Notification> findByUserIdOrderByCreatedAtDesc(Long userId);

    /**
     * Récupérer uniquement les notifications non lues d'un utilisateur
     * 
     * @param userId ID de l'utilisateur
     * @return Liste des notifications non lues
     */
    List<Notification> findByUserIdAndIsReadFalseOrderByCreatedAtDesc(Long userId);

    /**
     * Récupérer les notifications par catégorie pour un utilisateur
     * 
     * @param userId ID de l'utilisateur
     * @param category Catégorie (payment, declaration, system)
     * @return Liste des notifications de cette catégorie
     */
    List<Notification> findByUserIdAndCategoryOrderByCreatedAtDesc(Long userId, String category);

    /**
     * Récupérer les notifications par type pour un utilisateur
     * 
     * @param userId ID de l'utilisateur
     * @param type Type (success, warning, error, info)
     * @return Liste des notifications de ce type
     */
    List<Notification> findByUserIdAndTypeOrderByCreatedAtDesc(Long userId, String type);

    /**
     * Compter le nombre de notifications non lues pour un utilisateur
     * 
     * @param userId ID de l'utilisateur
     * @return Nombre de notifications non lues
     */
    @Query("SELECT COUNT(n) FROM Notification n WHERE n.userId = :userId AND n.isRead = false")
    long countUnreadByUserId(@Param("userId") Long userId);

    /**
     * Marquer toutes les notifications d'un utilisateur comme lues
     * 
     * @param userId ID de l'utilisateur
     */
    @Modifying
    @Transactional
    @Query("UPDATE Notification n SET n.isRead = true, n.readAt = CURRENT_TIMESTAMP WHERE n.userId = :userId AND n.isRead = false")
    void markAllAsReadByUserId(@Param("userId") Long userId);

    /**
     * Supprimer toutes les notifications d'un utilisateur
     * 
     * @param userId ID de l'utilisateur
     */
    @Modifying
    @Transactional
    @Query("DELETE FROM Notification n WHERE n.userId = :userId")
    void deleteAllByUserId(@Param("userId") Long userId);

    /**
     * Supprimer toutes les notifications lues d'un utilisateur
     * 
     * @param userId ID de l'utilisateur
     */
    @Modifying
    @Transactional
    @Query("DELETE FROM Notification n WHERE n.userId = :userId AND n.isRead = true")
    void deleteReadByUserId(@Param("userId") Long userId);

    /**
     * Récupérer les notifications par référence (paiement ou déclaration)
     * 
     * @param referenceId ID de la référence
     * @param referenceType Type de référence (payment ou declaration)
     * @return Liste des notifications liées à cette référence
     */
    List<Notification> findByReferenceIdAndReferenceType(String referenceId, String referenceType);

    /**
     * Récupérer les notifications d'un utilisateur filtrées par catégorie et statut de lecture
     * 
     * @param userId ID de l'utilisateur
     * @param category Catégorie
     * @param isRead Statut de lecture
     * @return Liste des notifications filtrées
     */
    List<Notification> findByUserIdAndCategoryAndIsReadOrderByCreatedAtDesc(Long userId, String category, boolean isRead);

    /**
     * Vérifier si un utilisateur a des notifications non lues d'une catégorie spécifique
     * 
     * @param userId ID de l'utilisateur
     * @param category Catégorie
     * @return true si des notifications non lues existent
     */
    @Query("SELECT COUNT(n) > 0 FROM Notification n WHERE n.userId = :userId AND n.category = :category AND n.isRead = false")
    boolean existsUnreadByUserIdAndCategory(@Param("userId") Long userId, @Param("category") String category);

    /**
     * Compter le nombre total de notifications pour un utilisateur
     * 
     * @param userId ID de l'utilisateur
     * @return Nombre total de notifications
     */
    long countByUserId(Long userId);

    /**
     * Compter le nombre de notifications lues pour un utilisateur
     * 
     * @param userId ID de l'utilisateur
     * @return Nombre de notifications lues
     */
    @Query("SELECT COUNT(n) FROM Notification n WHERE n.userId = :userId AND n.isRead = true")
    long countReadByUserId(@Param("userId") Long userId);

    /**
     * Récupérer les N dernières notifications d'un utilisateur
     * 
     * @param userId ID de l'utilisateur
     * @param limit Nombre maximum de notifications à récupérer
     * @return Liste des dernières notifications
     */
    @Query("SELECT n FROM Notification n WHERE n.userId = :userId ORDER BY n.createdAt DESC")
    List<Notification> findTopByUserIdOrderByCreatedAtDesc(@Param("userId") Long userId);

    /**
     * Supprimer les notifications plus anciennes qu'une date donnée
     * 
     * @param cutoffDate Date limite
     */
    @Modifying
    @Transactional
    @Query("DELETE FROM Notification n WHERE n.createdAt < :cutoffDate AND n.isRead = true")
    void deleteOldReadNotifications(@Param("cutoffDate") java.time.LocalDateTime cutoffDate);

    /**
     * Récupérer toutes les notifications par type
     * 
     * @param type Type de notification
     * @return Liste des notifications de ce type
     */
    List<Notification> findByTypeOrderByCreatedAtDesc(String type);

    /**
     * Récupérer toutes les notifications par catégorie
     * 
     * @param category Catégorie de notification
     * @return Liste des notifications de cette catégorie
     */
    List<Notification> findByCategoryOrderByCreatedAtDesc(String category);

    /**
     * Vérifier si une notification existe pour une référence donnée
     * 
     * @param referenceId ID de la référence
     * @param referenceType Type de référence
     * @param userId ID de l'utilisateur
     * @return true si la notification existe
     */
    @Query("SELECT COUNT(n) > 0 FROM Notification n WHERE n.referenceId = :referenceId AND n.referenceType = :referenceType AND n.userId = :userId")
    boolean existsByReferenceIdAndReferenceTypeAndUserId(
        @Param("referenceId") String referenceId, 
        @Param("referenceType") String referenceType,
        @Param("userId") Long userId
    );
}