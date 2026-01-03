package com.financialrag.document.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@Slf4j
public class EmbeddingService {

    private final WebClient webClient;
    private final ObjectMapper objectMapper;

    public EmbeddingService(@Value("${jina.api.url}") String apiUrl,
                            @Value("${jina.api.key}") String apiKey) {
        this.webClient = WebClient.builder()
                .baseUrl(apiUrl)
                .defaultHeader(HttpHeaders.AUTHORIZATION, "Bearer " + apiKey)
                .defaultHeader(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                .build();
        this.objectMapper = new ObjectMapper();
    }

    public List<Double> getEmbedding(String text) {
        try {
            // Jina AI API format
            Map<String, Object> requestBody = Map.of(
                    "model", "jina-embeddings-v3",
                    "task", "text-matching",
                    "input", List.of(text)
            );

            String response = webClient.post()
                    .bodyValue(requestBody)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            JsonNode json = objectMapper.readTree(response);
            JsonNode embeddingNode = json.path("data").get(0).path("embedding");

            List<Double> embedding = new ArrayList<>();
            for (JsonNode node : embeddingNode) {
                embedding.add(node.asDouble());
            }

            log.debug("Generated embedding with {} dimensions", embedding.size());
            return embedding;

        } catch (Exception e) {
            log.error("Error getting embedding: {}", e.getMessage());
            throw new RuntimeException("Failed to get embedding: " + e.getMessage());
        }
    }

    public String embeddingToString(List<Double> embedding) {
        return "[" + embedding.stream()
                .map(String::valueOf)
                .collect(Collectors.joining(",")) + "]";
    }
}