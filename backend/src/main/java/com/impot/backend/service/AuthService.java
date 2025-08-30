package com.impot.backend.service;

import com.impot.backend.model.User;
import com.impot.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.UUID;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final RestTemplate restTemplate;

    @Value("${recaptcha.secret.key}")
    private String recaptchaSecretKey;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, RestTemplate restTemplate) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.restTemplate = restTemplate;
    }

    public void verifyRecaptcha(String recaptchaToken) {
        String url = "https://www.google.com/recaptcha/api/siteverify?secret=" + recaptchaSecretKey + "&response=" + recaptchaToken;
        String response = restTemplate.postForObject(url, null, String.class);
        if (response == null || !response.contains("\"success\": true")) {
            throw new IllegalArgumentException("Échec de la vérification reCAPTCHA");
        }
    }

    public void registerUser(User user) {
        if (userRepository.existsByEmail(user.getEmail())) {
            throw new IllegalArgumentException("Cet email est déjà utilisé");
        }
        if (userRepository.existsByNif(user.getNif())) {
            throw new IllegalArgumentException("Ce NIF est déjà utilisé");
        }
        if (userRepository.existsByCin(user.getCin())) {
            throw new IllegalArgumentException("Ce CIN est déjà utilisé");
        }
        user.setIsAdmin(false); // Ensure only non-admin accounts can be created
        user.setIsVerified(false); // New users are not verified by default
        user.setToken(UUID.randomUUID().toString());
        userRepository.save(user);
    }

    public static class LoginResponse {
        private String token;
        private boolean isVerified;
        private String userType;

        public LoginResponse(String token, boolean isVerified, String userType) {
            this.token = token;
            this.isVerified = isVerified;
            this.userType = userType;
        }

        public String getToken() { return token; }
        public void setToken(String token) { this.token = token; }
        public boolean getIsVerified() { return isVerified; }
        public void setIsVerified(boolean isVerified) { this.isVerified = isVerified; }
        public String getUserType() { return userType; }
        public void setUserType(String userType) { this.userType = userType; }
    }

    public LoginResponse loginUser(String identifier, String password, boolean isAdmin) {
        System.out.println("Attempting login with identifier: " + identifier + ", isAdmin: " + isAdmin);
        User user = userRepository.findByEmailOrNif(identifier, identifier)
                .orElseThrow(() -> {
                    System.out.println("User not found for identifier: " + identifier);
                    return new IllegalArgumentException("Utilisateur non trouvé");
                });
        System.out.println("User found: " + user.getEmail() + ", isAdmin: " + user.isAdmin());
        if (user.isAdmin() != isAdmin) {
            throw new IllegalArgumentException(isAdmin ? "Compte non administrateur" : "Compte administrateur requis");
        }
        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new IllegalArgumentException("Mot de passe incorrect");
        }
        String token = UUID.randomUUID().toString();
        user.setToken(token);
        userRepository.save(user);
        return new LoginResponse(token, user.isVerified(), user.isAdmin() ? "admin" : "client");
    }

    public void initiatePasswordReset(String identifier) {
        User user = userRepository.findByEmailOrNif(identifier, identifier)
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur non trouvé"));
        if (user.isAdmin()) {
            throw new IllegalArgumentException("Les comptes administrateurs ne peuvent pas réinitialiser leur mot de passe via ce système");
        }
        System.out.println("Password reset initiated for: " + user.getEmail());
    }

    public void updatePassword(String identifier, String newPassword) {
        User user = userRepository.findByEmailOrNif(identifier, identifier)
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur non trouvé"));
        if (user.isAdmin()) {
            throw new IllegalArgumentException("Les comptes administrateurs ne peuvent pas réinitialiser leur mot de passe via ce système");
        }
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
    }

    public User validateToken(String token, boolean isAdmin) {
        User user = userRepository.findByToken(token)
                .orElseThrow(() -> new IllegalArgumentException("Token invalide"));
        if (user.isAdmin() != isAdmin) {
            throw new IllegalArgumentException(isAdmin ? "Token non admin" : "Token admin requis");
        }
        return user;
    }
}