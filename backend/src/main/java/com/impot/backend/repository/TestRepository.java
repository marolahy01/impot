package com.impot.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.impot.backend.entity.TestEntity;

public interface TestRepository extends JpaRepository<TestEntity, Long> {
}