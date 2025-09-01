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

    @PostMapping("/payments")
    public ResponseEntity<?> createPayment(@RequestBody PaymentRequest request,
                                           @RequestHeader(value = "Authorization", required = false) String authHeader) {
        logger.info("Received payment creation request: {}", request);
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                throw new IllegalArgumentException("Token manquant ou invalide");
            }
            if (!isValidPaymentMethod(request.getMethod())) {
                throw new IllegalArgumentException("Méthode de paiement invalide. Utilisez : Airtel Money, MVola, Orange Money, PayPal, ou BankCard");
            }
            Payment payment = paymentService.createPayment(
                    request.getUserId(),
                    request.getDeclarationId(),
                    request.getTypeImpot(),
                    request.getAmount(),
                    request.getMethod()
            );
            // Include dueDate in the response
            Map<String, Object> paymentResponse = Map.of(
                "id", payment.getId(),
                "typeImpot", payment.getTypeImpot(),
                "paymentAmount", payment.getPaymentAmount(),
                "methodePaiement", payment.getMethodePaiement(),
                "status", payment.getStatus(),
                "dateCreation", payment.getDateCreation(),
                "dateValidation", payment.getDateValidation(),
                "declaration", Map.of(
                    "id", payment.getDeclaration().getId(),
                    "dueDate", payment.getDeclaration().getDeadlineDate()
                )
            );
            return ResponseEntity.ok(new Response("Paiement créé avec succès", true, paymentResponse));
        } catch (Exception e) {
            logger.error("Payment creation failed: {}", e.getMessage());
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        }
    }

    @PutMapping("/payments/{paymentId}/status")
    public ResponseEntity<?> updatePaymentStatus(@PathVariable String paymentId,
                                                 @RequestBody StatusUpdateRequest request) {
        logger.info("Received payment status update request for paymentId: {}", paymentId);
        try {
            Payment payment = paymentService.updatePaymentStatus(paymentId, request.getStatus(), request.getAgent());
            Map<String, Object> paymentResponse = Map.of(
                "id", payment.getId(),
                "typeImpot", payment.getTypeImpot(),
                "paymentAmount", payment.getPaymentAmount(),
                "methodePaiement", payment.getMethodePaiement(),
                "status", payment.getStatus(),
                "dateCreation", payment.getDateCreation(),
                "dateValidation", payment.getDateValidation(),
                "declaration", Map.of(
                    "id", payment.getDeclaration().getId(),
                    "dueDate", payment.getDeclaration().getDeadlineDate()
                )
            );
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
                .map(payment -> Map.of(
                    "id", payment.getId(),
                    "typeImpot", payment.getTypeImpot(),
                    "paymentAmount", payment.getPaymentAmount(),
                    "methodePaiement", payment.getMethodePaiement(),
                    "status", payment.getStatus(),
                    "dateCreation", payment.getDateCreation(),
                    "dateValidation", payment.getDateValidation(),
                    "declaration", Map.of(
                        "id", payment.getDeclaration().getId(),
                        "dueDate", payment.getDeclaration().getDeadlineDate()
                    )
                ))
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

    // DTOs internes
    @Data
    static class PaymentRequest {
        private Long userId;
        private Integer declarationId;
        private String typeImpot;
        private Double amount;
        private String method;

        public boolean isValidPaymentMethod(String method) {
            return "Airtel Money".equals(method) || "MVola".equals(method) || "Orange Money".equals(method) ||
                   "PayPal".equals(method) || "BankCard".equals(method);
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

    private boolean isValidPaymentMethod(String method) {
        return new PaymentRequest().isValidPaymentMethod(method);
    }
}