package com.impot.backend.controller;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.impot.backend.model.Declaration;
import com.impot.backend.service.DeclarationService;
import com.impot.backend.service.DeclarationService.DeclarationRequest;
import com.impot.backend.service.DeclarationService.AdminDeclarationRequest;
import lombok.Data;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/declarations")
public class DeclarationController {

    private static final Logger logger = LoggerFactory.getLogger(DeclarationController.class);
    private final DeclarationService declarationService;

    public DeclarationController(DeclarationService declarationService) {
        this.declarationService = declarationService;
    }

    @PostMapping("/create")
    public ResponseEntity<?> createDeclaration(@RequestBody DeclarationRequest request, @RequestHeader("Authorization") String authHeader) {
        logger.info("Received declaration creation request");
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                throw new IllegalArgumentException("Token manquant ou invalide");
            }
            String token = authHeader.substring(7);
            logger.debug("Processing declaration creation with token: {}", token);
            Declaration declaration = declarationService.createDeclaration(request, token);
            logger.info("Declaration created successfully: {}", declaration.getId());
            return ResponseEntity.ok(new Response("Déclaration créée avec succès", true, declaration));
        } catch (JsonProcessingException e) {
            logger.error("Failed to process declaration: {}", e.getMessage());
            return ResponseEntity.badRequest().body(new Response("Erreur de traitement des données", false));
        } catch (Exception e) {
            logger.error("Declaration creation failed: {}", e.getMessage());
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        }
    }

    @PostMapping("/save-draft")
    public ResponseEntity<?> saveDraft(@RequestBody DeclarationRequest request, @RequestHeader("Authorization") String authHeader) {
        logger.info("Received draft save request");
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                throw new IllegalArgumentException("Token manquant ou invalide");
            }
            String token = authHeader.substring(7);
            logger.debug("Saving draft with token: {}", token);
            Declaration declaration = declarationService.saveDraft(request, token);
            logger.info("Draft saved successfully: {}", declaration.getId());
            return ResponseEntity.ok(new Response("Brouillon sauvegardé avec succès", true, declaration));
        } catch (JsonProcessingException e) {
            logger.error("Failed to process draft: {}", e.getMessage());
            return ResponseEntity.badRequest().body(new Response("Erreur de traitement des données", false));
        } catch (Exception e) {
            logger.error("Draft save failed: {}", e.getMessage());
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getDeclaration(@PathVariable Integer id, @RequestHeader("Authorization") String authHeader) {
        logger.info("Received request to get declaration: {}", id);
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                throw new IllegalArgumentException("Token manquant ou invalide");
            }
            String token = authHeader.substring(7);
            logger.debug("Fetching declaration with token: {}", token);
            Declaration declaration = declarationService.getDeclaration(id, token);
            return ResponseEntity.ok(new Response("Déclaration récupérée", true, declaration));
        } catch (Exception e) {
            logger.error("Failed to get declaration: {}", e.getMessage());
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        }
    }

    @GetMapping("/user")
    public ResponseEntity<?> getUserDeclarations(@RequestHeader("Authorization") String authHeader) {
        logger.info("Received request to get user declarations");
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                throw new IllegalArgumentException("Token manquant ou invalide");
            }
            String token = authHeader.substring(7);
            logger.debug("Fetching user declarations with token: {}", token);
            List<Declaration> declarations = declarationService.getUserDeclarations(token);
            return ResponseEntity.ok(new Response("Déclarations récupérées", true, declarations));
        } catch (Exception e) {
            logger.error("Failed to get user declarations: {}", e.getMessage());
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        }
    }

    @GetMapping("/admin/list")
    public ResponseEntity<?> getFilteredDeclarations(
            @RequestParam(defaultValue = "all") String status,
            @RequestParam(defaultValue = "all") String typeImpot,
            @RequestParam(defaultValue = "all") String periode,
            @RequestParam(defaultValue = "") String search,
            @RequestHeader("Authorization") String authHeader) {
        logger.info("Received request to get filtered declarations");
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                throw new IllegalArgumentException("Token manquant ou invalide");
            }
            String token = authHeader.substring(7);
            logger.debug("Fetching filtered declarations with token: {}", token);
            List<Declaration> declarations = declarationService.getFilteredDeclarations(status, typeImpot, periode, search);
            return ResponseEntity.ok(new Response("Déclarations récupérées", true, declarations));
        } catch (Exception e) {
            logger.error("Failed to get filtered declarations: {}", e.getMessage());
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        }
    }

    @PostMapping("/admin/update-status/{id}")
    public ResponseEntity<?> updateDeclarationStatus(@PathVariable Integer id, @RequestBody StatusUpdateRequest request, @RequestHeader("Authorization") String authHeader) {
        logger.info("Received request to update declaration status: {}", id);
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                throw new IllegalArgumentException("Token manquant ou invalide");
            }
            String token = authHeader.substring(7);
            logger.debug("Updating declaration status with token: {}", token);
            Declaration declaration = declarationService.updateDeclarationStatus(id, request.getStatus(), token);
            return ResponseEntity.ok(new Response("Statut mis à jour", true, declaration));
        } catch (Exception e) {
            logger.error("Failed to update declaration status: {}", e.getMessage());
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        }
    }

    @PostMapping("/admin/create")
    public ResponseEntity<?> createAdminDeclaration(@RequestBody AdminDeclarationRequest request, @RequestHeader("Authorization") String authHeader) {
        logger.info("Received admin declaration creation request");
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                throw new IllegalArgumentException("Token manquant ou invalide");
            }
            String token = authHeader.substring(7);
            logger.debug("Creating admin declaration with token: {}", token);
            Declaration declaration = declarationService.createAdminDeclaration(request, token);
            logger.info("Admin declaration created successfully: {}", declaration.getId());
            return ResponseEntity.ok(new Response("Déclaration créée avec succès", true, declaration));
        } catch (JsonProcessingException e) {
            logger.error("Failed to process admin declaration: {}", e.getMessage());
            return ResponseEntity.badRequest().body(new Response("Erreur de traitement des données", false));
        } catch (Exception e) {
            logger.error("Admin declaration creation failed: {}", e.getMessage());
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        }
    }

    @GetMapping("/admin/export")
    public ResponseEntity<?> exportDeclarations(
            @RequestParam(defaultValue = "pdf") String format,
            @RequestParam(defaultValue = "all") String status,
            @RequestParam(defaultValue = "all") String typeImpot,
            @RequestParam(defaultValue = "all") String periode,
            @RequestParam(defaultValue = "") String search,
            @RequestHeader("Authorization") String authHeader) {
        logger.info("Received request to export declarations in {} format", format);
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                throw new IllegalArgumentException("Token manquant ou invalide");
            }
            String token = authHeader.substring(7);
            logger.debug("Exporting declarations with token: {}", token);
            String result = declarationService.exportDeclarations(format, status, typeImpot, periode, search);
            return ResponseEntity.ok(new Response("Export réussi", true, result));
        } catch (Exception e) {
            logger.error("Failed to export declarations: {}", e.getMessage());
            return ResponseEntity.badRequest().body(new Response(e.getMessage(), false));
        }
    }

    @Data
    static class Response {
        private String message;
        private boolean success;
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

    @Data
    static class StatusUpdateRequest {
        private String status;

        public String getStatus() {
            return status;
        }

        public void setStatus(String status) {
            this.status = status;
        }
    }
}