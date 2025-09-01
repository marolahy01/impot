package com.impot.backend.repository;

import com.impot.backend.model.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, String> {
    List<Payment> findByUserId(Long userId);
    List<Payment> findByStatus(String status);

    @Query("SELECT p FROM Payment p WHERE p.status = :status AND p.user.id = :userId")
    List<Payment> findByStatusAndUserId(@Param("status") String status, @Param("userId") Long userId);

    @Query("SELECT p.methodePaiement, COUNT(p) as count FROM Payment p GROUP BY p.methodePaiement")
    List<Object[]> countByPaymentMethod();
}