package com.impot.backend.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class RecaptchaService {

    @Value("${RECAPTCHA_SECRET_KEY}")
    private String secretKey;

    private final RestTemplate restTemplate = new RestTemplate();

    public boolean verifyRecaptcha(String response) {
        if (response == null || response.isEmpty()) {
            return false;
        }

        String url = "https://www.google.com/recaptcha/api/siteverify";

        // Préparation des paramètres à envoyer
        Map<String, String> params = new HashMap<>();
        params.put("secret", secretKey);
        params.put("response", response);

        HttpEntity<Map<String, String>> request = new HttpEntity<>(params);

        try {
            ResponseEntity<Map<String, Object>> result = restTemplate.exchange(
                    url,
                    HttpMethod.POST,
                    request,
                    new ParameterizedTypeReference<Map<String, Object>>() {}
            );

            Map<String, Object> body = result.getBody();

            if (body != null) {
                Object success = body.get("success");
                if (success instanceof Boolean) {
                    return (Boolean) success;
                }
            }
        } catch (Exception e) {
            log.error("Erreur lors de la vérification reCAPTCHA: {}", e.getMessage());
        }

        return false;
    }
}
