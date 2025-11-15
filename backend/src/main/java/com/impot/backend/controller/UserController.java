package com.impot.backend.controller;

import com.impot.backend.model.User;
import com.impot.backend.repository.UserRepository;
import lombok.Data;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * UserController - COMPLET AVEC CORS CONFIGURÉ
 */
@RestController
@RequestMapping("/api/users")
@CrossOrigin(
    origins = "*", 
    allowedHeaders = "*", 
    methods = {
        RequestMethod.GET, 
        RequestMethod.POST, 
        RequestMethod.PUT, 
        RequestMethod.PATCH, 
        RequestMethod.DELETE, 
        RequestMethod.OPTIONS
    },
    maxAge = 3600
)
public class UserController {

    private static final Logger logger = LoggerFactory.getLogger(UserController.class);
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private PasswordEncoder passwordEncoder;

    // ==================== GET ENDPOINTS ====================

    @GetMapping("")
    public ResponseEntity<?> getAllUsers(
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        logger.info("GET /api/users - Récupérer tous les utilisateurs");
        
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                return ResponseEntity.status(401).body(
                    new ApiResponse(false, "Token manquant ou invalide", null));
            }
            
            String token = authHeader.substring(7);
            User requestingUser = userRepository.findByToken(token)
                    .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
            
            logger.info("Admin/User {} accède à la liste des utilisateurs", requestingUser.getId());
            
            List<User> users = userRepository.findAll();
            List<UserDTO> userDTOs = users.stream()
                    .map(this::convertToDTO)
                    .collect(Collectors.toList());
            
