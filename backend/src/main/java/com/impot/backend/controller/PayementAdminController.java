package com.impot.backend.controller;

import com.impot.backend.model.Payment;
import com.impot.backend.model.User;
import com.impot.backend.service.AuthService;
import com.impot.backend.service.PaymentService;
import lombok.Data;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/payments")
public class PayementAdminController {

    private static final Logger logger = LoggerFactory.getLogger(PayementAdminController.class);
    private final PaymentService paymentService;
    private final AuthService authService;

    public PayementAdminController(PaymentService paymentService, AuthService authService) {
        this.paymentService = paymentService;
        this.authService = authService;
    }

    @GetMapping
    public ResponseEntity<?> getAllPayments(
            @RequestParam(defaultValue = "all") String status,
            @RequestParam(defaultValue = "") String search,
            @RequestHeader("Authorization") String authHeader) {
        logger.info("Received admin request for all payments with status: {}, search: {}", status, search);
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                throw new IllegalArgumentException("Token manquant ou invalide");
            }
            List<Payment> payments = paymentService.getPaymentsByStatus(status.isEmpty() ? "all" : status);
            return ResponseEntity.ok(new Response("Paiements récupérés", true, payments));
        } catch (Exception e) {
            logger.error("Failed to retrieve payments: {}", e.getMessage());
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        }
    }

    @PostMapping("/balance")
    public ResponseEntity<?> updateUserBalance(@RequestBody BalanceUpdateRequest request,
                                               @RequestHeader("Authorization") String authHeader) {
        logger.info("Received admin balance update request for user: {}", request.getUserId());
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                throw new IllegalArgumentException("Token manquant ou invalide");
            }
            
            String token = authHeader.substring(7);
            User admin = authService.validateToken(token, true);
            
            User user = paymentService.updateUserBalance(
                    request.getUserId(),
                    request.getAmount(),
                    request.getAction(),
                    admin.getEmail(),
                    request.getPassword()
            );
            return ResponseEntity.ok(new Response("Solde mis à jour par l'admin", true, user));
        } catch (IllegalArgumentException e) {
            logger.error("Balance update failed with validation error: {}", e.getMessage());
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        } catch (Exception e) {
            logger.error("Balance update failed with unexpected error: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().body(new Response("Erreur lors de la mise à jour du solde: " + e.getMessage(), false));
        }
    }

    @GetMapping("/stats")
    public ResponseEntity<?> getPaymentStats(@RequestHeader("Authorization") String authHeader) {
        logger.info("Received admin payment stats request");
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                throw new IllegalArgumentException("Token manquant ou invalide");
            }
            Map<String, Object> stats = paymentService.getPaymentStats();
            return ResponseEntity.ok(new Response("Statistiques récupérées", true, stats));
        } catch (Exception e) {
            logger.error("Failed to retrieve payment stats: {}", e.getMessage());
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        }
    }

    @Data
    static class BalanceUpdateRequest {
        private Long userId;
        private Double amount;
        private String action; // "add" pour crédit, "subtract" pour débit
        private String reason; // Raison de l'ajustement
        private String password; // Admin password for validation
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