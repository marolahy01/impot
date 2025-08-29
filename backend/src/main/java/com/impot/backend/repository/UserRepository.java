package com.impot.backend.repository;

import com.impot.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    boolean existsByEmail(String email);
    boolean existsByNif(String nif);
    boolean existsByCin(String cin);
    Optional<User> findByEmailOrNif(String email, String nif);
}