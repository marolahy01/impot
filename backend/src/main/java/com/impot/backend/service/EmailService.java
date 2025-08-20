package com.impot.backend.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    @Async
    public void sendVerificationEmail(String email, String code) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(email);
            message.setSubject("Activation de votre compte - Direction Générale des Impôts");
            message.setText(
                "Bonjour,\n\n" +
                "Votre code d'activation est: " + code + "\n\n" +
                "Ce code expire dans 15 minutes.\n\n" +
                "Direction Générale des Impôts - Madagascar\n" +
                "Centre Fiscal A"
            );
            message.setFrom("rmarolahyjeanruffin@gmail.com");
            
            mailSender.send(message);
            log.info("Email de vérification envoyé à: {}", email);
        } catch (Exception e) {
            log.error("Erreur lors de l'envoi de l'email de vérification: {}", e.getMessage());
        }
    }

    @Async
    public void sendPasswordResetEmail(String email, String code) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(email);
            message.setSubject("Réinitialisation de mot de passe - Direction Générale des Impôts");
            message.setText(
                "Bonjour,\n\n" +
                "Votre code de réinitialisation est: " + code + "\n\n" +
                "Ce code expire dans 15 minutes.\n\n" +
                "Si vous n'avez pas demandé cette réinitialisation, ignorez ce message.\n\n" +
                "Direction Générale des Impôts - Madagascar\n" +
                "Centre Fiscal A"
            );
            message.setFrom("rmarolahyjeanruffin@gmail.com");
            
            mailSender.send(message);
            log.info("Email de réinitialisation envoyé à: {}", email);
        } catch (Exception e) {
            log.error("Erreur lors de l'envoi de l'email de réinitialisation: {}", e.getMessage());
        }
    }
}