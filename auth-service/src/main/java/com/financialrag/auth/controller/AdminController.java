package com.financialrag.auth.controller;

import com.financialrag.auth.entity.Role;
import com.financialrag.auth.entity.User;
import com.financialrag.auth.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final WebClient.Builder webClientBuilder;

    // ============ USER MANAGEMENT ============

    @GetMapping("/users")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getAllUsers() {
        List<Map<String, Object>> users = userRepository.findAll().stream()
                .map(this::mapUserToResponse)
                .collect(Collectors.toList());
        return ResponseEntity.ok(users);
    }

    @GetMapping("/users/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getUser(@PathVariable Long id) {
        return userRepository.findById(id)
                .map(user -> ResponseEntity.ok(mapUserToResponse(user)))
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/users/{id}/role")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateUserRole(@PathVariable Long id, @RequestBody Map<String, String> request) {
        return userRepository.findById(id)
                .map(user -> {
                    String newRole = request.get("role");
                    user.setRole(Role.valueOf(newRole.toUpperCase()));
                    userRepository.save(user);
                    return ResponseEntity.ok(Map.of(
                            "message", "Role updated successfully",
                            "user", mapUserToResponse(user)
                    ));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/users/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        return userRepository.findById(id)
                .map(user -> {
                    userRepository.delete(user);
                    return ResponseEntity.ok(Map.of("message", "User deleted successfully"));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/users/stats")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getUserStats() {
        long totalUsers = userRepository.count();
        long adminCount = userRepository.countByRole(Role.ADMIN);
        long analystCount = userRepository.countByRole(Role.ANALYST);
        long userCount = userRepository.countByRole(Role.USER);

        return ResponseEntity.ok(Map.of(
                "totalUsers", totalUsers,
                "admins", adminCount,
                "analysts", analystCount,
                "users", userCount
        ));
    }

    // ============ SERVICE HEALTH ============

    @GetMapping("/health")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getServicesHealth() {
        Map<String, Object> health = new HashMap<>();

        health.put("authService", checkHealth("http://localhost:8081/api/auth/health"));
        health.put("stockService", checkHealth("http://localhost:8082/api/stocks/health"));
        health.put("ragService", checkHealth("http://localhost:8083/api/rag/health"));
        health.put("documentService", checkHealth("http://localhost:8084/api/documents/health"));

        boolean allHealthy = health.values().stream()
                .allMatch(v -> "UP".equals(((Map<?, ?>) v).get("status")));

        health.put("overall", allHealthy ? "UP" : "DEGRADED");

        return ResponseEntity.ok(health);
    }

    private Map<String, Object> checkHealth(String url) {
        try {
            webClientBuilder.build()
                    .get()
                    .uri(url)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();
            return Map.of("status", "UP", "url", url);
        } catch (Exception e) {
            return Map.of("status", "DOWN", "url", url, "error", e.getMessage());
        }
    }

    private Map<String, Object> mapUserToResponse(User user) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", user.getId());
        map.put("firstName", user.getFirstName());
        map.put("lastName", user.getLastName());
        map.put("email", user.getEmail());
        map.put("role", user.getRole().name());
        map.put("createdAt", user.getCreatedAt());
        return map;
    }
}