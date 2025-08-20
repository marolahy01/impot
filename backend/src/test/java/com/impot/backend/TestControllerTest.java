package com.impot.backend;

import com.impot.backend.controller.TestController;
import com.impot.backend.entity.TestEntity;
import com.impot.backend.repository.TestRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
public class TestControllerTest {

    @InjectMocks
    private TestController testController;

    @Mock
    private TestRepository testRepository;

    @Test
    public void testEndpointSavesEntity() {
        String result = testController.test();
        assertEquals("Saved to database!", result);
        verify(testRepository).save(org.mockito.ArgumentMatchers.any(TestEntity.class));
    }
}