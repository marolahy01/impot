package com.impot.backend.service;

import com.impot.backend.dto.AuthDTO;
import com.impot.backend.entity.Role;
import com.impot.backend.entity.User;
import com.impot.backend.entity.VerificationToken;
import com.impot.backend.repository.UserRepository;
import com.impot.backend.repository.VerificationTokenRepository;
import com.impot.backend.Util.JwtUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.Random;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final UserRepository userRepository;
    private final VerificationTokenRepository tokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;
    private final EmailService emailService;
    private final RecaptchaService recaptchaService;

    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[A-Za-z0-9+_.-]+@(.+)$");
    private static final Pattern NIF_PATTERN = Pattern.compile("^\\d{10}$");
    private static final Pattern PHONE_PATTERN = Pattern.compile("^(032|033|034|038)\\d{7}$");

    @Transactional
    public AuthDTO.ApiResponse register(AuthDTO.RegisterRequest request) {
        try {
            if (!recaptchaService.verifyRecaptcha(request.getRecaptchaResponse())) {
                return AuthDTO.ApiResponse.builder()
                        .success(false)
                        .message("Vérification reCAPTCHA échouée")
                        .build();
            }

            if (!isValidNIF(request.getNif())) {
                return AuthDTO.ApiResponse.builder()
                        .success(false)
                        .message("NIF invalide - doit contenir exactement 10 chiffres")
                        .build();
            }

            if (!isValidMalagasyPhone(request.getTelephone())) {
                return AuthDTO.ApiResponse.builder()
                        .success(false)
                        .message("Numéro téléphone invalide - format malgache requis (032/033/034/038)")
                        .build();
            }

            if (!EMAIL_PATTERN.matcher(request.getEmail()).matches()) {
                return AuthDTO.ApiResponse.builder()
                        .success(false)
                        .message("Email invalide")
                        .build();
            }

            if (userRepository.existsByEmail(request.getEmail())) {
                return AuthDTO.ApiResponse.builder()
                        .success(false)
                        .message("Email déjà utilisé")
                        .build();
            }

            if (userRepository.existsByNif(request.getNif())) {
                return AuthDTO.ApiResponse.builder()
                        .success(false)
                        .message("NIF déjà enregistré")
                        .build();
            }

            User user = User.builder()
                    .nom(request.getNom())
                    .email(request.getEmail())
                    .nif(request.getNif())
                    .telephone(request.getTelephone())
                    .password(request.getPassword() != null ? passwordEncoder.encode(request.getPassword()) : null)
                    .role(Role.USER)
                    .enabled(request.getPassword() == null ? false : true)
                    .build();

            userRepository.save(user);

            if (request.getPassword() == null) {
                String code = generateVerificationCode();
                VerificationToken token = VerificationToken.builder()
                        .token(code)
                        .email(request.getEmail())
                        .type(VerificationToken.TokenType.EMAIL_VERIFICATION)
                        .expiryDate(LocalDateTime.now().plusMinutes(15))
                        .build();
                tokenRepository.save(token);
                emailService.sendVerificationEmail(request.getEmail(), code);
            }

            return AuthDTO.ApiResponse.builder()
                    .success(true)
                    .message(request.getPassword() == null ? "Vérification email envoyée" : "Compte créé avec succès")
                    .data(user)
                    .build();

        } catch (Exception e) {
            log.error("Erreur lors de l'inscription: {}", e.getMessage());
            return AuthDTO.ApiResponse.builder()
                    .success(false)
                    .message("Erreur lors de l'inscription")
                    .build();
        }
    }

    @Transactional
    public AuthDTO.ApiResponse login(AuthDTO.LoginRequest request) {
        try {
            if (!recaptchaService.verifyRecaptcha(request.getRecaptchaResponse())) {
                return AuthDTO.ApiResponse.builder()
                        .success(false)
                        .message("Vérification reCAPTCHA échouée")
                        .build();
            }

            User user = userRepository.findByEmailOrNif(request.getIdentifier(), request.getIdentifier())
                    .orElseThrow(() -> new UsernameNotFoundException("Utilisateur non trouvé"));

            if (!EMAIL_PATTERN.matcher(request.getIdentifier()).matches() && !NIF_PATTERN.matcher(request.getIdentifier()).matches()) {
                return AuthDTO.ApiResponse.builder()
                        .success(false)
                        .message("Identifiant invalide")
                        .build();
            }

            if (user.getRole() != Role.USER) {
                return AuthDTO.ApiResponse.builder()
                        .success(false)
                        .message("Accès non autorisé pour les utilisateurs non-contribuables")
                        .build();
            }

            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            request.getIdentifier(),
                            request.getPassword()
                    )
            );

            if (!user.isEnabled()) {
                return AuthDTO.ApiResponse.builder()
                        .success(false)
                        .message("Compte non activé. Veuillez vérifier votre email.")
                        .build();
            }

            String jwtToken = jwtUtil.generateToken(user);

            return AuthDTO.ApiResponse.builder()
                    .success(true)
                    .message("Connexion réussie")
                    .data(AuthDTO.AuthResponse.builder()
                            .token(jwtToken)
                            .email(user.getEmail())
                            .nom(user.getNom())
                            .role(user.getRole().name())
                            .enabled(user.isEnabled())
                            .build())
                    .build();

        } catch (Exception e) {
            log.error("Erreur lors de la connexion: {}", e.getMessage());
            return AuthDTO.ApiResponse.builder()
                    .success(false)
                    .message("Email/NIF ou mot de passe incorrect")
                    .build();
        }
    }

    @Transactional
    public AuthDTO.ApiResponse adminLogin(AuthDTO.LoginRequest request) {
        try {
            if (!recaptchaService.verifyRecaptcha(request.getRecaptchaResponse())) {
                return AuthDTO.ApiResponse.builder()
                        .success(false)
                        .message("Vérification reCAPTCHA échouée")
                        .build();
            }

            User user = userRepository.findByEmailOrNif(request.getIdentifier(), request.getIdentifier())
                    .orElseThrow(() -> new UsernameNotFoundException("Utilisateur non trouvé"));

            if (!EMAIL_PATTERN.matcher(request.getIdentifier()).matches() && !NIF_PATTERN.matcher(request.getIdentifier()).matches()) {
                return AuthDTO.ApiResponse.builder()
                        .success(false)
                        .message("Identifiant invalide")
                        .build();
            }

            if (user.getRole() != Role.ADMIN) {
                return AuthDTO.ApiResponse.builder()
                        .success(false)
                        .message("Accès réservé aux administrateurs")
                        .build();
            }

            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            request.getIdentifier(),
                            request.getPassword()
                    )
            );

            if (!user.isEnabled()) {
                return AuthDTO.ApiResponse.builder()
                        .success(false)
                        .message("Compte non activé")
                        .build();
            }

            String jwtToken = jwtUtil.generateToken(user);

            return AuthDTO.ApiResponse.builder()
                    .success(true)
                    .message("Connexion administrateur réussie")
                    .data(AuthDTO.AuthResponse.builder()
                            .token(jwtToken)
                            .email(user.getEmail())
                            .nom(user.getNom())
                            .role(user.getRole().name())
                            .enabled(user.isEnabled())
                            .build())
                    .build();

        } catch (Exception e) {
            log.error("Erreur lors de la connexion administrateur: {}", e.getMessage());
            return AuthDTO.ApiResponse.builder()
                    .success(false)
                    .message("Email/NIF ou mot de passe incorrect")
                    .build();
        }
    }

    @Transactional
    public AuthDTO.ApiResponse resetPassword(AuthDTO.ResetPasswordRequest request) {
        try {
            if (!recaptchaService.verifyRecaptcha(request.getRecaptchaResponse())) {
                return AuthDTO.ApiResponse.builder()
                        .success(false)
                        .message("Vérification reCAPTCHA échouée")
                        .build();
            }

            if (!EMAIL_PATTERN.matcher(request.getIdentifier()).matches() && !NIF_PATTERN.matcher(request.getIdentifier()).matches()) {
                return AuthDTO.ApiResponse.builder()
                    .success(false)
                    .message("Identifiant invalide")
                    .build();
            }

            User user = userRepository.findByEmailOrNif(request.getIdentifier(), request.getIdentifier())
                    .orElseThrow(() -> new UsernameNotFoundException("Utilisateur non trouvé"));

            String code = generateVerificationCode();
            VerificationToken token = VerificationToken.builder()
                    .token(code)
                    .email(user.getEmail())
                    .type(VerificationToken.TokenType.PASSWORD_RESET)
                    .expiryDate(LocalDateTime.now().plusMinutes(15))
                    .build();

            tokenRepository.deleteByEmailAndType(user.getEmail(), VerificationToken.TokenType.PASSWORD_RESET);
            tokenRepository.save(token);
            emailService.sendPasswordResetEmail(user.getEmail(), code);

            return AuthDTO.ApiResponse.builder()
                    .success(true)
                    .message("Code de réinitialisation envoyé")
                    .build();

        } catch (Exception e) {
            log.error("Erreur lors de la demande de réinitialisation: {}", e.getMessage());
            return AuthDTO.ApiResponse.builder()
                    .success(false)
                    .message("Erreur lors de la demande")
                    .build();
        }
    }

    @Transactional
    public AuthDTO.ApiResponse verifyCode(AuthDTO.VerifyCodeRequest request) {
        try {
            Optional<VerificationToken> tokenOpt = tokenRepository
                    .findByTokenAndUsed(request.getCode(), false);

            if (tokenOpt.isEmpty()) {
                return AuthDTO.ApiResponse.builder()
                        .success(false)
                        .message("Code invalide")
                        .build();
            }

            VerificationToken token = tokenOpt.get();

            if (token.isExpired()) {
                return AuthDTO.ApiResponse.builder()
                        .success(false)
                        .message("Code expiré")
                        .build();
            }

            if (!token.getEmail().equals(request.getEmail())) {
                return AuthDTO.ApiResponse.builder()
                        .success(false)
                        .message("Code non associé à cet email")
                        .build();
            }

            User user = userRepository.findByEmail(request.getEmail())
                    .orElseThrow(() -> new UsernameNotFoundException("Utilisateur non trouvé"));

            if (token.getType() == VerificationToken.TokenType.EMAIL_VERIFICATION) {
                user.setEnabled(true);
                userRepository.save(user);
            }

            token.setUsed(true);
            tokenRepository.save(token);

            return AuthDTO.ApiResponse.builder()
                    .success(true)
                    .message("Code vérifié avec succès")
                    .data(token.getToken())
                    .build();

        } catch (Exception e) {
            log.error("Erreur lors de la vérification du code: {}", e.getMessage());
            return AuthDTO.ApiResponse.builder()
                    .success(false)
                    .message("Erreur lors de la vérification")
                    .build();
        }
    }

    @Transactional
    public AuthDTO.ApiResponse newPassword(AuthDTO.NewPasswordRequest request) {
        try {
            Optional<VerificationToken> tokenOpt = tokenRepository
                    .findByTokenAndUsed(request.getToken(), true);

            if (tokenOpt.isEmpty()) {
                return AuthDTO.ApiResponse.builder()
                        .success(false)
                        .message("Token invalide")
                        .build();
            }

            VerificationToken token = tokenOpt.get();

            if (token.getType() != VerificationToken.TokenType.PASSWORD_RESET) {
                return AuthDTO.ApiResponse.builder()
                        .success(false)
                        .message("Token invalide pour cette opération")
                        .build();
            }

            if (token.isExpired()) {
                return AuthDTO.ApiResponse.builder()
                        .success(false)
                        .message("Token expiré")
                        .build();
            }

            User user = userRepository.findByEmail(token.getEmail())
                    .orElseThrow(() -> new UsernameNotFoundException("Utilisateur non trouvé"));

            user.setPassword(passwordEncoder.encode(request.getNewPassword()));
            userRepository.save(user);

            tokenRepository.delete(token);

            return AuthDTO.ApiResponse.builder()
                    .success(true)
                    .message("Mot de passe réinitialisé avec succès")
                    .build();

        } catch (Exception e) {
            log.error("Erreur lors de la réinitialisation du mot de passe: {}", e.getMessage());
            return AuthDTO.ApiResponse.builder()
                    .success(false)
                    .message("Erreur lors de la réinitialisation")
                    .build();
        }
    }

    private String generateVerificationCode() {
        Random random = new Random();
        return String.format("%06d", random.nextInt(999999));
    }

    private boolean isValidNIF(String nif) {
        return NIF_PATTERN.matcher(nif).matches();
    }

    private boolean isValidMalagasyPhone(String phone) {
        return PHONE_PATTERN.matcher(phone).matches();
    }
}