package com.lumi.app.modules.health;

import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;

@RestController
@RequestMapping("/api/v1/health")
public class HealthController {

    private final JdbcTemplate jdbcTemplate;

    public HealthController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @GetMapping
    public ResponseEntity<HealthResponse> checkHealth() {
        Integer result = jdbcTemplate.queryForObject("SELECT 1", Integer.class);
        String dbStatus = (result != null && result == 1) ? "UP" : "DOWN";
        return ResponseEntity.ok(new HealthResponse("UP", dbStatus, Instant.now()));
    }
}
