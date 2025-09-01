package com.impot.backend.controller;

import com.impot.backend.model.User;
import com.impot.backend.service.AuthService;
import com.impot.backend.service.AuthService.LoginResponse;
import jakarta.validation.Valid;
import lombok.Data;
import lombok.EqualsAndHashCode;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    
    private static final Logger logger = LoggerFactory.getLogger(AuthController.class);
    private final AuthService authService;
    private final PasswordEncoder passwordEncoder;

    public AuthController(AuthService authService, PasswordEncoder passwordEncoder) {
        this.authService = authService;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping("/user/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request) {
        logger.info("Received registration request: {}", request);
        try {
            authService.verifyRecaptcha(request.getRecaptchaToken());
            User user = new User();
            user.setNom(request.getNom());
            user.setPrenoms(request.getPrenoms());
            user.setNif(request.getNif());
            user.setCin(request.getCin());
            user.setEmail(request.getEmail());
            user.setTelephone(request.getTelephone());
            user.setRegion(request.getRegion());
            user.setDistrict(request.getDistrict());
            user.setPassword(passwordEncoder.encode(request.getPassword()));
            user.setIsAdmin(false);
            logger.info("Setting is_verified to true for user: {}", request.getEmail());
            user.setIsVerified(true); // Explicitly set is_verified to true
            authService.registerUser(user);
            logger.info("User registered successfully: {}, is_verified: {}", request.getEmail(), user.isVerified());
            return ResponseEntity.ok(new Response("Compte créé avec succès", true));
        } catch (Exception e) {
            logger.error("Registration failed for email: {}, error: {}", request.getEmail(), e.getMessage());
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        }
    }

    @PostMapping("/user/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        logger.info("Received login request for identifier: {}", request.getIdentifier());
        try {
            authService.verifyRecaptcha(request.getRecaptchaToken());
            LoginResponse loginResponse = authService.loginUser(request.getIdentifier(), request.getPassword(), false);
            logger.info("User login successful: {}, userId: {}", request.getIdentifier(), loginResponse.getUserId());
            
            // Créer une réponse avec toutes les données nécessaires
            Map<String, Object> responseData = new HashMap<>();
            responseData.put("token", loginResponse.getToken());
            responseData.put("userType", loginResponse.getUserType());
            responseData.put("isVerified", loginResponse.getIsVerified());
            responseData.put("userId", loginResponse.getUserId());
            responseData.put("id", loginResponse.getId());
            responseData.put("userData", loginResponse.getUserData());
            
            return ResponseEntity.ok(new ResponseData("Connexion réussie", true, responseData));
        } catch (Exception e) {
            logger.error("Login failed for identifier: {}, error: {}", request.getIdentifier(), e.getMessage());
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        }
    }

    @PostMapping("/admin/login")
    public ResponseEntity<?> adminLogin(@Valid @RequestBody LoginRequest request) {
        logger.info("Received admin login request for identifier: {}", request.getIdentifier());
        try {
            authService.verifyRecaptcha(request.getRecaptchaToken());
            LoginResponse loginResponse = authService.loginUser(request.getIdentifier(), request.getPassword(), true);
            logger.info("Admin login successful: {}, userId: {}", request.getIdentifier(), loginResponse.getUserId());
            
            // Créer une réponse avec toutes les données nécessaires
            Map<String, Object> responseData = new HashMap<>();
            responseData.put("token", loginResponse.getToken());
            responseData.put("userType", loginResponse.getUserType());
            responseData.put("isVerified", loginResponse.getIsVerified());
            responseData.put("userId", loginResponse.getUserId());
            responseData.put("id", loginResponse.getId());
            responseData.put("userData", loginResponse.getUserData());
            
            return ResponseEntity.ok(new ResponseData("Connexion admin réussie", true, responseData));
        } catch (Exception e) {
            logger.error("Admin login failed for identifier: {}, error: {}", request.getIdentifier(), e.getMessage());
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        }
    }

    @PostMapping("/user/reset-password")
    public ResponseEntity<?> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        logger.info("Received password reset request for identifier: {}", request.getIdentifier());
        try {
            authService.verifyRecaptcha(request.getRecaptchaToken());
            authService.initiatePasswordReset(request.getIdentifier());
            logger.info("Password reset initiated for: {}", request.getIdentifier());
            return ResponseEntity.ok(new Response("Demande de réinitialisation envoyée", true));
        } catch (Exception e) {
            logger.error("Password reset failed for identifier: {}, error: {}", request.getIdentifier(), e.getMessage());
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        }
    }

    @PostMapping("/user/new-password")
    public ResponseEntity<?> newPassword(@Valid @RequestBody NewPasswordRequest request) {
        logger.info("Received new password request for identifier: {}", request.getIdentifier());
        try {
            authService.updatePassword(request.getIdentifier(), request.getNewPassword());
            logger.info("Password updated successfully for: {}", request.getIdentifier());
            return ResponseEntity.ok(new Response("Mot de passe réinitialisé avec succès", true));
        } catch (Exception e) {
            logger.error("Password update failed for identifier: {}, error: {}", request.getIdentifier(), e.getMessage());
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        }
    }

    @GetMapping("/client/validate")
    public ResponseEntity<?> validateClient(@RequestHeader("Authorization") String authHeader) {
        logger.info("Received client token validation request");
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                throw new IllegalArgumentException("Token manquant ou invalide");
            }
            String token = authHeader.substring(7);
            User user = authService.validateToken(token, false);
            logger.info("Client token validated for user: {}, is_verified: {}, userId: {}", 
                       user.getEmail(), user.isVerified(), user.getId());
            
            // Créer une réponse avec toutes les données nécessaires
            Map<String, Object> responseData = new HashMap<>();
            responseData.put("token", token);
            responseData.put("userType", "client");
            responseData.put("isVerified", user.isVerified());
            responseData.put("userId", user.getId());
            responseData.put("id", user.getId());
            
            Map<String, Object> userData = new HashMap<>();
            userData.put("id", user.getId());
            userData.put("userId", user.getId());
            userData.put("nom", user.getNom());
            userData.put("prenoms", user.getPrenoms());
            userData.put("email", user.getEmail());
            userData.put("nif", user.getNif());
            userData.put("balance", user.getBalance());
            userData.put("isAdmin", user.isAdmin());
            userData.put("isVerified", user.isVerified());
            responseData.put("userData", userData);
            
            return ResponseEntity.ok(new ResponseData("Token valide", true, responseData));
        } catch (Exception e) {
            logger.error("Client token validation failed: {}", e.getMessage());
            return ResponseEntity.status(401).body(new Response(e.getMessage(), false));
        }
    }

    @GetMapping("/admin/validate")
    public ResponseEntity<?> validateAdmin(@RequestHeader("Authorization") String authHeader) {
        logger.info("Received admin token validation request");
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                throw new IllegalArgumentException("Token manquant ou invalide");
            }
            String token = authHeader.substring(7);
            User user = authService.validateToken(token, true);
            logger.info("Admin token validated for user: {}, is_verified: {}, userId: {}", 
                       user.getEmail(), user.isVerified(), user.getId());
            
            // Créer une réponse avec toutes les données nécessaires
            Map<String, Object> responseData = new HashMap<>();
            responseData.put("token", token);
            responseData.put("userType", "admin");
            responseData.put("isVerified", user.isVerified());
            responseData.put("userId", user.getId());
            responseData.put("id", user.getId());
            
            Map<String, Object> userData = new HashMap<>();
            userData.put("id", user.getId());
            userData.put("userId", user.getId());
            userData.put("nom", user.getNom());
            userData.put("prenoms", user.getPrenoms());
            userData.put("email", user.getEmail());
            userData.put("nif", user.getNif());
            userData.put("balance", user.getBalance());
            userData.put("isAdmin", user.isAdmin());
            userData.put("isVerified", user.isVerified());
            responseData.put("userData", userData);
            
            return ResponseEntity.ok(new ResponseData("Token admin valide", true, responseData));
        } catch (Exception e) {
            logger.error("Admin token validation failed: {}", e.getMessage());
            return ResponseEntity.status(401).body(new Response(e.getMessage(), false));
        }
    }

    @Data
    @EqualsAndHashCode(callSuper = false)
    static class RegisterRequest {
        private String nom;
        private String prenoms;
        private String nif;
        private String cin;
        private String email;
        private String telephone;
        private String region;
        private String district;
        private String password;
        private String recaptchaToken;
    }

    @Data
    @EqualsAndHashCode(callSuper = false)
    static class LoginRequest {
        private String identifier;
        private String password;
        private String recaptchaToken;
    }

    @Data
    @EqualsAndHashCode(callSuper = false)
    static class ResetPasswordRequest {
        private String identifier;
        private String recaptchaToken;
    }

    @Data
    @EqualsAndHashCode(callSuper = false)
    static class NewPasswordRequest {
        private String identifier;
        private String newPassword;
    }

    @Data
    @EqualsAndHashCode(callSuper = false)
    static class Response {
        private String message;
        private boolean success;

        public Response(String message, boolean success) {
            this.message = message;
            this.success = success;
        }
    }

    @Data
    @EqualsAndHashCode(callSuper = false)
    static class ResponseData extends Response {
        private Object data;

        public ResponseData(String message, boolean success, Object data) {
            super(message, success);
            this.data = data;
        }
    }
}