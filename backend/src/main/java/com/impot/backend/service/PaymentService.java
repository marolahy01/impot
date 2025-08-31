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
import java.util.List;
import java.util.UUID;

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
    public Payment createPayment(Long userId, Integer declarationId, String typeImpot, Double amount, String method) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur non trouvé"));
        Declaration declaration = declarationRepository.findById(declarationId)
                .orElseThrow(() -> new IllegalArgumentException("Déclaration non trouvée"));

        if (user.getBalance() < amount) {
            throw new IllegalArgumentException("Solde insuffisant");
        }

        Payment payment = new Payment();
        payment.setId("PAY-" + UUID.randomUUID().toString().substring(0, 8));
        payment.setContribuable(user.getNom() + " " + user.getPrenoms());
        payment.setNif(user.getNif());
        payment.setTypeImpot(typeImpot);
        payment.setMethodePaiement(method);
        payment.setReference(method.toUpperCase().substring(0, 3) + System.currentTimeMillis());
        payment.setPaymentAmount(amount);
        payment.setDateCreation(LocalDateTime.now());
        payment.setStatus("en_attente");
        payment.setCreatedAt(LocalDateTime.now());
        payment.setUpdatedAt(LocalDateTime.now());
        payment.setUser(user);
        payment.setDeclaration(declaration);

        user.setBalance(user.getBalance() - amount);
        userRepository.save(user);

        return paymentRepository.save(payment);
    }

    @Transactional
    public Payment updatePaymentStatus(String paymentId, String status, String agent) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new IllegalArgumentException("Paiement non trouvé"));

        if (status.equals("confirme")) {
            payment.setDateValidation(LocalDateTime.now());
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
        return paymentRepository.findByStatus(status);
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
}
