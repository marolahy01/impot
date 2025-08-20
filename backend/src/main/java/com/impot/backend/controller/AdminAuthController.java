package com.impot.backend.controller;

import com.impot.backend.dto.AuthDTO;
import com.impot.backend.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth/admin")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AdminAuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<AuthDTO.ApiResponse> adminLogin(
            @Valid @RequestBody AuthDTO.LoginRequest request) {
        AuthDTO.ApiResponse response = authService.adminLogin(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/reset-password")
    public ResponseEntity<AuthDTO.ApiResponse> adminResetPassword(
            @Valid @RequestBody AuthDTO.ResetPasswordRequest request) {
        AuthDTO.ApiResponse response = authService.resetPassword(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/verify-code")
    public ResponseEntity<AuthDTO.ApiResponse> adminVerifyCode(
            @Valid @RequestBody AuthDTO.VerifyCodeRequest request) {
        AuthDTO.ApiResponse response = authService.verifyCode(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/new-password")
    public ResponseEntity<AuthDTO.ApiResponse> adminNewPassword(
            @Valid @RequestBody AuthDTO.NewPasswordRequest request) {
        AuthDTO.ApiResponse response = authService.newPassword(request);
        return ResponseEntity.ok(response);
    }
}