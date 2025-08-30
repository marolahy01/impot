package com.impot.backend.repository;

import com.impot.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByNif(String nif);

    boolean existsByCin(String cin);

    boolean existsByEmail(String email);

    @Query("SELECT u FROM User u WHERE LOWER(u.email) = LOWER(:email) OR u.nif = :nif")
    Optional<User> findByEmailOrNif(String email, String nif);

    @Query("SELECT u FROM User u WHERE u.verificationToken = :token")
    Optional<User> findByToken(String token);

    @Query("SELECT u FROM User u WHERE LOWER(u.email) = LOWER(:email)")
    Optional<User> findByEmailIgnoreCase(String email);
}