            return ResponseEntity.ok(new ApiResponse(true, "Utilisateurs récupérés", userDTOs));
            
        } catch (Exception e) {
            logger.error("Erreur GET /api/users: {}", e.getMessage(), e);
            return ResponseEntity.status(500).body(
                new ApiResponse(false, "Erreur serveur: " + e.getMessage(), null));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getUserById(
            @PathVariable Long id,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        logger.info("GET /api/users/{} - Récupérer utilisateur par ID", id);
        
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                logger.warn("❌ Token manquant pour GET /api/users/{}", id);
                return ResponseEntity.status(401).body(
                    new ApiResponse(false, "Non autorisé - Token manquant", null));
            }
            
            String token = authHeader.substring(7);
            User requestingUser = userRepository.findByToken(token)
                    .orElseThrow(() -> new RuntimeException("Utilisateur authentifié non trouvé"));
            
            // Vérifier les permissions
            if (!requestingUser.isAdmin() && !requestingUser.getId().equals(id)) {
                logger.warn("❌ User {} tente d'accéder aux données de user {}", requestingUser.getId(), id);
                return ResponseEntity.status(403).body(
                    new ApiResponse(false, "Accès interdit - Vous ne pouvez accéder qu'à vos propres données", null));
            }
            
            User user = userRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
            
            logger.info("✅ Utilisateur {} récupéré par {}", id, requestingUser.getId());
            return ResponseEntity.ok(new ApiResponse(true, "Utilisateur trouvé", convertToDTO(user)));
            
        } catch (RuntimeException e) {
            logger.error("❌ Erreur GET /api/users/{}: {}", id, e.getMessage());
            return ResponseEntity.status(404).body(
                new ApiResponse(false, e.getMessage(), null));
        } catch (Exception e) {
            logger.error("❌ Erreur serveur GET /api/users/{}: {}", id, e.getMessage(), e);
            return ResponseEntity.status(500).body(
                new ApiResponse(false, "Erreur serveur", null));
        }
    }

    // ==================== POST ENDPOINT ====================

    @PostMapping("")
    public ResponseEntity<?> createUser(
            @RequestBody CreateUserRequest request,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        logger.info("POST /api/users - Créer utilisateur: {}", request.getEmail());
        
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                return ResponseEntity.status(401).body(
                    new ApiResponse(false, "Non autorisé", null));
            }
            
            String token = authHeader.substring(7);
            User admin = userRepository.findByToken(token)
                    .orElseThrow(() -> new RuntimeException("Admin non trouvé"));
            
            if (!admin.isAdmin()) {
                return ResponseEntity.status(403).body(
                    new ApiResponse(false, "Seul un admin peut créer des utilisateurs", null));
            }
            
            // Vérifier l'unicité
            if (userRepository.existsByEmail(request.getEmail())) {
                return ResponseEntity.badRequest().body(
                    new ApiResponse(false, "Email déjà utilisé", null));
            }
            if (userRepository.existsByNif(request.getNif())) {
                return ResponseEntity.badRequest().body(
                    new ApiResponse(false, "NIF déjà utilisé", null));
            }
            
            User user = new User();
            user.setNom(request.getNom());
            user.setPrenoms(request.getPrenoms());
            user.setNif(request.getNif());
            user.setEmail(request.getEmail());
            user.setTelephone(request.getTelephone());
            user.setStatut(request.getStatut() != null ? request.getStatut() : "Actif");
            user.setPassword(passwordEncoder.encode(request.getPassword() != null ? 
                request.getPassword() : "Default123!"));
            user.setIsAdmin(false);
            user.setIsVerified(true);
            user.setBalance(0.0);
            user.setToken(UUID.randomUUID().toString());
            
            User saved = userRepository.save(user);
            logger.info("Utilisateur créé: {}", saved.getId());
            
            return ResponseEntity.status(HttpStatus.CREATED).body(
                new ApiResponse(true, "Utilisateur créé avec succès", convertToDTO(saved)));
            
        } catch (Exception e) {
            logger.error("Erreur POST /api/users: {}", e.getMessage(), e);
            return ResponseEntity.status(500).body(
                new ApiResponse(false, "Erreur: " + e.getMessage(), null));
        }
    }

    // ==================== PUT ENDPOINT ====================

    @PutMapping("/{id}")
    public ResponseEntity<?> updateUserFull(
            @PathVariable Long id,
            @RequestBody UpdateUserRequest request,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        logger.info("PUT /api/users/{} - Remplacer complètement utilisateur", id);
        
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                return ResponseEntity.status(401).body(
                    new ApiResponse(false, "Non autorisé", null));
            }
            
            String token = authHeader.substring(7);
            User admin = userRepository.findByToken(token)
                    .orElseThrow(() -> new RuntimeException("Admin non trouvé"));
            
            if (!admin.isAdmin()) {
                return ResponseEntity.status(403).body(
                    new ApiResponse(false, "Non autorisé", null));
            }
            
            User user = userRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
            
            // Vérifier l'unicité du NIF si modifié
            if (request.getNif() != null && !request.getNif().equals(user.getNif())) {
                if (userRepository.existsByNif(request.getNif())) {
                    return ResponseEntity.badRequest().body(
                        new ApiResponse(false, "Ce NIF est déjà utilisé", null));
                }
                user.setNif(request.getNif());
            }
            
            if (request.getNom() != null) user.setNom(request.getNom());
            if (request.getPrenoms() != null) user.setPrenoms(request.getPrenoms());
            if (request.getEmail() != null) user.setEmail(request.getEmail());
            if (request.getTelephone() != null) user.setTelephone(request.getTelephone());
            if (request.getStatut() != null) user.setStatut(request.getStatut());
            
            User updated = userRepository.save(user);
            logger.info("Utilisateur {} mis à jour (PUT)", id);
            
            return ResponseEntity.ok(new ApiResponse(true, "Utilisateur mis à jour", convertToDTO(updated)));
            
        } catch (Exception e) {
            logger.error("Erreur PUT /api/users/{}: {}", id, e.getMessage(), e);
            return ResponseEntity.status(500).body(
                new ApiResponse(false, "Erreur: " + e.getMessage(), null));
        }
    }

    // ==================== PATCH ENDPOINT ====================

    @PatchMapping("/{id}")
    public ResponseEntity<?> updateUserPartial(
            @PathVariable Long id,
            @RequestBody UpdateUserRequest request,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        logger.info("PATCH /api/users/{} - Mise à jour partielle utilisateur", id);
        
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                return ResponseEntity.status(401).body(
                    new ApiResponse(false, "Non autorisé", null));
            }
            
            String token = authHeader.substring(7);
            User admin = userRepository.findByToken(token)
                    .orElseThrow(() -> new RuntimeException("Admin non trouvé"));
            
            if (!admin.isAdmin()) {
                return ResponseEntity.status(403).body(
                    new ApiResponse(false, "Non autorisé", null));
            }
            
            User user = userRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
            
            // Mise à jour partielle - uniquement les champs fournis
            if (request.getNif() != null && !request.getNif().isEmpty()) {
                if (!request.getNif().equals(user.getNif()) && userRepository.existsByNif(request.getNif())) {
                    return ResponseEntity.badRequest().body(
                        new ApiResponse(false, "Ce NIF est déjà utilisé", null));
                }
                user.setNif(request.getNif());
            }
            
            if (request.getNom() != null && !request.getNom().isEmpty()) user.setNom(request.getNom());
            if (request.getPrenoms() != null && !request.getPrenoms().isEmpty()) user.setPrenoms(request.getPrenoms());
            if (request.getEmail() != null && !request.getEmail().isEmpty()) user.setEmail(request.getEmail());
            if (request.getTelephone() != null && !request.getTelephone().isEmpty()) user.setTelephone(request.getTelephone());
            if (request.getStatut() != null && !request.getStatut().isEmpty()) user.setStatut(request.getStatut());
            
            User updated = userRepository.save(user);
            logger.info("Utilisateur {} mis à jour (PATCH)", id);
            
            return ResponseEntity.ok(new ApiResponse(true, "Utilisateur mis à jour", convertToDTO(updated)));
            
        } catch (Exception e) {
            logger.error("Erreur PATCH /api/users/{}: {}", id, e.getMessage(), e);
            return ResponseEntity.status(500).body(
                new ApiResponse(false, "Erreur: " + e.getMessage(), null));
        }
    }

    // ==================== DELETE ENDPOINT ====================

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteUser(
            @PathVariable Long id,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        logger.info("DELETE /api/users/{} - Supprimer utilisateur", id);
        
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                return ResponseEntity.status(401).body(
                    new ApiResponse(false, "Non autorisé", null));
            }
            
            String token = authHeader.substring(7);
            User admin = userRepository.findByToken(token)
                    .orElseThrow(() -> new RuntimeException("Admin non trouvé"));
            
            if (!admin.isAdmin()) {
                return ResponseEntity.status(403).body(
                    new ApiResponse(false, "Seul un admin peut supprimer", null));
            }
            
            if (admin.getId().equals(id)) {
                return ResponseEntity.badRequest().body(
                    new ApiResponse(false, "Vous ne pouvez pas vous supprimer", null));
            }
            
            User user = userRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
            
            userRepository.delete(user);
            logger.info("Utilisateur {} supprimé", id);
            
            return ResponseEntity.ok(new ApiResponse(true, "Utilisateur supprimé", null));
            
        } catch (Exception e) {
            logger.error("Erreur DELETE /api/users/{}: {}", id, e.getMessage(), e);
            return ResponseEntity.status(500).body(
                new ApiResponse(false, "Erreur: " + e.getMessage(), null));
        }
    }

    // ==================== BALANCE ENDPOINT ====================

    @PostMapping("/{id}/balance")
    public ResponseEntity<?> updateBalance(
            @PathVariable Long id,
            @RequestBody BalanceRequest request,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        logger.info("POST /api/users/{}/balance - Mettre à jour solde", id);
        
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                return ResponseEntity.status(401).body(
                    new ApiResponse(false, "Non autorisé", null));
            }
            
            String token = authHeader.substring(7);
            User admin = userRepository.findByToken(token)
                    .orElseThrow(() -> new RuntimeException("Admin non trouvé"));
            
            if (!admin.isAdmin()) {
                return ResponseEntity.status(403).body(
                    new ApiResponse(false, "Non autorisé", null));
            }
            
            User user = userRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
            
            Double currentBalance = user.getBalance() != null ? user.getBalance() : 0.0;
            Double newBalance = currentBalance;
            
            if ("add".equals(request.getAction())) {
                newBalance = currentBalance + request.getAmount();
            } else if ("subtract".equals(request.getAction())) {
                if (currentBalance < request.getAmount()) {
                    return ResponseEntity.badRequest().body(
                        new ApiResponse(false, "Solde insuffisant", null));
                }
                newBalance = currentBalance - request.getAmount();
            } else {
                return ResponseEntity.badRequest().body(
                    new ApiResponse(false, "Action invalide", null));
            }
            
            user.setBalance(newBalance);
            userRepository.save(user);
            
            logger.info("Solde utilisateur {} mis à jour: {} -> {}", id, currentBalance, newBalance);
            
            return ResponseEntity.ok(new ApiResponse(true, "Solde mis à jour", convertToDTO(user)));
            
        } catch (Exception e) {
            logger.error("Erreur mise à jour solde: {}", e.getMessage(), e);
            return ResponseEntity.status(500).body(
                new ApiResponse(false, "Erreur: " + e.getMessage(), null));
        }
    }

    // ==================== HELPER METHODS ====================

    private UserDTO convertToDTO(User user) {
        return new UserDTO(
            user.getId(),
            user.getNom(),
            user.getPrenoms(),
            user.getNif(),
            user.getEmail(),
            user.getTelephone(),
            user.isAdmin(),
            user.isVerified(),
            user.getBalance(),
            user.getStatut()
        );
    }

    // ==================== DTO CLASSES ====================

    @Data
    static class UserDTO {
        private Long id;
        private String nom;
        private String prenoms;
        private String nif;
        private String email;
        private String telephone;
        private boolean isAdmin;
        private boolean isVerified;
        private Double balance;
        private String statut;

        public UserDTO(Long id, String nom, String prenoms, String nif, String email, String telephone,
                      boolean isAdmin, boolean isVerified, Double balance, String statut) {
            this.id = id;
            this.nom = nom;
            this.prenoms = prenoms;
            this.nif = nif;
            this.email = email;
            this.telephone = telephone;
            this.isAdmin = isAdmin;
            this.isVerified = isVerified;
            this.balance = balance;
            this.statut = statut;
        }
    }

    @Data
    static class CreateUserRequest {
        private String nom;
        private String prenoms;
        private String nif;
        private String email;
        private String telephone;
        private String statut;
        private String password;
    }

    @Data
    static class UpdateUserRequest {
        private String nom;
        private String prenoms;
        private String nif;
        private String email;
        private String telephone;
        private String statut;
    }

    @Data
    static class BalanceRequest {
        private Double amount;
        private String action; // "add" ou "subtract"
    }

    @Data
    static class ApiResponse {
        private boolean success;
        private String message;
        private Object data;

        public ApiResponse(boolean success, String message, Object data) {
            this.success = success;
            this.message = message;
            this.data = data;
        }
    }
}