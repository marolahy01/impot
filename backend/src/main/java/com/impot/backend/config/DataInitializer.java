package com.impot.backend.config;

import com.impot.backend.entity.Role;
import com.impot.backend.entity.User;
import com.impot.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        initializeDefaultAdmin();
    }

    private void initializeDefaultAdmin() {
        String adminEmail = "admin@impots.mg";
        
        if (!userRepository.existsByEmail(adminEmail)) {
            User admin = User.builder()
                    .nom("Administrateur Principal")
                    .email(adminEmail)
                    .nif("1234567890")
                    .telephone("0321234567")
                    .password(passwordEncoder.encode("Admin@2025"))
                    .role(Role.ADMIN)
                    .enabled(true)
                    .build();

            userRepository.save(admin);
            log.info("Administrateur par défaut créé: {}", adminEmail);
        }
    }
}