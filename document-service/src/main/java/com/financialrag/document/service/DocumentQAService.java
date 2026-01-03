package com.financialrag.document.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.financialrag.document.dto.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@Slf4j
public class DocumentQAService {

    private final DocumentService documentService;
    private final WebClient perplexityClient;
    private final ObjectMapper objectMapper = new ObjectMapper();
    private final String model;

    public DocumentQAService(DocumentService documentService,
                             @Value("${perplexity.api.url}") String apiUrl,
                             @Value("${perplexity.api.key}") String apiKey,
                             @Value("${perplexity.api.model}") String model) {
        this.documentService = documentService;
        this.model = model;
        this.perplexityClient = WebClient.builder()
                .baseUrl(apiUrl)
                .defaultHeader(HttpHeaders.AUTHORIZATION, "Bearer " + apiKey)
                .defaultHeader(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                .build();
    }

    public DocumentQueryResponse askQuestion(String userEmail, DocumentQueryRequest request) {
        // Search for relevant chunks
        SearchRequest searchRequest = new SearchRequest();
        searchRequest.setQuery(request.getQuestion());
        searchRequest.setDocumentId(request.getDocumentId());
        searchRequest.setLimit(5);

        List<SearchResult> relevantChunks = documentService.searchDocuments(userEmail, searchRequest);

        if (relevantChunks.isEmpty()) {
            return DocumentQueryResponse.builder()
                    .question(request.getQuestion())
                    .answer("I couldn't find any relevant information in your documents to answer this question.")
                    .sources(relevantChunks)
                    .build();
        }

        // Build context from chunks
        String context = relevantChunks.stream()
                .map(chunk -> "From " + chunk.getDocumentName() + ":\n" + chunk.getContent())
                .collect(Collectors.joining("\n\n---\n\n"));

        // Ask Perplexity with context
        String answer = askPerplexity(request.getQuestion(), context);

        return DocumentQueryResponse.builder()
                .question(request.getQuestion())
                .answer(answer)
                .sources(relevantChunks)
                .build();
    }

    private String askPerplexity(String question, String context) {
        String systemPrompt = """
            You are a financial document analyst. Answer the user's question based ONLY on the provided context from their uploaded documents.
            If the context doesn't contain enough information to answer, say so.
            Be specific and cite which document the information comes from when possible.
            """;

        String userPrompt = """
            Context from uploaded documents:
            %s
            
            Question: %s
            
            Please answer based on the above context.
            """.formatted(context, question);

        try {
            Map<String, Object> requestBody = Map.of(
                    "model", model,
                    "messages", List.of(
                            Map.of("role", "system", "content", systemPrompt),
                            Map.of("role", "user", "content", userPrompt)
                    )
            );

            String response = perplexityClient.post()
                    .bodyValue(requestBody)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            JsonNode json = objectMapper.readTree(response);
            return json.path("choices").get(0).path("message").path("content").asText();

        } catch (Exception e) {
            log.error("Error calling Perplexity: {}", e.getMessage());
            throw new RuntimeException("Failed to get AI response: " + e.getMessage());
        }
    }
}