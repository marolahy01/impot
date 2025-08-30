package com.impot.backend.controller;

import com.impot.backend.model.User;
import com.impot.backend.service.AuthService;
import com.impot.backend.service.AuthService.LoginResponse;
import jakarta.validation.Valid;
import lombok.Data;
import lombok.EqualsAndHashCode;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    
    private final AuthService authService;
    private final PasswordEncoder passwordEncoder;

    public AuthController(AuthService authService, PasswordEncoder passwordEncoder) {
        this.authService = authService;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping("/user/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request) {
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
            authService.registerUser(user);
            return ResponseEntity.ok(new Response("Compte créé avec succès", true));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        }
    }

    @PostMapping("/user/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        try {
            authService.verifyRecaptcha(request.getRecaptchaToken());
            LoginResponse loginResponse = authService.loginUser(request.getIdentifier(), request.getPassword(), false);
            return ResponseEntity.ok(new ResponseData("Connexion réussie", true, loginResponse));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        }
    }

    @PostMapping("/admin/login")
    public ResponseEntity<?> adminLogin(@Valid @RequestBody LoginRequest request) {
        try {
            authService.verifyRecaptcha(request.getRecaptchaToken());
            LoginResponse loginResponse = authService.loginUser(request.getIdentifier(), request.getPassword(), true);
            return ResponseEntity.ok(new ResponseData("Connexion admin réussie", true, loginResponse));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        }
    }

    @PostMapping("/user/reset-password")
    public ResponseEntity<?> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        try {
            authService.verifyRecaptcha(request.getRecaptchaToken());
            authService.initiatePasswordReset(request.getIdentifier());
            return ResponseEntity.ok(new Response("Demande de réinitialisation envoyée", true));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        }
    }

    @PostMapping("/user/new-password")
    public ResponseEntity<?> newPassword(@Valid @RequestBody NewPasswordRequest request) {
        try {
            authService.updatePassword(request.getIdentifier(), request.getNewPassword());
            return ResponseEntity.ok(new Response("Mot de passe réinitialisé avec succès", true));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        }
    }

    @GetMapping("/client/validate")
    public ResponseEntity<?> validateClient(@RequestHeader("Authorization") String authHeader) {
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                throw new IllegalArgumentException("Token manquant ou invalide");
            }
            String token = authHeader.substring(7);
            User user = authService.validateToken(token, false);
            return ResponseEntity.ok(new ResponseData("Token valide", true, new LoginResponse(token, user.isVerified(), "client")));
        } catch (Exception e) {
            return ResponseEntity.status(401).body(new Response(e.getMessage(), false));
        }
    }

    @GetMapping("/admin/validate")
    public ResponseEntity<?> validateAdmin(@RequestHeader("Authorization") String authHeader) {
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                throw new IllegalArgumentException("Token manquant ou invalide");
            }
            String token = authHeader.substring(7);
            User user = authService.validateToken(token, true);
            return ResponseEntity.ok(new ResponseData("Token admin valide", true, new LoginResponse(token, user.isVerified(), "admin")));
        } catch (Exception e) {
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