package com.impot.backend.repository;

import com.impot.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    boolean existsByEmail(String email);
    boolean existsByNif(String nif);
    boolean existsByCin(String cin);

    @Query("SELECT u FROM User u WHERE LOWER(u.email) = LOWER(:identifier) OR u.nif = :identifier")
    Optional<User> findByEmailOrNif(@Param("identifier") String identifier, @Param("identifier") String nif);

    Optional<User> findByToken(String token);
}