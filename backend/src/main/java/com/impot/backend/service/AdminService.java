package com.impot.backend.service;

import com.impot.backend.dto.AuthDTO;
import com.impot.backend.entity.Role;
import com.impot.backend.entity.User;
import com.impot.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class AdminService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public Page<User> getAllUsers(Pageable pageable) {
        return userRepository.findAll(pageable);
    }

    public List<User> getUsersByRole(Role role) {
        return userRepository.findAll().stream()
                .filter(user -> user.getRole() == role)
                .toList();
    }

    public Optional<User> getUserById(Long id) {
        return userRepository.findById(id);
    }

    public Optional<User> getUserByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    public Optional<User> getUserByNif(String nif) {
        return userRepository.findByNif(nif);
    }

    @Transactional
    public AuthDTO.ApiResponse createAdmin(AuthDTO.RegisterRequest request) {
        try {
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

            User admin = User.builder()
                    .nom(request.getNom())
                    .email(request.getEmail())
                    .nif(request.getNif())
                    .telephone(request.getTelephone())
                    .password(passwordEncoder.encode(request.getPassword()))
                    .role(Role.ADMIN)
                    .enabled(true)
                    .build();

            userRepository.save(admin);

            return AuthDTO.ApiResponse.builder()
                    .success(true)
                    .message("Administrateur créé avec succès")
                    .data(admin)
                    .build();

        } catch (Exception e) {
            log.error("Erreur lors de la création de l'admin: {}", e.getMessage());
            return AuthDTO.ApiResponse.builder()
                    .success(false)
                    .message("Erreur lors de la création de l'administrateur")
                    .build();
        }
    }

    @Transactional
    public AuthDTO.ApiResponse updateUserStatus(Long userId, boolean enabled) {
        try {
            Optional<User> userOpt = userRepository.findById(userId);
            if (userOpt.isEmpty()) {
                return AuthDTO.ApiResponse.builder()
                        .success(false)
                        .message("Utilisateur non trouvé")
                        .build();
            }

            User user = userOpt.get();
            user.setEnabled(enabled);
            userRepository.save(user);

            return AuthDTO.ApiResponse.builder()
                    .success(true)
                    .message("Statut utilisateur mis à jour")
                    .data(user)
                    .build();

        } catch (Exception e) {
            log.error("Erreur lors de la mise à jour du statut: {}", e.getMessage());
            return AuthDTO.ApiResponse.builder()
                    .success(false)
                    .message("Erreur lors de la mise à jour")
                    .build();
        }
    }

    @Transactional
    public AuthDTO.ApiResponse deleteUser(Long userId) {
        try {
            if (!userRepository.existsById(userId)) {
                return AuthDTO.ApiResponse.builder()
                        .success(false)
                        .message("Utilisateur non trouvé")
                        .build();
            }

            userRepository.deleteById(userId);

            return AuthDTO.ApiResponse.builder()
                    .success(true)
                    .message("Utilisateur supprimé avec succès")
                    .build();

        } catch (Exception e) {
            log.error("Erreur lors de la suppression: {}", e.getMessage());
            return AuthDTO.ApiResponse.builder()
                    .success(false)
                    .message("Erreur lors de la suppression")
                    .build();
        }
    }

    public long getTotalUsers() {
        return userRepository.count();
    }

    public long getActiveUsers() {
        return userRepository.findAll().stream()
                .filter(User::isEnabled)
                .count();
    }

    public long getTotalAdmins() {
        return userRepository.findAll().stream()
                .filter(user -> user.getRole() == Role.ADMIN)
                .count();
    }
}