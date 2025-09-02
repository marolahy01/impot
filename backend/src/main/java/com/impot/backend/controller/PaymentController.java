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

    @PutMapping("/payments/{paymentId}/status")
    public ResponseEntity<?> updatePaymentStatus(@PathVariable String paymentId,
                                                 @RequestBody StatusUpdateRequest request) {
        logger.info("Received payment status update request for paymentId: {}", paymentId);
        try {
            Payment payment = paymentService.updatePaymentStatus(paymentId, request.getStatus(), request.getAgent());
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
            return ResponseEntity.ok(new Response("Statut du paiement mis à jour", true, paymentResponse));
        } catch (Exception e) {
            logger.error("Payment status update failed: {}", e.getMessage());
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        }
    }

    @GetMapping("/payments/user/{userId}")
    public ResponseEntity<?> getUserPayments(@PathVariable Long userId) {
        logger.info("Received request for payments of user: {}", userId);
        try {
            List<Map<String, Object>> payments = paymentService.getUserPayments(userId).stream()
                .map(payment -> {
                    Map<String, Object> paymentMap = new HashMap<>();
                    paymentMap.put("id", payment.getId());
                    paymentMap.put("typeImpot", payment.getTypeImpot());
                    paymentMap.put("paymentAmount", payment.getPaymentAmount());
                    paymentMap.put("status", payment.getStatus());
                    paymentMap.put("dateCreation", payment.getDateCreation());
                    paymentMap.put("dateValidation", payment.getDateValidation() != null ? payment.getDateValidation() : "");
                    paymentMap.put("declaration", new HashMap<String, Object>() {{
                        put("id", payment.getDeclaration().getId());
                        put("dueDate", payment.getDeclaration().getDeadlineDate() != null ? payment.getDeclaration().getDeadlineDate() : "");
                    }});
                    return paymentMap;
                })
                .collect(Collectors.toList());
            return ResponseEntity.ok(new Response("Paiements récupérés", true, payments));
        } catch (Exception e) {
            logger.error("Failed to retrieve payments: {}", e.getMessage());
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        }
    }

    @PostMapping("/payments/balance")
    public ResponseEntity<?> updateUserBalance(@RequestBody BalanceUpdateRequest request) {
        logger.info("Received balance update request for user: {}", request.getUserId());
        try {
            User user = paymentService.updateUserBalance(
                    request.getUserId(),
                    request.getAmount(),
                    request.getAction(),
                    request.getAgent()
            );
            return ResponseEntity.ok(new Response("Solde mis à jour", true, user));
        } catch (Exception e) {
            logger.error("Balance update failed: {}", e.getMessage());
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        }
    }

    @GetMapping("/payments/admin/stats")
    public ResponseEntity<?> getPaymentStats(@RequestHeader("Authorization") String authHeader) {
        logger.info("Received payment stats request");
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                throw new IllegalArgumentException("Token manquant ou invalide");
            }
            return ResponseEntity.ok(new Response("Statistiques récupérées", true, paymentService.getPaymentStats()));
        } catch (Exception e) {
            logger.error("Failed to retrieve payment stats: {}", e.getMessage());
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        }
    }

    @GetMapping("/admin/payments")
    public ResponseEntity<?> getAllPayments(
            @RequestParam(defaultValue = "all") String status,
            @RequestParam(defaultValue = "") String search,
            @RequestParam(defaultValue = "") String startDate,
            @RequestParam(defaultValue = "") String endDate,
            @RequestHeader("Authorization") String authHeader) {
        logger.info("Received admin request for all payments with status: {}, search: {}, startDate: {}, endDate: {}", 
                    status, search, startDate, endDate);
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                throw new IllegalArgumentException("Token manquant ou invalide");
            }
            List<Payment> payments = paymentService.getPaymentsByStatus(status);
            List<Map<String, Object>> filteredPayments = payments.stream()
                .filter(payment -> 
                    (search.isEmpty() ||
                     payment.getReference().toLowerCase().contains(search.toLowerCase()) ||
                     payment.getNif().toLowerCase().contains(search.toLowerCase()) ||
                     payment.getContribuable().toLowerCase().contains(search.toLowerCase())) &&
                    (startDate.isEmpty() || payment.getDateCreation().isAfter(LocalDateTime.parse(startDate + "T00:00:00"))) &&
                    (endDate.isEmpty() || payment.getDateCreation().isBefore(LocalDateTime.parse(endDate + "T23:59:59")))
                )
                .map(payment -> {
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
                })
                .collect(Collectors.toList());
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