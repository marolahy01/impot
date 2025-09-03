package com.impot.backend.controller;

import com.impot.backend.model.User;
import com.impot.backend.repository.UserRepository;

import lombok.Data;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class UserController {

    private static final Logger logger = LoggerFactory.getLogger(UserController.class);
    private final UserRepository userRepository;

    public UserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers(@RequestHeader("Authorization") String authHeader) {
        logger.info("Received request for all users");
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                throw new IllegalArgumentException("Token manquant ou invalide");
            }
            List<User> users = userRepository.findAll();
            return ResponseEntity.ok(new Response("Utilisateurs récupérés", true, users));
        } catch (Exception e) {
            logger.error("Failed to retrieve users: {}", e.getMessage());
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        }
    }

    @GetMapping("/users/{userId}")
    public ResponseEntity<?> getUserById(@PathVariable Long userId, @RequestHeader("Authorization") String authHeader) {
        logger.info("Received request for user with ID: {}", userId);
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                throw new IllegalArgumentException("Token manquant ou invalide");
            }
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new IllegalArgumentException("Utilisateur non trouvé"));
            return ResponseEntity.ok(new Response("Utilisateur récupéré", true, user));
        } catch (Exception e) {
            logger.error("Failed to retrieve user {}: {}", userId, e.getMessage());
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        }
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