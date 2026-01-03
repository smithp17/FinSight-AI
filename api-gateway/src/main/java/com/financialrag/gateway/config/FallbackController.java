package com.financialrag.gateway.config;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/fallback")
public class FallbackController {

    @GetMapping("/auth")
    public ResponseEntity<?> authFallback() {
        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                .body(Map.of(
                        "error", "Auth Service Unavailable",
                        "message", "The authentication service is currently unavailable. Please try again later."
                ));
    }

    @GetMapping("/stock")
    public ResponseEntity<?> stockFallback() {
        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                .body(Map.of(
                        "error", "Stock Service Unavailable",
                        "message", "The stock service is currently unavailable. Please try again later."
                ));
    }

    @GetMapping("/rag")
    public ResponseEntity<?> ragFallback() {
        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                .body(Map.of(
                        "error", "RAG Service Unavailable",
                        "message", "The AI Q&A service is currently unavailable. Please try again later."
                ));
    }

    @GetMapping("/document")
    public ResponseEntity<?> documentFallback() {
        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                .body(Map.of(
                        "error", "Document Service Unavailable",
                        "message", "The document service is currently unavailable. Please try again later."
                ));
    }
}