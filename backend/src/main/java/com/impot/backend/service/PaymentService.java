package com.impot.backend.service;

import com.impot.backend.model.Declaration;
import com.impot.backend.model.Payment;
import com.impot.backend.model.User;
import com.impot.backend.repository.DeclarationRepository;
import com.impot.backend.repository.PaymentRepository;
import com.impot.backend.repository.UserRepository;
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

        user.setBalance(user.getBalance() - payment.getPaymentAmount());
        userRepository.save(user);

        payment.setStatus("confirme");
        payment.setDateValidation(LocalDateTime.now());
        payment.setUpdatedAt(LocalDateTime.now());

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

    public List<Payment> getAllPayments(String status, String search, LocalDate startDate, LocalDate endDate) {
        List<Payment> payments = status == null || status.equals("all") ? paymentRepository.findAll() : paymentRepository.findByStatus(status);

        return payments.stream()
                .filter(payment -> search == null || search.isEmpty() ||
                        payment.getNif().contains(search) ||
                        payment.getContribuable().toLowerCase().contains(search.toLowerCase()))
                .filter(payment -> startDate == null || !payment.getDateCreation().toLocalDate().isBefore(startDate))
                .filter(payment -> endDate == null || !payment.getDateCreation().toLocalDate().isAfter(endDate))
                .collect(Collectors.toList());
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

        Map<String, Double> recettes = new HashMap<>();
        recettes.put("tva", allPayments.stream()
                .filter(p -> "TVA".equals(p.getTypeImpot()))
                .mapToDouble(Payment::getPaymentAmount).sum());
        recettes.put("irsa", allPayments.stream()
                .filter(p -> "IRSA".equals(p.getTypeImpot()))
                .mapToDouble(Payment::getPaymentAmount).sum());
        recettes.put("is", allPayments.stream()
                .filter(p -> "IS".equals(p.getTypeImpot()))
                .mapToDouble(Payment::getPaymentAmount).sum());
        recettes.put("ir", allPayments.stream()
                .filter(p -> "IR".equals(p.getTypeImpot()))
                .mapToDouble(Payment::getPaymentAmount).sum());

        Map<String, Double> moyensPaiement = new HashMap<>();
        moyensPaiement.put("mobileMoney", allPayments.stream()
                .filter(p -> "Mobile Money".equals(p.getTypeImpot()))
                .count() * 100.0 / (allPayments.size() == 0 ? 1 : allPayments.size()));
        moyensPaiement.put("banque", allPayments.stream()
                .filter(p -> "Banque".equals(p.getTypeImpot()))
                .count() * 100.0 / (allPayments.size() == 0 ? 1 : allPayments.size()));
        moyensPaiement.put("especes", allPayments.stream()
                .filter(p -> "Espèces".equals(p.getTypeImpot()))
                .count() * 100.0 / (allPayments.size() == 0 ? 1 : allPayments.size()));

        stats.put("confirmed", confirmedCount);
        stats.put("pending", pendingCount);
        stats.put("failed", failedCount);
        stats.put("totalAmount", totalAmount);
        stats.put("confirmedAmount", confirmedAmount);
        stats.put("pendingAmount", pendingAmount);
        stats.put("totalBalance", totalBalance);
        stats.put("activeUsers", activeUsers);
        stats.put("recettes", recettes);
        stats.put("moyensPaiement", moyensPaiement);
        stats.put("evolution", new double[]{98, 105, 112, 108, 125, 132}); // Placeholder, replace with actual time-series data

        return stats;
    }
}