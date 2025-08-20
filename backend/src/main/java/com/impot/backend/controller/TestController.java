package com.impot.backend.controller;

import com.impot.backend.entity.TestEntity;
import com.impot.backend.repository.TestRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class TestController {
    @Autowired
    private TestRepository testRepository;

    @GetMapping("/test")
    public String test() {
        TestEntity entity = new TestEntity();
        entity.setId(1L);
        entity.setName("Test");
        testRepository.save(entity);
        return "Saved to database!";
    }
}