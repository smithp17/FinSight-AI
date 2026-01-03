package com.financialrag.rag.controller;

import com.financialrag.rag.dto.QueryRequest;
import com.financialrag.rag.dto.QueryResponse;
import com.financialrag.rag.service.RagService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/rag")
@RequiredArgsConstructor
public class RagController {

    private final RagService ragService;

    @PostMapping("/ask")
    public ResponseEntity<QueryResponse> askQuestion(
            Authentication authentication,
            @Valid @RequestBody QueryRequest request) {
        return ResponseEntity.ok(ragService.askQuestion(authentication.getName(), request));
    }

    @GetMapping("/history")
    public ResponseEntity<List<QueryResponse>> getHistory(Authentication authentication) {
        return ResponseEntity.ok(ragService.getQueryHistory(authentication.getName()));
    }

    @DeleteMapping("/history/{id}")
    public ResponseEntity<?> deleteQuery(
            Authentication authentication,
            @PathVariable Long id) {
        ragService.deleteQuery(authentication.getName(), id);
        return ResponseEntity.ok(Map.of("message", "Query deleted successfully"));
    }

    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("RAG Service is running!");
    }
}