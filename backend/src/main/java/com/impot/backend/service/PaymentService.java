package com.impot.backend.service;

import com.impot.backend.model.Declaration;
import com.impot.backend.model.Payment;
import com.impot.backend.model.User;
import com.impot.backend.repository.DeclarationRepository;
import com.impot.backend.repository.PaymentRepository;
import com.impot.backend.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class PaymentService {

    private static final Logger logger = LoggerFactory.getLogger(PaymentService.class);
    
    private final PaymentRepository paymentRepository;
    private final UserRepository userRepository;
    private final DeclarationRepository declarationRepository;

    public PaymentService(PaymentRepository paymentRepository, UserRepository userRepository, DeclarationRepository declarationRepository) {
        this.paymentRepository = paymentRepository;
        this.userRepository = userRepository;
        this.declarationRepository = declarationRepository;
    }

    @Transactional
    public Payment processPayment(String paymentId) {
        logger.info("Processing payment with ID: {}", paymentId);
        
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> {
                    logger.error("Payment not found: {}", paymentId);
                    return new IllegalArgumentException("Paiement non trouvé");
                });

        logger.info("Payment found: {}, status: {}, amount: {}", paymentId, payment.getStatus(), payment.getPaymentAmount());

        if (!"en_attente".equals(payment.getStatus())) {
            logger.error("Payment {} is not pending, current status: {}", paymentId, payment.getStatus());
            throw new IllegalArgumentException("Ce paiement n'est pas en attente de traitement");
        }

        Declaration declaration = payment.getDeclaration();
        if (declaration != null && !"validee".equals(declaration.getStatus())) {
            logger.error("Declaration {} is not validated, current status: {}", declaration.getId(), declaration.getStatus());
            throw new IllegalArgumentException("La déclaration doit être validée avant le paiement");
        }

        User user = payment.getUser();
        if (user == null) {
            logger.error("No user found for payment: {}", paymentId);
            throw new IllegalArgumentException("Utilisateur non trouvé pour ce paiement");
        }

        logger.info("User balance: {}, payment amount: {}", user.getBalance(), payment.getPaymentAmount());

        if (user.getBalance() < payment.getPaymentAmount()) {
            logger.error("Insufficient balance for user {}: balance={}, required={}", 
                        user.getId(), user.getBalance(), payment.getPaymentAmount());
            throw new IllegalArgumentException("Solde insuffisant pour effectuer ce paiement");
        }

        try {
            double newBalance = user.getBalance() - payment.getPaymentAmount();
            user.setBalance(newBalance);
            userRepository.save(user);
            logger.info("User balance updated: {} -> {}", user.getBalance() + payment.getPaymentAmount(), newBalance);

            payment.setStatus("confirme");
            payment.setDateValidation(LocalDateTime.now());
            payment.setUpdatedAt(LocalDateTime.now());
            
            if (declaration != null) {
                declaration.setStatus("payee");
                declaration.setUpdatedAt(LocalDateTime.now());
                declarationRepository.save(declaration);
                logger.info("Declaration {} status updated to 'payee'", declaration.getId());
            }

            Payment savedPayment = paymentRepository.save(payment);
            logger.info("Payment {} processed successfully", paymentId);
            return savedPayment;
            
        } catch (Exception e) {
            logger.error("Error processing payment {}: {}", paymentId, e.getMessage(), e);
            throw new RuntimeException("Erreur lors du traitement du paiement", e);
        }
    }

    @Transactional
    public Payment updatePaymentStatus(String paymentId, String status, String agent) {
        logger.info("Updating payment {} status to {} by agent {}", paymentId, status, agent);
        
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new IllegalArgumentException("Paiement non trouvé"));

        String oldStatus = payment.getStatus();

        if ("confirme".equals(status)) {
            payment.setDateValidation(LocalDateTime.now());
            Declaration declaration = payment.getDeclaration();
            if (declaration != null) {
                declaration.setStatus("payee");
                declaration.setUpdatedAt(LocalDateTime.now());
                declarationRepository.save(declaration);
            }
        } else if ("rejetee".equals(status) && "confirme".equals(oldStatus)) {
            User user = payment.getUser();
            user.setBalance(user.getBalance() + payment.getPaymentAmount());
            userRepository.save(user);
            logger.info("Refunded user {} with amount {}", user.getId(), payment.getPaymentAmount());
        }

        payment.setStatus(status);
        payment.setUpdatedAt(LocalDateTime.now());
        return paymentRepository.save(payment);
    }

    public Payment getPaymentById(String paymentId) {
        return paymentRepository.findById(paymentId)
                .orElseThrow(() -> new IllegalArgumentException("Paiement non trouvé"));
    }

    public List<Payment> getUserPayments(Long userId) {
        return paymentRepository.findByUserId(userId);
    }

    public List<Payment> getPaymentsByStatus(String status) {
        if ("all".equals(status)) {
            return paymentRepository.findAll();
        }
        return paymentRepository.findByStatus(status);
    }

    public List<Payment> getAllPayments(String status, String search, LocalDate startDate, LocalDate endDate) {
        List<Payment> payments;
        
        if (status == null || "all".equals(status)) {
            payments = paymentRepository.findAll();
        } else {
            payments = paymentRepository.findByStatus(status);
        }

        return payments.stream()
                .filter(payment -> {
                    if (search == null || search.trim().isEmpty()) {
                        return true;
                    }
                    String searchLower = search.toLowerCase();
                    return (payment.getNif() != null && payment.getNif().toLowerCase().contains(searchLower)) ||
                           (payment.getContribuable() != null && payment.getContribuable().toLowerCase().contains(searchLower)) ||
                           (payment.getTypeImpot() != null && payment.getTypeImpot().toLowerCase().contains(searchLower));
                })
                .filter(payment -> startDate == null || !payment.getDateCreation().toLocalDate().isBefore(startDate))
                .filter(payment -> endDate == null || !payment.getDateCreation().toLocalDate().isAfter(endDate))
                .collect(Collectors.toList());
    }

    /**
     * Met à jour le solde d'un utilisateur avec gestion correcte des transferts admin
     * 
     * @param userId ID de l'utilisateur client
     * @param amount Montant à créditer/débiter
     * @param action "add" pour crédit, "subtract" pour débit
     * @param token Token de l'administrateur effectuant l'opération
     * @return Utilisateur mis à jour
     */
    @Transactional
    public User updateUserBalanceWithToken(Long userId, Double amount, String action, String token) {
        logger.info("Updating balance for user {} with amount {} (action: {}) using provided token", userId, amount, action);
        
        // Validation des paramètres
        if (userId == null || amount == null || amount <= 0) {
            throw new IllegalArgumentException("ID utilisateur et montant valides requis");
        }
        
        if (!"add".equals(action) && !"subtract".equals(action)) {
            logger.error("Invalid action: {}", action);
            throw new IllegalArgumentException("Action invalide: " + action + ". Utilisez 'add' pour crédit ou 'subtract' pour débit");
        }
        
        // Récupérer l'utilisateur client
        User user = userRepository.findById(userId)
                .orElseThrow(() -> {
                    logger.error("User not found: {}", userId);
                    return new IllegalArgumentException("Utilisateur non trouvé");
                });

        // Récupérer l'administrateur par token
        User admin = userRepository.findByToken(token)
                .orElseThrow(() -> {
                    logger.error("Admin not found for provided token");
                    return new IllegalArgumentException("Administrateur non trouvé ou token invalide");
                });

        // Vérifier que l'utilisateur effectuant l'opération est bien un admin
        if (!admin.isAdmin()) {
            logger.error("Non-admin user {} trying to update balance", admin.getId());
            throw new IllegalArgumentException("Seuls les administrateurs peuvent modifier les soldes");
        }

        double userOldBalance = user.getBalance();
        double adminOldBalance = admin.getBalance();
        double userNewBalance;
        double adminNewBalance;

        if ("add".equals(action)) {
            // CRÉDIT CLIENT: L'admin transfère de l'argent vers le client
            // Le solde admin diminue, le solde client augmente
            if (adminOldBalance < amount) {
                logger.error("Insufficient admin balance for credit operation: admin balance={}, required={}", 
                             adminOldBalance, amount);
                throw new IllegalArgumentException(String.format("Solde administrateur insuffisant pour effectuer ce crédit. Solde disponible: %.2f Ar, Montant requis: %.2f Ar", adminOldBalance, amount));
            }
            
            userNewBalance = userOldBalance + amount;
            adminNewBalance = adminOldBalance - amount;
            
            logger.info("Credit operation: User {} balance {} -> {}, Admin {} balance {} -> {}", 
                       userId, userOldBalance, userNewBalance, admin.getId(), adminOldBalance, adminNewBalance);
            
        } else {
            // DÉBIT CLIENT: L'admin récupère de l'argent du client
            // Le solde client diminue, le solde admin augmente
            if (userOldBalance < amount) {
                logger.error("Insufficient user balance for debit operation: user balance={}, required={}", 
                             userOldBalance, amount);
                throw new IllegalArgumentException(String.format("Solde utilisateur insuffisant pour effectuer ce débit. Solde disponible: %.2f Ar, Montant requis: %.2f Ar", userOldBalance, amount));
            }
            
            userNewBalance = userOldBalance - amount;
            adminNewBalance = adminOldBalance + amount;
            
            logger.info("Debit operation: User {} balance {} -> {}, Admin {} balance {} -> {}", 
                       userId, userOldBalance, userNewBalance, admin.getId(), adminOldBalance, adminNewBalance);
        }

        try {
            // Mettre à jour les soldes
            user.setBalance(userNewBalance);
            admin.setBalance(adminNewBalance);
            
            // Sauvegarder les changements
            User savedUser = userRepository.save(user);
            userRepository.save(admin);
            
            logger.info("Balance update completed successfully: User {} ({} -> {}), Admin {} ({} -> {})", 
                       userId, userOldBalance, userNewBalance, admin.getId(), adminOldBalance, adminNewBalance);
            
            return savedUser;
            
        } catch (Exception e) {
            logger.error("Error updating balances for user {} by admin {}: {}", userId, admin.getId(), e.getMessage(), e);
            throw new RuntimeException("Erreur lors de la mise à jour des soldes", e);
        }
    }

    /**
     * Méthode alternative pour compatibilité (utilise un solde fictif admin si pas de token)
     */
    @Transactional
    public User updateUserBalance(Long userId, Double amount, String action, String agent) {
        logger.info("Updating balance for user {} by agent {} with amount {} (action: {})", userId, agent, amount, action);
        
        // Récupérer l'utilisateur client
        User user = userRepository.findById(userId)
                .orElseThrow(() -> {
                    logger.error("User not found: {}", userId);
                    return new IllegalArgumentException("Utilisateur non trouvé");
                });

        double userOldBalance = user.getBalance();
        double userNewBalance;

        if ("add".equals(action)) {
            userNewBalance = userOldBalance + amount;
            logger.info("Credit operation (legacy): User {} balance {} -> {}", userId, userOldBalance, userNewBalance);
        } else if ("subtract".equals(action)) {
            if (userOldBalance < amount) {
                logger.error("Insufficient user balance for debit operation: user balance={}, required={}", 
                             userOldBalance, amount);
                throw new IllegalArgumentException(String.format("Solde utilisateur insuffisant. Solde disponible: %.2f Ar", userOldBalance));
            }
            userNewBalance = userOldBalance - amount;
            logger.info("Debit operation (legacy): User {} balance {} -> {}", userId, userOldBalance, userNewBalance);
        } else {
            logger.error("Invalid action: {}", action);
            throw new IllegalArgumentException("Action invalide: " + action);
        }

        try {
            user.setBalance(userNewBalance);
            User savedUser = userRepository.save(user);
            
            logger.info("Balance update completed successfully for user {} by agent {}", userId, agent);
            return savedUser;
            
        } catch (Exception e) {
            logger.error("Error updating balance for user {} by agent {}: {}", userId, agent, e.getMessage(), e);
            throw new RuntimeException("Erreur lors de la mise à jour du solde", e);
        }
    }

    public Map<String, Object> getPaymentStats() {
        Map<String, Object> stats = new HashMap<>();
        List<Payment> allPayments = paymentRepository.findAll();

        long confirmedCount = allPayments.stream()
                .filter(p -> "confirme".equals(p.getStatus()))
                .count();
        long pendingCount = allPayments.stream()
                .filter(p -> "en_attente".equals(p.getStatus()))
                .count();
        long failedCount = allPayments.stream()
                .filter(p -> "rejetee".equals(p.getStatus()) || "echec".equals(p.getStatus()))
                .count();
        
        double totalAmount = allPayments.stream()
                .mapToDouble(Payment::getPaymentAmount)
                .sum();
        double confirmedAmount = allPayments.stream()
                .filter(p -> "confirme".equals(p.getStatus()))
                .mapToDouble(Payment::getPaymentAmount)
                .sum();
        double pendingAmount = allPayments.stream()
                .filter(p -> "en_attente".equals(p.getStatus()))
                .mapToDouble(Payment::getPaymentAmount)
                .sum();
        
        List<User> allUsers = userRepository.findAll();
        double totalBalance = allUsers.stream()
                .mapToDouble(User::getBalance)
                .sum();
        long activeUsers = allUsers.stream()
                .filter(u -> u.getBalance() > 0)
                .count();

        Map<String, Double> recettes = new HashMap<>();
        recettes.put("tva", allPayments.stream()
                .filter(p -> "TVA".equals(p.getTypeImpot()) && "confirme".equals(p.getStatus()))
                .mapToDouble(Payment::getPaymentAmount)
                .sum());
        recettes.put("irsa", allPayments.stream()
                .filter(p -> "IRSA".equals(p.getTypeImpot()) && "confirme".equals(p.getStatus()))
                .mapToDouble(Payment::getPaymentAmount)
                .sum());
        recettes.put("is", allPayments.stream()
                .filter(p -> "IS".equals(p.getTypeImpot()) && "confirme".equals(p.getStatus()))
                .mapToDouble(Payment::getPaymentAmount)
                .sum());
        recettes.put("ir", allPayments.stream()
                .filter(p -> "IR".equals(p.getTypeImpot()) && "confirme".equals(p.getStatus()))
                .mapToDouble(Payment::getPaymentAmount)
                .sum());

        stats.put("confirmed", confirmedCount);
        stats.put("pending", pendingCount);
        stats.put("failed", failedCount);
        stats.put("totalAmount", totalAmount);
        stats.put("confirmedAmount", confirmedAmount);
        stats.put("pendingAmount", pendingAmount);
        stats.put("totalBalance", totalBalance);
        stats.put("activeUsers", activeUsers);
        stats.put("recettes", recettes);
        
        stats.put("evolution", new double[]{98, 105, 112, 108, 125, 132});

        return stats;
    }
}