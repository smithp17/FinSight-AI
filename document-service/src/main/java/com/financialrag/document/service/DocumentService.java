package com.financialrag.document.service;

import com.financialrag.document.dto.*;
import com.financialrag.document.entity.Document;
import com.financialrag.document.entity.DocumentChunk;
import com.financialrag.document.repository.DocumentChunkRepository;
import com.financialrag.document.repository.DocumentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class DocumentService {

    private final DocumentRepository documentRepository;
    private final DocumentChunkRepository documentChunkRepository;
    private final PdfService pdfService;
    private final EmbeddingService embeddingService;

    private static final int MAX_DOCUMENTS_PER_USER = 10;

    @Transactional
    public DocumentResponse uploadDocument(String userEmail, MultipartFile file, String description) {
        // Check limit
        long userDocCount = documentRepository.countByUserEmail(userEmail);
        if (userDocCount >= MAX_DOCUMENTS_PER_USER) {
            throw new RuntimeException("Maximum document limit reached (10 documents)");
        }

        try {
            // Save file
            String fileName = pdfService.saveFile(file);

            // Create document record
            Document document = Document.builder()
                    .userEmail(userEmail)
                    .fileName(fileName)
                    .originalFileName(file.getOriginalFilename())
                    .fileType(getFileType(file.getOriginalFilename()))
                    .fileSize(file.getSize())
                    .description(description)
                    .status("PROCESSING")
                    .build();

            document = documentRepository.save(document);

            // Process synchronously for now
            processDocument(document);

            return mapToResponse(document);

        } catch (Exception e) {
            log.error("Error uploading document: {}", e.getMessage());
            throw new RuntimeException("Failed to upload document: " + e.getMessage());
        }
    }

    @Transactional
    public void processDocument(Document document) {
        try {
            // Extract text
            String text = pdfService.extractText(document.getFileName());

            // Chunk text
            List<String> chunks = pdfService.chunkText(text);

            // Create embeddings and save chunks
            for (int i = 0; i < chunks.size(); i++) {
                String chunkContent = chunks.get(i);

                List<Double> embedding = embeddingService.getEmbedding(chunkContent);
                String embeddingStr = embeddingService.embeddingToString(embedding);

                DocumentChunk chunk = DocumentChunk.builder()
                        .document(document)
                        .chunkIndex(i)
                        .content(chunkContent)
                        .embedding(embeddingStr)
                        .tokenCount(chunkContent.split(" ").length)
                        .build();

                documentChunkRepository.saveWithEmbedding(chunk);

                log.debug("Saved chunk {} for document {}", i, document.getId());
            }

            // Update document status
            document.setStatus("COMPLETED");
            document.setTotalChunks(chunks.size());
            document.setProcessedAt(LocalDateTime.now());
            documentRepository.save(document);

            log.info("Document {} processed successfully with {} chunks", document.getId(), chunks.size());

        } catch (Exception e) {
            log.error("Error processing document {}: {}", document.getId(), e.getMessage());
            document.setStatus("FAILED");
            documentRepository.save(document);
            throw new RuntimeException("Failed to process document: " + e.getMessage());
        }
    }

    public List<DocumentResponse> getUserDocuments(String userEmail) {
        return documentRepository.findByUserEmailOrderByUploadedAtDesc(userEmail)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public DocumentResponse getDocument(String userEmail, Long documentId) {
        Document document = documentRepository.findByIdAndUserEmail(documentId, userEmail)
                .orElseThrow(() -> new RuntimeException("Document not found"));
        return mapToResponse(document);
    }

    @Transactional
    public void deleteDocument(String userEmail, Long documentId) {
        Document document = documentRepository.findByIdAndUserEmail(documentId, userEmail)
                .orElseThrow(() -> new RuntimeException("Document not found"));

        // Delete file
        pdfService.deleteFile(document.getFileName());

        // Delete from database (chunks cascade)
        documentRepository.delete(document);
    }

    public List<SearchResult> searchDocuments(String userEmail, SearchRequest request) {
        // Get query embedding
        List<Double> queryEmbedding = embeddingService.getEmbedding(request.getQuery());
        String embeddingStr = embeddingService.embeddingToString(queryEmbedding);

        List<DocumentChunk> chunks;
        if (request.getDocumentId() != null) {
            // Search in specific document
            chunks = documentChunkRepository.findSimilarChunksInDocument(
                    request.getDocumentId(),
                    embeddingStr,
                    request.getLimit()
            );
        } else {
            // Search across all user documents
            chunks = documentChunkRepository.findSimilarChunks(
                    userEmail,
                    embeddingStr,
                    request.getLimit()
            );
        }

        return chunks.stream()
                .map(chunk -> SearchResult.builder()
                        .chunkId(chunk.getId())
                        .documentId(chunk.getDocument().getId())
                        .documentName(chunk.getDocument().getOriginalFileName())
                        .chunkIndex(chunk.getChunkIndex())
                        .content(chunk.getContent())
                        .build())
                .collect(Collectors.toList());
    }

    private String getFileType(String fileName) {
        if (fileName == null) return "unknown";
        int lastDot = fileName.lastIndexOf('.');
        return lastDot > 0 ? fileName.substring(lastDot + 1).toLowerCase() : "unknown";
    }

    private DocumentResponse mapToResponse(Document document) {
        return DocumentResponse.builder()
                .id(document.getId())
                .fileName(document.getFileName())
                .originalFileName(document.getOriginalFileName())
                .fileType(document.getFileType())
                .fileSize(document.getFileSize())
                .description(document.getDescription())
                .status(document.getStatus())
                .totalChunks(document.getTotalChunks())
                .uploadedAt(document.getUploadedAt())
                .processedAt(document.getProcessedAt())
                .build();
    }
}