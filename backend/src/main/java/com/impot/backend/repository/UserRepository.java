package com.impot.backend.repository;

import com.impot.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Repository pour la gestion des utilisateurs
 * Version corrigée avec toutes les méthodes nécessaires
 */
@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    
    // Recherche par email
    Optional<User> findByEmail(String email);
    
    // Recherche par NIF
    Optional<User> findByNif(String nif);
    
    // Recherche par CIN
    Optional<User> findByCin(String cin);
    
    // Recherche par email OU NIF
    @Query("SELECT u FROM User u WHERE u.email = :identifier OR u.nif = :identifier")
    Optional<User> findByEmailOrNif(@Param("identifier") String email, @Param("identifier") String nif);
    
    // Recherche par token de vérification (verification_token)
    @Query("SELECT u FROM User u WHERE u.verificationToken = :token")
    Optional<User> findByToken(@Param("token") String token);
    
    // Recherche par token de vérification (alias)
    @Query("SELECT u FROM User u WHERE u.verificationToken = :verificationToken")
    Optional<User> findByVerificationToken(@Param("verificationToken") String verificationToken);
    
    // Vérifier si un email existe
    boolean existsByEmail(String email);
    
    // Vérifier si un NIF existe
    boolean existsByNif(String nif);
    
    // Vérifier si un CIN existe
    boolean existsByCin(String cin);
    
    // Compter les utilisateurs admin
    @Query("SELECT COUNT(u) FROM User u WHERE u.isAdmin = true")
    long countAdmins();
    
    // Compter les utilisateurs clients
    @Query("SELECT COUNT(u) FROM User u WHERE u.isAdmin = false")
    long countClients();
    
    // Rechercher les utilisateurs vérifiés
    @Query("SELECT u FROM User u WHERE u.isVerified = true")
    java.util.List<User> findVerifiedUsers();
    
    // Rechercher les utilisateurs non vérifiés
    @Query("SELECT u FROM User u WHERE u.isVerified = false")
    java.util.List<User> findUnverifiedUsers();
}