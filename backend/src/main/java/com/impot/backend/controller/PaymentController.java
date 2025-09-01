package com.impot.backend.controller;

import com.impot.backend.model.Payment;
import com.impot.backend.model.User;
import com.impot.backend.service.PaymentService;
import lombok.Data;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private static final Logger logger = LoggerFactory.getLogger(PaymentController.class);
    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @PostMapping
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
            return ResponseEntity.ok(new Response("Paiement créé avec succès", true, payment));
        } catch (Exception e) {
            logger.error("Payment creation failed: {}", e.getMessage());
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        }
    }

    @PutMapping("/{paymentId}/status")
    public ResponseEntity<?> updatePaymentStatus(@PathVariable String paymentId,
                                                 @RequestBody StatusUpdateRequest request) {
        logger.info("Received payment status update request for paymentId: {}", paymentId);
        try {
            Payment payment = paymentService.updatePaymentStatus(paymentId, request.getStatus(), request.getAgent());
            return ResponseEntity.ok(new Response("Statut du paiement mis à jour", true, payment));
        } catch (Exception e) {
            logger.error("Payment status update failed: {}", e.getMessage());
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        }
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getUserPayments(@PathVariable Long userId) {
        logger.info("Received request for payments of user: {}", userId);
        try {
            List<Payment> payments = paymentService.getUserPayments(userId);
            return ResponseEntity.ok(new Response("Paiements récupérés", true, payments));
        } catch (Exception e) {
            logger.error("Failed to retrieve payments: {}", e.getMessage());
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        }
    }

    @PostMapping("/balance")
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

    @GetMapping("/admin/stats")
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