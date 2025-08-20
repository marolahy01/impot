package com.impot.backend.exception;

import com.impot.backend.dto.AuthDTO;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
@Slf4j
public class GlobalExceptionHandler {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<AuthDTO.ApiResponse> handleValidationExceptions(
            MethodArgumentNotValidException ex) {
        
        Map<String, String> errors = new HashMap<>();
        ex.getBindingResult().getAllErrors().forEach((error) -> {
            String fieldName = ((FieldError) error).getField();
            String errorMessage = error.getDefaultMessage();
            errors.put(fieldName, errorMessage);
        });

        return ResponseEntity.badRequest().body(
                AuthDTO.ApiResponse.builder()
                        .success(false)
                        .message("Erreurs de validation")
                        .data(errors)
                        .build()
        );
    }

    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<AuthDTO.ApiResponse> handleBadCredentials(
            BadCredentialsException ex) {
        
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(
                AuthDTO.ApiResponse.builder()
                        .success(false)
                        .message("Email/NIF ou mot de passe incorrect")
                        .build()
        );
    }

    @ExceptionHandler(UsernameNotFoundException.class)
    public ResponseEntity<AuthDTO.ApiResponse> handleUserNotFound(
            UsernameNotFoundException ex) {
        
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(
                AuthDTO.ApiResponse.builder()
                        .success(false)
                        .message("Utilisateur non trouvé")
                        .build()
        );
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<AuthDTO.ApiResponse> handleIllegalArgument(
            IllegalArgumentException ex) {
        
        return ResponseEntity.badRequest().body(
                AuthDTO.ApiResponse.builder()
                        .success(false)
                        .message(ex.getMessage())
                        .build()
        );
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<AuthDTO.ApiResponse> handleGenericException(
            Exception ex) {
        
        log.error("Erreur inattendue: ", ex);
        
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(
                AuthDTO.ApiResponse.builder()
                        .success(false)
                        .message("Erreur interne du serveur")
                        .build()
        );
    }
}