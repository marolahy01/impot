package com.impot.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

public class AuthDTO {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LoginRequest {
        @NotBlank(message = "Email ou NIF requis")
        private String identifier;

        @NotBlank(message = "Mot de passe requis")
        private String password;

        @JsonProperty("recaptcha_response")
        private String recaptchaResponse;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RegisterRequest {
        @NotBlank(message = "Nom requis")
        private String nom;

        @NotBlank(message = "NIF requis")
        @Pattern(regexp = "^\\d{10}$", message = "NIF doit contenir exactement 10 chiffres")
        private String nif;

        @NotBlank(message = "Email requis")
        @Email(message = "Format email invalide")
        private String email;

        @NotBlank(message = "Téléphone requis")
        @Pattern(regexp = "^(032|033|034|038)\\d{7}$", message = "Numéro téléphone malgache invalide")
        private String telephone;

        @NotBlank(message = "Mot de passe requis")
        @Size(min = 8, message = "Mot de passe minimum 8 caractères")
        @Pattern(regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).*$", message = "Mot de passe doit contenir au moins une minuscule, une majuscule et un chiffre")
        private String password;

        @JsonProperty("recaptcha_response")
        private String recaptchaResponse;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ResetPasswordRequest {
        @NotBlank(message = "Email ou NIF requis")
        private String identifier;

        @JsonProperty("recaptcha_response")
        private String recaptchaResponse;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class VerifyCodeRequest {
        @NotBlank(message = "Code requis")
        @Pattern(regexp = "^\\d{6}$", message = "Code doit contenir 6 chiffres")
        private String code;

        @NotBlank(message = "Email requis")
        private String email;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class NewPasswordRequest {
        @NotBlank(message = "Token requis")
        private String token;

        @NotBlank(message = "Nouveau mot de passe requis")
        @Size(min = 8, message = "Mot de passe minimum 8 caractères")
        @Pattern(regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).*$", message = "Mot de passe doit contenir au moins une minuscule, une majuscule et un chiffre")
        private String newPassword;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    
    public static class AuthResponse {
        private String token;
        @Builder.Default
        private String type = "Bearer";
        private String email;
        private String nom;
        private String role;
        private boolean enabled;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ApiResponse {
        private boolean success;
        private String message;
        private Object data;
    }
}