package com.impot.backend.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "paiements")
public class Payment {

    @Id
    @Column(name = "id")
    private String id;

    @Column(name = "contribuable")
    private String contribuable;

    @Column(name = "nif")
    private String nif;

    @Column(name = "type_impot")
    private String typeImpot;

    @Column(name = "methode_paiement")
    private String methodePaiement;

    @Column(name = "reference")
    private String reference;

    @Column(name = "payment_amount")
    private Double paymentAmount;

    @Column(name = "date_creation")
    private LocalDateTime dateCreation;

    @Column(name = "date_validation")
    private LocalDateTime dateValidation;

    @Column(name = "status")
    private String status;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @ManyToOne
    @JoinColumn(name = "declaration_id", referencedColumnName = "id")
    private Declaration declaration;

    @ManyToOne
    @JoinColumn(name = "user_id", referencedColumnName = "id")
    private User user;

    // Getters et Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getContribuable() { return contribuable; }
    public void setContribuable(String contribuable) { this.contribuable = contribuable; }

    public String getNif() { return nif; }
    public void setNif(String nif) { this.nif = nif; }

    public String getTypeImpot() { return typeImpot; }
    public void setTypeImpot(String typeImpot) { this.typeImpot = typeImpot; }

    public String getMethodePaiement() { return methodePaiement; }
    public void setMethodePaiement(String methodePaiement) { this.methodePaiement = methodePaiement; }

    public String getReference() { return reference; }
    public void setReference(String reference) { this.reference = reference; }

    public Double getPaymentAmount() { return paymentAmount; }
    public void setPaymentAmount(Double paymentAmount) { this.paymentAmount = paymentAmount; }

    public LocalDateTime getDateCreation() { return dateCreation; }
    public void setDateCreation(LocalDateTime dateCreation) { this.dateCreation = dateCreation; }

    public LocalDateTime getDateValidation() { return dateValidation; }
    public void setDateValidation(LocalDateTime dateValidation) { this.dateValidation = dateValidation; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    public Declaration getDeclaration() { return declaration; }
    public void setDeclaration(Declaration declaration) { this.declaration = declaration; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
}
