package com.impot.backend.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.impot.backend.model.Declaration;
import com.impot.backend.model.User;
import com.impot.backend.repository.DeclarationRepository;
import com.impot.backend.repository.UserRepository;
import lombok.Data;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class DeclarationService {

    private final DeclarationRepository declarationRepository;
    private final UserRepository userRepository;
    private final ObjectMapper objectMapper;

    public DeclarationService(DeclarationRepository declarationRepository, UserRepository userRepository, ObjectMapper objectMapper) {
        this.declarationRepository = declarationRepository;
        this.userRepository = userRepository;
        this.objectMapper = objectMapper;
    }

    public Declaration createDeclaration(DeclarationRequest request, String token) throws JsonProcessingException {
        User user = userRepository.findByToken(token)
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur non trouvé"));
        
        Declaration declaration = new Declaration();
        declaration.setId(generateDeclarationId());
        declaration.setContribuable(user.getNom() + " " + user.getPrenoms());
        declaration.setNif(user.getNif());
        declaration.setTypeImpot(request.getDeclarationType());
        declaration.setPeriode(request.getPeriode());
        declaration.setMontant(calculateTax(request));
        declaration.setDateSoumission(LocalDate.now());
        declaration.setStatus("en_attente");
        declaration.setAgent("System");
        declaration.setIncomes(request.getIncomes() != null ? objectMapper.writeValueAsString(request.getIncomes()) : "{}");
        declaration.setDeductions(request.getDeductions() != null ? objectMapper.writeValueAsString(request.getDeductions()) : "{}");
        declaration.setDescription(request.getDescription());
        declaration.setCreatedAt(LocalDateTime.now());
        declaration.setUpdatedAt(LocalDateTime.now());
        declaration.setDeadlineDate(LocalDate.now().plusDays(30));
        declaration.setUser(user);

        return declarationRepository.save(declaration);
    }

    public Declaration saveDraft(DeclarationRequest request, String token) throws JsonProcessingException {
        User user = userRepository.findByToken(token)
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur non trouvé"));
        
        Declaration declaration = new Declaration();
        declaration.setId(generateDeclarationId());
        declaration.setContribuable(user.getNom() + " " + user.getPrenoms());
        declaration.setNif(user.getNif());
        declaration.setTypeImpot(request.getDeclarationType());
        declaration.setPeriode(request.getPeriode());
        declaration.setMontant(calculateTax(request));
        declaration.setDateSoumission(LocalDate.now());
        declaration.setStatus("brouillon");
        declaration.setAgent("System");
        declaration.setIncomes(request.getIncomes() != null ? objectMapper.writeValueAsString(request.getIncomes()) : "{}");
        declaration.setDeductions(request.getDeductions() != null ? objectMapper.writeValueAsString(request.getDeductions()) : "{}");
        declaration.setDescription(request.getDescription());
        declaration.setCreatedAt(LocalDateTime.now());
        declaration.setUpdatedAt(LocalDateTime.now());
        declaration.setDeadlineDate(LocalDate.now().plusDays(30));
        declaration.setUser(user);

        return declarationRepository.save(declaration);
    }

    public Declaration getDeclaration(Integer id, String token) {
        User user = userRepository.findByToken(token)
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur non trouvé"));
        Declaration declaration = declarationRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Déclaration non trouvée"));
        
        if (!user.isAdmin() && !declaration.getUser().getId().equals(user.getId())) {
            throw new IllegalArgumentException("Accès non autorisé");
        }
        return declaration;
    }

    public List<Declaration> getUserDeclarations(String token) {
        User user = userRepository.findByToken(token)
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur non trouvé"));
        return declarationRepository.findByUserId(user.getId());
    }

    public List<Declaration> getFilteredDeclarations(String status, String typeImpot, String periode, String search) {
        return declarationRepository.findFilteredDeclarations(status, typeImpot, periode, search);
    }

    public Declaration updateDeclarationStatus(Integer id, String status, String token) {
        User user = userRepository.findByToken(token)
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur non trouvé"));
        if (!user.isAdmin()) {
            throw new IllegalArgumentException("Accès admin requis");
        }
        Declaration declaration = declarationRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Déclaration non trouvée"));
        declaration.setStatus(status);
        declaration.setAgent(user.getNom() + " " + user.getPrenoms());
        declaration.setUpdatedAt(LocalDateTime.now());
        return declarationRepository.save(declaration);
    }

    public Declaration createAdminDeclaration(AdminDeclarationRequest request, String token) throws JsonProcessingException {
        User user = userRepository.findByToken(token)
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur non trouvé"));
        if (!user.isAdmin()) {
            throw new IllegalArgumentException("Accès admin requis");
        }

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
        declaration.setUser(userRepository.findByNif(request.getNif())
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur non trouvé")));

        return declarationRepository.save(declaration);
    }

    public String exportDeclarations(String format, String status, String typeImpot, String periode, String search) {
        List<Declaration> declarations = getFilteredDeclarations(status, typeImpot, periode, search);
        // Placeholder for export logic (PDF/Excel)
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

        if (taxableIncome > 50000) {
            return taxableIncome * 0.3;
        } else if (taxableIncome > 25000) {
            return taxableIncome * 0.2;
        } else if (taxableIncome > 10000) {
            return taxableIncome * 0.15;
        } else {
            return taxableIncome * 0.1;
        }
    }

    private Integer generateDeclarationId() {
        // Simple ID generation; in production, use a more robust method
        return declarationRepository.findAll().size() + 1;
    }

    @Data
    public static class DeclarationRequest {
        private String declarationType;
        private String periode;
        private List<IncomeItem> incomes;
        private List<DeductionItem> deductions;
        private String description;

        public String getDeclarationType() { return declarationType; }
        public void setDeclarationType(String declarationType) { this.declarationType = declarationType; }
        public String getPeriode() { return periode; }
        public void setPeriode(String periode) { this.periode = periode; }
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