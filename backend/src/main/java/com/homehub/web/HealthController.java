package com.homehub.web;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class HealthController {

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of(
            "status", "healthy",
            "runtime", "Java " + System.getProperty("java.version"),
            "framework", "Spring Boot",
            "database", "H2 / JPA",
            "timestamp", Instant.now().toString()
        );
    }

    @GetMapping("/security-status")
    public Map<String, Object> securityStatus() {
        return Map.of(
            "backendStack", "Java + Spring Boot (Spring MVC, Data JPA, Jakarta Validation)",
            "headersHardened", true,
            "rateLimiting", "Sliding-window per-IP filter active",
            "corsRestricted", true,
            "stacktraceSuppressed", true
        );
    }
}
