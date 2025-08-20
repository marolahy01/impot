package com.impot.backend.repository;

import com.impot.backend.entity.User;
import com.impot.backend.entity.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    
    Optional<User> findByEmail(String email);
    
    Optional<User> findByNif(String nif);
    
    Optional<User> findByEmailOrNif(String email, String nif);
    
    boolean existsByEmail(String email);
    
    boolean existsByNif(String nif);
    
    Optional<User> findByEmailAndRole(String email, Role role);
}