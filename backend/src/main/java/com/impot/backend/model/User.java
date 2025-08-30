package com.impot.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Entity
@Table(name = "users")
@Data
@EqualsAndHashCode(callSuper = false)
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nom;
    private String prenoms;
    private String nif;
    private String cin;
    private String email;
    private String telephone;
    private String region;
    private String district;
    private String password;
    private boolean isAdmin;
    private boolean isVerified; // Added for verification status
    private String token; // Added for token validation

    // Explicit setters to resolve undefined method errors
    public void setIsAdmin(boolean isAdmin) {
        this.isAdmin = isAdmin;
    }

    public void setIsVerified(boolean isVerified) {
        this.isVerified = isVerified;
    }

    public void setToken(String token) {
        this.token = token;
    }
}