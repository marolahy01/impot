package com.impot.backend.controller;

import com.impot.backend.model.Payment;
import com.impot.backend.model.User;
import com.impot.backend.service.PaymentService;
import com.impot.backend.repository.UserRepository;
import lombok.Data;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
public class PaymentController {

    private static final Logger logger = LoggerFactory.getLogger(PaymentController.class);
    private final PaymentService paymentService;
    private final UserRepository userRepository;

    public PaymentController(PaymentService paymentService, UserRepository userRepository) {
        this.paymentService = paymentService;
        this.userRepository = userRepository;
    }

    @PostMapping("/payments/{paymentId}/process")
    public ResponseEntity<?> processPayment(@PathVariable String paymentId,
                                           @RequestHeader(value = "Authorization", required = false) String authHeader) {
        logger.info("Processing payment: {}", paymentId);
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                throw new IllegalArgumentException("Token manquant ou invalide");
            }

            Payment payment = paymentService.processPayment(paymentId);

            Map<String, Object> paymentResponse = new HashMap<>();
            paymentResponse.put("id", payment.getId());
            paymentResponse.put("typeImpot", payment.getTypeImpot());
            paymentResponse.put("paymentAmount", payment.getPaymentAmount());
            paymentResponse.put("status", payment.getStatus());
            paymentResponse.put("dateCreation", payment.getDateCreation());
            paymentResponse.put("dateValidation", payment.getDateValidation() != null ? payment.getDateValidation() : "");
            paymentResponse.put("declaration", new HashMap<String, Object>() {{
                put("id", payment.getDeclaration().getId());
                put("dueDate", payment.getDeclaration().getDeadlineDate() != null ? payment.getDeclaration().getDeadlineDate() : "");
            }});

            return ResponseEntity.ok(new Response("Paiement traité avec succès", true, paymentResponse));
        } catch (Exception e) {
            logger.error("Payment processing failed: {}", e.getMessage());
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        }
    }

    @GetMapping("/payments")
    public ResponseEntity<?> getAllPayments(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate,
            @RequestHeader("Authorization") String authHeader) {
        logger.info("Fetching payments with status: {}, search: {}, startDate: {}, endDate: {}", 
                    status, search, startDate, endDate);
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                throw new IllegalArgumentException("Token manquant ou invalide");
            }

            LocalDate start = startDate != null ? LocalDate.parse(startDate) : null;
            LocalDate end = endDate != null ? LocalDate.parse(endDate) : null;

            List<Payment> payments = paymentService.getAllPayments(status, search, start, end);
            List<Map<String, Object>> filteredPayments = payments.stream().map(payment -> {
                Map<String, Object> paymentMap = new HashMap<>();
                paymentMap.put("id", payment.getId());
                paymentMap.put("reference", payment.getReference());
                paymentMap.put("nif", payment.getNif());
                paymentMap.put("contribuable", payment.getContribuable());
                paymentMap.put("type", payment.getTypeImpot());
                paymentMap.put("montant", payment.getPaymentAmount());
                paymentMap.put("dateCreation", payment.getDateCreation().toString());
                paymentMap.put("status", payment.getStatus());
                return paymentMap;
            }).collect(Collectors.toList());

            return ResponseEntity.ok(new Response("Paiements récupérés", true, filteredPayments));
        } catch (Exception e) {
            logger.error("Failed to retrieve payments: {}", e.getMessage());
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        }
    }

    @GetMapping("/users/{userId}")
    public ResponseEntity<?> getUser(@PathVariable Long userId, @RequestHeader("Authorization") String authHeader) {
        logger.info("Received request for user data: {}", userId);
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                throw new IllegalArgumentException("Token manquant ou invalide");
            }
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new IllegalArgumentException("Utilisateur non trouvé"));
            return ResponseEntity.ok(new Response("Utilisateur récupéré", true, user));
        } catch (Exception e) {
            logger.error("Failed to retrieve user: {}", e.getMessage());
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        }
    }

    @Data
    static class StatusUpdateRequest {
        private String status;
        private String agent;
    }

    @Data
    static class BalanceUpdateRequest {
        private Long userId;
        private Double amount;
        private String action;
        private String agent;
    }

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