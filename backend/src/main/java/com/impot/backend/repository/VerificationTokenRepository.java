package com.impot.backend.repository;

import com.impot.backend.entity.VerificationToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Optional;

@Repository
public interface VerificationTokenRepository extends JpaRepository<VerificationToken, Long> {
    
    Optional<VerificationToken> findByTokenAndUsed(String token, boolean used);
    
    Optional<VerificationToken> findByEmailAndTypeAndUsed(String email, VerificationToken.TokenType type, boolean used);
    
    void deleteByExpiryDateBefore(LocalDateTime dateTime);
    
    void deleteByEmailAndType(String email, VerificationToken.TokenType type);
}