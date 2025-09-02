package com.impot.backend.service;

import com.impot.backend.model.Declaration;
import com.impot.backend.model.Payment;
import com.impot.backend.model.User;
import com.impot.backend.repository.DeclarationRepository;
import com.impot.backend.repository.PaymentRepository;
import com.impot.backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;


@Service
public class PaymentService {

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
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new IllegalArgumentException("Paiement non trouvé"));

        Declaration declaration = payment.getDeclaration();
        if (!declaration.getStatus().equals("validee")) {
            throw new IllegalArgumentException("La déclaration doit être validée avant le paiement");
        }

        User user = payment.getUser();
        if (user.getBalance() < payment.getPaymentAmount()) {
            throw new IllegalArgumentException("Solde insuffisant");
        }

        // Deduct from user balance
        user.setBalance(user.getBalance() - payment.getPaymentAmount());
        userRepository.save(user);

        // Update payment status to confirmed
        payment.setStatus("confirme");
        payment.setDateValidation(LocalDateTime.now());
        payment.setUpdatedAt(LocalDateTime.now());

        // Update declaration status to paid
        declaration.setStatus("payee");
        declaration.setUpdatedAt(LocalDateTime.now());
        declarationRepository.save(declaration);

        return paymentRepository.save(payment);
    }

    @Transactional
    public Payment updatePaymentStatus(String paymentId, String status, String agent) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new IllegalArgumentException("Paiement non trouvé"));

        if (status.equals("confirme")) {
            payment.setDateValidation(LocalDateTime.now());
            Declaration declaration = payment.getDeclaration();
            if (declaration != null) {
                declaration.setStatus("payee");
                declaration.setUpdatedAt(LocalDateTime.now());
                declarationRepository.save(declaration);
            }
        } else if (status.equals("rejetee")) {
            User user = payment.getUser();
            user.setBalance(user.getBalance() + payment.getPaymentAmount());
            userRepository.save(user);
        }

        payment.setStatus(status);
        payment.setUpdatedAt(LocalDateTime.now());
        return paymentRepository.save(payment);
    }

    public List<Payment> getUserPayments(Long userId) {
        return paymentRepository.findByUserId(userId);
    }

    public List<Payment> getPaymentsByStatus(String status) {
        return status.equals("all") ? paymentRepository.findAll() : paymentRepository.findByStatus(status);
    }

    @Transactional
    public User updateUserBalance(Long userId, Double amount, String action, String agent) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur non trouvé"));

        if (action.equals("add")) {
            user.setBalance(user.getBalance() + amount);
        } else if (action.equals("subtract") && user.getBalance() >= amount) {
            user.setBalance(user.getBalance() - amount);
        } else {
            throw new IllegalArgumentException("Solde insuffisant ou action invalide");
        }

        return userRepository.save(user);
    }

    public Map<String, Object> getPaymentStats() {
        Map<String, Object> stats = new HashMap<>();
        List<Payment> allPayments = paymentRepository.findAll();

        long confirmedCount = allPayments.stream().filter(p -> "confirme".equals(p.getStatus())).count();
        long pendingCount = allPayments.stream().filter(p -> "en_attente".equals(p.getStatus())).count();
        long failedCount = allPayments.stream().filter(p -> "rejetee".equals(p.getStatus())).count();
        double totalAmount = allPayments.stream().mapToDouble(Payment::getPaymentAmount).sum();
        double confirmedAmount = allPayments.stream().filter(p -> "confirme".equals(p.getStatus())).mapToDouble(Payment::getPaymentAmount).sum();
        double pendingAmount = allPayments.stream().filter(p -> "en_attente".equals(p.getStatus())).mapToDouble(Payment::getPaymentAmount).sum();
        
        List<User> allUsers = userRepository.findAll();
        double totalBalance = allUsers.stream().mapToDouble(User::getBalance).sum();
        long activeUsers = allUsers.stream().filter(u -> u.getBalance() > 0).count();

        stats.put("confirmed", confirmedCount);
        stats.put("pending", pendingCount);
        stats.put("failed", failedCount);
        stats.put("totalAmount", totalAmount);
        stats.put("confirmedAmount", confirmedAmount);
        stats.put("pendingAmount", pendingAmount);
        stats.put("totalBalance", totalBalance);
        stats.put("activeUsers", activeUsers);

        return stats;
    }
}