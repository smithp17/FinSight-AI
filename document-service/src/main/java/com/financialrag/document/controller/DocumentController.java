package com.financialrag.document.controller;

import com.financialrag.document.dto.*;
import com.financialrag.document.repository.DocumentChunkRepository;
import com.financialrag.document.repository.DocumentRepository;
import com.financialrag.document.service.DocumentQAService;
import com.financialrag.document.service.DocumentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/documents")
@RequiredArgsConstructor
public class DocumentController {

    private final DocumentService documentService;
    private final DocumentQAService documentQAService;
    private final DocumentRepository documentRepository;
    private final DocumentChunkRepository documentChunkRepository;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<DocumentResponse> uploadDocument(
            Authentication authentication,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "description", required = false) String description) {
        String userEmail = authentication.getName();
        return ResponseEntity.ok(documentService.uploadDocument(userEmail, file, description));
    }

    @GetMapping
    public ResponseEntity<List<DocumentResponse>> getUserDocuments(Authentication authentication) {
        String userEmail = authentication.getName();
        return ResponseEntity.ok(documentService.getUserDocuments(userEmail));
    }

    @GetMapping("/{id}")
    public ResponseEntity<DocumentResponse> getDocument(Authentication authentication, @PathVariable Long id) {
        String userEmail = authentication.getName();
        return ResponseEntity.ok(documentService.getDocument(userEmail, id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteDocument(Authentication authentication, @PathVariable Long id) {
        String userEmail = authentication.getName();
        documentService.deleteDocument(userEmail, id);
        return ResponseEntity.ok(Map.of("message", "Document deleted successfully"));
    }

    @PostMapping("/search")
    public ResponseEntity<List<SearchResult>> searchDocuments(
            Authentication authentication,
            @RequestBody SearchRequest request) {
        String userEmail = authentication.getName();
        return ResponseEntity.ok(documentService.searchDocuments(userEmail, request));
    }

    @PostMapping("/ask")
    public ResponseEntity<DocumentQueryResponse> askQuestion(
            Authentication authentication,
            @RequestBody DocumentQueryRequest request) {
        String userEmail = authentication.getName();
        return ResponseEntity.ok(documentQAService.askQuestion(userEmail, request));
    }

    @GetMapping("/health")
    public ResponseEntity<?> health() {
        return ResponseEntity.ok(Map.of("status", "UP", "service", "document-service"));
    }

    @GetMapping("/stats")
    public ResponseEntity<?> getDocumentStats() {
        try {
            long totalDocuments = documentRepository.count();
            long totalChunks = documentChunkRepository.count();
            long totalSize = documentRepository.findAll().stream()
                    .mapToLong(d -> d.getFileSize() != null ? d.getFileSize() : 0)
                    .sum();

            return ResponseEntity.ok(Map.of(
                    "totalDocuments", totalDocuments,
                    "totalChunks", totalChunks,
                    "totalSizeBytes", totalSize,
                    "totalSizeMB", String.format("%.2f", totalSize / (1024.0 * 1024.0))
            ));
        } catch (Exception e) {
            return ResponseEntity.ok(Map.of(
                    "totalDocuments", 0,
                    "totalChunks", 0,
                    "totalSizeBytes", 0,
                    "totalSizeMB", "0.00"
            ));
        }
    }
}