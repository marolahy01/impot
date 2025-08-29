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
        userRepository.save(user);
    }

    public String loginUser(String identifier, String password, boolean isAdmin) {
        User user = userRepository.findByEmailOrNif(identifier, identifier)
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur non trouvé"));
        if (user.isAdmin() != isAdmin) {
            throw new IllegalArgumentException(isAdmin ? "Compte non administrateur" : "Compte administrateur requis");
        }
        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new IllegalArgumentException("Mot de passe incorrect");
        }
        return UUID.randomUUID().toString(); // Replace with JWT in production
    }

    public void initiatePasswordReset(String identifier) {
        User user = userRepository.findByEmailOrNif(identifier, identifier)
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur non trouvé"));
        // Simulate sending reset link (e.g., via email). In production, implement email service.
        System.out.println("Password reset initiated for: " + user.getEmail());
    }

    public void updatePassword(String identifier, String newPassword) {
        User user = userRepository.findByEmailOrNif(identifier, identifier)
                .orElseThrow(() -> new IllegalArgumentException("Utilisateur non trouvé"));
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
    }
}