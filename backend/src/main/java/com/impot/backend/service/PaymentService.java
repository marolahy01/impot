package com.impot.backend.service;

import com.impot.backend.model.Declaration;
import com.impot.backend.model.Payment;
import com.impot.backend.model.User;
import com.impot.backend.repository.DeclarationRepository;
import com.impot.backend.repository.PaymentRepository;
import com.impot.backend.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class PaymentService {

    private static final Logger logger = LoggerFactory.getLogger(PaymentService.class);
    
    private final PaymentRepository paymentRepository;
    private final UserRepository userRepository;
    private final DeclarationRepository declarationRepository;
    private final PasswordEncoder passwordEncoder;
    private final NotificationService notificationService;

    public PaymentService(PaymentRepository paymentRepository, UserRepository userRepository, 
                         DeclarationRepository declarationRepository, PasswordEncoder passwordEncoder,
                         NotificationService notificationService) {
        this.paymentRepository = paymentRepository;
        this.userRepository = userRepository;
        this.declarationRepository = declarationRepository;
        this.passwordEncoder = passwordEncoder;
        this.notificationService = notificationService;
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
            
            // Notification de solde insuffisant
            notificationService.notifyLowBalance(user);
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
            
            // Notification de paiement confirmé
            notificationService.notifyPaymentConfirmed(savedPayment);
            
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
            
            // Notification de confirmation
            notificationService.notifyPaymentConfirmed(payment);
            
        } else if ("rejetee".equals(status)) {
            if ("confirme".equals(oldStatus)) {
                User user = payment.getUser();
                user.setBalance(user.getBalance() + payment.getPaymentAmount());
                userRepository.save(user);
                logger.info("Refunded user {} with amount {}", user.getId(), payment.getPaymentAmount());
            }
            
            // Notification de rejet
            notificationService.notifyPaymentRejected(payment, "Décision administrative");
            
        } else if ("en_attente".equals(status)) {
            // Notification de mise en attente
            notificationService.notifyPaymentPending(payment);
        }

        payment.setStatus(status);
        payment.setUpdatedAt(LocalDateTime.now());
        Payment savedPayment = paymentRepository.save(payment);
        logger.info("Payment {} status updated to {}", paymentId, status);
        return savedPayment;
    }

    @Transactional
    public User updateUserBalance(Long userId, Double amount, String action, String agent, String password) {
        logger.info("Updating balance for user {} by agent {} with amount {} (action: {})", userId, agent, amount, action);
        
        if (amount == null || amount <= 0) {
            logger.error("Invalid amount for balance update: {}", amount);
            throw new IllegalArgumentException("Le montant doit être positif");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> {
                    logger.error("User not found: {}", userId);
                    return new IllegalArgumentException("Utilisateur non trouvé");
                });

        User admin = userRepository.findByEmailOrNif(agent, agent)
                .orElseThrow(() -> {
                    logger.error("Admin not found: {}", agent);
                    return new IllegalArgumentException("Administrateur non trouvé");
                });

        if (!admin.isAdmin()) {
            logger.error("User {} is not an admin", agent);
            throw new IllegalArgumentException("Utilisateur non autorisé");
        }

        if (!passwordEncoder.matches(password, admin.getPassword())) {
            logger.error("Invalid password for admin {}", agent);
            throw new IllegalArgumentException("Mot de passe incorrect");
        }

        double userOldBalance = user.getBalance();
        double userNewBalance;

        if ("add".equals(action)) {
            userNewBalance = userOldBalance + amount;
            logger.info("Credit operation: User {} balance {} -> {}", userId, userOldBalance, userNewBalance);
        } else if ("subtract".equals(action)) {
            if (userOldBalance < amount) {
                logger.error("Insufficient user balance for debit operation: user balance={}, required={}", 
                             userOldBalance, amount);
                throw new IllegalArgumentException(String.format("Solde utilisateur insuffisant. Solde disponible: %.2f Ar", userOldBalance));
            }
            userNewBalance = userOldBalance - amount;
            logger.info("Debit operation: User {} balance {} -> {}", userId, userOldBalance, userNewBalance);
        } else {
            logger.error("Invalid action: {}", action);
            throw new IllegalArgumentException("Action invalide: " + action);
        }

        try {
            user.setBalance(userNewBalance);
            User savedUser = userRepository.save(user);
            logger.info("Balance update completed successfully for user {} by agent {}", userId, agent);
            
            // Notification de mise à jour du solde
            notificationService.notifyBalanceUpdated(savedUser, amount, action);
            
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

    public List<Payment> getPaymentsByStatus(String status) {
        if ("all".equalsIgnoreCase(status)) {
            return paymentRepository.findAll();
        }
        return paymentRepository.findByStatus(status);
    }

    public List<Payment> getUserPayments(Long userId) {
        logger.info("Retrieving payments for user: {}", userId);
        List<Payment> payments = paymentRepository.findByUserId(userId);
        logger.info("Found {} payments for user {}", payments.size(), userId);
        return payments;
    }

    public Payment getPaymentById(String paymentId) {
        logger.info("Retrieving payment with ID: {}", paymentId);
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> {
                    logger.error("Payment not found: {}", paymentId);
                    return new IllegalArgumentException("Paiement non trouvé");
                });
        return payment;
    }
}