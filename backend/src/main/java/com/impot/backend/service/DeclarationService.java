package com.impot.backend.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.impot.backend.model.Declaration;
import com.impot.backend.model.User;
import com.impot.backend.repository.DeclarationRepository;
import com.impot.backend.repository.UserRepository;
import lombok.Data;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class DeclarationService {

    private static final Logger logger = LoggerFactory.getLogger(DeclarationService.class);
    
    private final DeclarationRepository declarationRepository;
    private final UserRepository userRepository;
    private final ObjectMapper objectMapper;
    private final NotificationService notificationService;

    public DeclarationService(DeclarationRepository declarationRepository, 
                            UserRepository userRepository, 
                            ObjectMapper objectMapper,
                            NotificationService notificationService) {
        this.declarationRepository = declarationRepository;
        this.userRepository = userRepository;
        this.objectMapper = objectMapper;
        this.notificationService = notificationService;
        logger.info("DeclarationService initialized successfully");
    }

    @Transactional
    public Declaration createDeclaration(DeclarationRequest request, String token) throws JsonProcessingException {
        logger.info("Creating new declaration for user with token");
        
        User user = userRepository.findByToken(token)
                .orElseThrow(() -> {
                    logger.error("User not found for token");
                    return new IllegalArgumentException("Utilisateur non trouvé");
                });
        
        Declaration declaration = new Declaration();
        declaration.setId(generateDeclarationId());
        declaration.setContribuable(user.getNom() + " " + user.getPrenoms());
        declaration.setNif(user.getNif());
        declaration.setTypeImpot(request.getDeclarationType());
        declaration.setPeriode(request.getPeriode());
        declaration.setMontant(calculateTax(request));
        declaration.setDateSoumission(LocalDate.now());
        declaration.setStatus("en_attente");
        declaration.setAgent("Système");
        declaration.setIncomes(request.getIncomes() != null ? objectMapper.writeValueAsString(request.getIncomes()) : "{}");
        declaration.setDeductions(request.getDeductions() != null ? objectMapper.writeValueAsString(request.getDeductions()) : "{}");
        declaration.setDescription(request.getDescription());
        declaration.setCreatedAt(LocalDateTime.now());
        declaration.setUpdatedAt(LocalDateTime.now());
        declaration.setDeadlineDate(LocalDate.now().plusDays(30));
        declaration.setUser(user);

        Declaration savedDeclaration = declarationRepository.save(declaration);
        logger.info("Declaration {} created successfully", savedDeclaration.getId());
        
        // Envoyer notification de soumission
        try {
            notificationService.notifyDeclarationSubmitted(savedDeclaration);
            logger.info("Submission notification sent for declaration {}", savedDeclaration.getId());
        } catch (Exception e) {
            logger.error("Failed to send submission notification: {}", e.getMessage());
        }

        return savedDeclaration;
    }

    @Transactional
    public Declaration saveDraft(DeclarationRequest request, String token) throws JsonProcessingException {
        logger.info("Saving draft declaration");
        
        User user = userRepository.findByToken(token)
                .orElseThrow(() -> {
                    logger.error("User not found for token");
                    return new IllegalArgumentException("Utilisateur non trouvé");
                });
        
        Declaration declaration = new Declaration();
        declaration.setId(generateDeclarationId());
        declaration.setContribuable(user.getNom() + " " + user.getPrenoms());
        declaration.setNif(user.getNif());
        declaration.setTypeImpot(request.getDeclarationType());
        declaration.setPeriode(request.getPeriode());
        declaration.setMontant(calculateTax(request));
        declaration.setDateSoumission(LocalDate.now());
        declaration.setStatus("brouillon");
        declaration.setAgent("Système");
        declaration.setIncomes(request.getIncomes() != null ? objectMapper.writeValueAsString(request.getIncomes()) : "{}");
        declaration.setDeductions(request.getDeductions() != null ? objectMapper.writeValueAsString(request.getDeductions()) : "{}");
        declaration.setDescription(request.getDescription());
        declaration.setCreatedAt(LocalDateTime.now());
        declaration.setUpdatedAt(LocalDateTime.now());
        declaration.setDeadlineDate(LocalDate.now().plusDays(30));
        declaration.setUser(user);

        Declaration savedDeclaration = declarationRepository.save(declaration);
        logger.info("Draft declaration {} saved successfully", savedDeclaration.getId());
        
        return savedDeclaration;
    }

    public Declaration getDeclaration(Integer id, String token) {
        logger.info("Fetching declaration with ID: {}", id);
        
        User user = userRepository.findByToken(token)
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur non trouvé"));
        
        Declaration declaration = declarationRepository.findById(id)
                .orElseThrow(() -> {
                    logger.error("Declaration {} not found", id);
                    return new IllegalArgumentException("Déclaration non trouvée");
                });
        
        if (!user.isAdmin() && !declaration.getUser().getId().equals(user.getId())) {
            logger.error("User {} attempted to access declaration {} without permission", user.getId(), id);
            throw new IllegalArgumentException("Accès non autorisé");
        }
        
        return declaration;
    }

    public List<Declaration> getUserDeclarations(String token) {
        logger.info("Fetching declarations for user");
        
        User user = userRepository.findByToken(token)
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur non trouvé"));
        
        List<Declaration> declarations = declarationRepository.findByUserId(user.getId());
        logger.info("Found {} declarations for user {}", declarations.size(), user.getId());
        
        return declarations;
    }

    public List<Declaration> getFilteredDeclarations(String status, String typeImpot, String periode, String search) {
        logger.info("Fetching filtered declarations: status={}, type={}, periode={}, search={}", 
                   status, typeImpot, periode, search);
        
        return declarationRepository.findFilteredDeclarations(status, typeImpot, periode, search);
    }

    @Transactional
    public Declaration updateDeclarationStatus(Integer id, String status, String token, String reason) {
        logger.info("Updating declaration {} status to {}", id, status);
        
        User user = userRepository.findByToken(token)
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur non trouvé"));
        
        if (!user.isAdmin()) {
            logger.error("User {} is not admin, cannot update status", user.getId());
            throw new IllegalArgumentException("Accès admin requis");
        }
        
        Declaration declaration = declarationRepository.findById(id)
                .orElseThrow(() -> {
                    logger.error("Declaration {} not found", id);
                    return new IllegalArgumentException("Déclaration non trouvée");
                });
        
        String oldStatus = declaration.getStatus();
        declaration.setStatus(status);
        declaration.setAgent(user.getNom() + " " + user.getPrenoms());
        declaration.setUpdatedAt(LocalDateTime.now());
        
        Declaration savedDeclaration = declarationRepository.save(declaration);
        logger.info("Declaration {} status updated from {} to {}", id, oldStatus, status);
        
        // Envoyer notifications selon le statut
        try {
            switch (status) {
                case "validee":
                    notificationService.notifyDeclarationValidated(savedDeclaration);
                    logger.info("Validation notification sent for declaration {}", id);
                    break;
                case "rejetee":
                    notificationService.notifyDeclarationRejected(savedDeclaration, 
                        reason != null ? reason : "Informations incomplètes ou incorrectes");
                    logger.info("Rejection notification sent for declaration {}", id);
                    break;
                case "en_revision":
                    notificationService.notifyDeclarationUnderReview(savedDeclaration);
                    logger.info("Under review notification sent for declaration {}", id);
                    break;
                default:
                    logger.debug("No notification sent for status: {}", status);
            }
        } catch (Exception e) {
            logger.error("Failed to send status update notification: {}", e.getMessage());
        }
        
        return savedDeclaration;
    }

    @Transactional
    public Declaration createAdminDeclaration(AdminDeclarationRequest request, String token) throws JsonProcessingException {
        logger.info("Creating admin declaration for NIF: {}", request.getNif());
        
        User user = userRepository.findByToken(token)
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur non trouvé"));
        
        if (!user.isAdmin()) {
            logger.error("User {} is not admin, cannot create admin declaration", user.getId());
            throw new IllegalArgumentException("Accès admin requis");
        }

        User targetUser = userRepository.findByNif(request.getNif())
                .orElseThrow(() -> {
                    logger.error("Target user with NIF {} not found", request.getNif());
                    return new IllegalArgumentException("Utilisateur avec ce NIF non trouvé");
                });

        Declaration declaration = new Declaration();
        declaration.setId(generateDeclarationId());
        declaration.setContribuable(request.getContribuable());
        declaration.setNif(request.getNif());
        declaration.setTypeImpot(request.getTypeImpot());
        declaration.setPeriode(request.getPeriode());
        declaration.setMontant(request.getMontant());
        declaration.setDateSoumission(LocalDate.now());
        declaration.setStatus("en_attente");
        declaration.setAgent(user.getNom() + " " + user.getPrenoms());
        declaration.setIncomes(objectMapper.writeValueAsString(List.of()));
        declaration.setDeductions(objectMapper.writeValueAsString(List.of()));
        declaration.setDescription(request.getDescription());
        declaration.setCreatedAt(LocalDateTime.now());
        declaration.setUpdatedAt(LocalDateTime.now());
        declaration.setDeadlineDate(LocalDate.now().plusDays(30));
        declaration.setUser(targetUser);

        Declaration savedDeclaration = declarationRepository.save(declaration);
        logger.info("Admin declaration {} created successfully", savedDeclaration.getId());
        
        // Notification de soumission
        try {
            notificationService.notifyDeclarationSubmitted(savedDeclaration);
        } catch (Exception e) {
            logger.error("Failed to send submission notification: {}", e.getMessage());
        }

        return savedDeclaration;
    }

    public String exportDeclarations(String format, String status, String typeImpot, String periode, String search) {
        logger.info("Exporting declarations in {} format", format);
        
        List<Declaration> declarations = getFilteredDeclarations(status, typeImpot, periode, search);
        
        return "Export in " + format + " format for " + declarations.size() + " declarations";
    }

    private double calculateTax(DeclarationRequest request) {
        double totalIncome = request.getIncomes() != null ? request.getIncomes().stream()
                .mapToDouble(item -> item.getAmount() != null ? item.getAmount() : 0.0)
                .sum() : 0.0;
        
        double totalDeductions = request.getDeductions() != null ? request.getDeductions().stream()
                .mapToDouble(item -> item.getAmount() != null ? item.getAmount() : 0.0)
                .sum() : 0.0;
        
        double taxableIncome = Math.max(0, totalIncome - totalDeductions);

        // Calcul selon le type d'impôt
        String declarationType = request.getDeclarationType();
        double tax = 0.0;

        switch (declarationType) {
            case "IR":
            case "IRSA":
                if (taxableIncome > 1000000) {
                    tax = taxableIncome * 0.30;
                } else if (taxableIncome > 500000) {
                    tax = taxableIncome * 0.25;
                } else if (taxableIncome > 250000) {
                    tax = taxableIncome * 0.20;
                } else if (taxableIncome > 100000) {
                    tax = taxableIncome * 0.15;
                } else {
                    tax = taxableIncome * 0.10;
                }
                break;
            case "IS":
                tax = taxableIncome * 0.20;
                break;
            case "TVA":
                tax = taxableIncome * 0.20;
                break;
            case "IRCM":
                tax = taxableIncome * 0.15;
                break;
            default:
                tax = taxableIncome * 0.15;
        }

        logger.debug("Calculated tax: {} for taxable income: {}", tax, taxableIncome);
        return tax;
    }

    private Integer generateDeclarationId() {
        List<Declaration> allDeclarations = declarationRepository.findAll();
        return allDeclarations.isEmpty() ? 1 : allDeclarations.size() + 1;
    }

    @Data
    public static class DeclarationRequest {
        private String declarationType;
        private String periode;
        private String trimestre;
        private String mois;
        private List<IncomeItem> incomes;
        private List<DeductionItem> deductions;
        private String description;

        public String getDeclarationType() { return declarationType; }
        public void setDeclarationType(String declarationType) { this.declarationType = declarationType; }
        public String getPeriode() { return periode; }
        public void setPeriode(String periode) { this.periode = periode; }
        public String getTrimestre() { return trimestre; }
        public void setTrimestre(String trimestre) { this.trimestre = trimestre; }
        public String getMois() { return mois; }
        public void setMois(String mois) { this.mois = mois; }
        public List<IncomeItem> getIncomes() { return incomes; }
        public void setIncomes(List<IncomeItem> incomes) { this.incomes = incomes; }
        public List<DeductionItem> getDeductions() { return deductions; }
        public void setDeductions(List<DeductionItem> deductions) { this.deductions = deductions; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
    }

    @Data
    public static class IncomeItem {
        private String type;
        private Double amount;
        private String description;

        public String getType() { return type; }
        public void setType(String type) { this.type = type; }
        public Double getAmount() { return amount; }
        public void setAmount(Double amount) { this.amount = amount; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
    }

    @Data
    public static class DeductionItem {
        private String type;
        private Double amount;
        private String description;

        public String getType() { return type; }
        public void setType(String type) { this.type = type; }
        public Double getAmount() { return amount; }
        public void setAmount(Double amount) { this.amount = amount; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
    }

    @Data
    public static class AdminDeclarationRequest {
        private String contribuable;
        private String nif;
        private String typeImpot;
        private String periode;
        private Double montant;
        private String description;

        public String getContribuable() { return contribuable; }
        public void setContribuable(String contribuable) { this.contribuable = contribuable; }
        public String getNif() { return nif; }
        public void setNif(String nif) { this.nif = nif; }
        public String getTypeImpot() { return typeImpot; }
        public void setTypeImpot(String typeImpot) { this.typeImpot = typeImpot; }
        public String getPeriode() { return periode; }
        public void setPeriode(String periode) { this.periode = periode; }
        public Double getMontant() { return montant; }
        public void setMontant(Double montant) { this.montant = montant; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
    }
}