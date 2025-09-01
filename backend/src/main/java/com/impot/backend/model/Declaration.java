package com.impot.backend.model;

import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "declarations")
public class Declaration {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "contribuable")
    private String contribuable;

    @Column(name = "nif")
    private String nif;

    @Column(name = "type_impot")
    private String typeImpot;

    @Column(name = "periode")
    private String periode;

    @Column(name = "montant")
    private Double montant;

    @Column(name = "date_soumission")
    private LocalDate dateSoumission;

    @Column(name = "status")
    private String status;

    @Column(name = "agent")
    private String agent;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "incomes", columnDefinition = "jsonb")
    private String incomes;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "deductions", columnDefinition = "jsonb")
    private String deductions;

    @Column(name = "description")
    private String description;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Column(name = "deadline_date")
    private LocalDate deadlineDate;

    @ManyToOne
    @JoinColumn(name = "user_id", referencedColumnName = "id")
    private User user;

    // Getters and Setters
    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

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

    public LocalDate getDateSoumission() { return dateSoumission; }
    public void setDateSoumission(LocalDate dateSoumission) { this.dateSoumission = dateSoumission; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getAgent() { return agent; }
    public void setAgent(String agent) { this.agent = agent; }

    public String getIncomes() { return incomes; }
    public void setIncomes(String incomes) { this.incomes = incomes; }

    public String getDeductions() { return deductions; }
    public void setDeductions(String deductions) { this.deductions = deductions; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    public LocalDate getDeadlineDate() { return deadlineDate; }
    public void setDeadlineDate(LocalDate deadlineDate) { this.deadlineDate = deadlineDate; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
}