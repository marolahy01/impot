package com.impot.backend.scheduled;

import com.impot.backend.repository.VerificationTokenRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
@Slf4j
public class ScheduledTasks {

    private final VerificationTokenRepository tokenRepository;

    @Scheduled(fixedRate = 3600000)
    @Transactional
    public void cleanupExpiredTokens() {
        try {
            LocalDateTime oneHourAgo = LocalDateTime.now().minusHours(1);
            tokenRepository.deleteByExpiryDateBefore(oneHourAgo);
            log.info("Nettoyage des tokens expirés effectué");
        } catch (Exception e) {
            log.error("Erreur lors du nettoyage des tokens: {}", e.getMessage());
        }
    }
}