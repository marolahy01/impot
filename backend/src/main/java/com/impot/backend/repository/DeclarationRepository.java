package com.impot.backend.repository;

import com.impot.backend.model.Declaration;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface DeclarationRepository extends JpaRepository<Declaration, Integer> {

    List<Declaration> findByUserId(Long userId);

    @Query("SELECT d FROM Declaration d WHERE " +
           "(:status = 'all' OR d.status = :status) AND " +
           "(:typeImpot = 'all' OR d.typeImpot = :typeImpot) AND " +
           "(:periode = 'all' OR d.periode = :periode) AND " +
           "(:search = '' OR LOWER(d.contribuable) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(d.nif) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "CAST(d.id AS string) LIKE CONCAT('%', :search, '%'))")
    List<Declaration> findFilteredDeclarations(
            @Param("status") String status,
            @Param("typeImpot") String typeImpot,
            @Param("periode") String periode,
            @Param("search") String search);
}