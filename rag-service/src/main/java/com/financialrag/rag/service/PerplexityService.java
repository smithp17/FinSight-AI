package com.financialrag.rag.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;

import java.util.List;
import java.util.Map;

@Service
@Slf4j
public class PerplexityService {

    private final WebClient webClient;
    private final ObjectMapper objectMapper;

    @Value("${perplexity.api.model}")
    private String model;

    public PerplexityService(@Value("${perplexity.api.url}") String apiUrl,
                              @Value("${perplexity.api.key}") String apiKey) {
        this.webClient = WebClient.builder()
                .baseUrl(apiUrl)
                .defaultHeader(HttpHeaders.AUTHORIZATION, "Bearer " + apiKey)
                .defaultHeader(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                .build();
        this.objectMapper = new ObjectMapper();
    }

    public String askQuestion(String question) {
        Map<String, Object> requestBody = Map.of(
                "model", model,
                "messages", List.of(
                        Map.of("role", "system", "content", "You are a financial expert. Provide clear, accurate financial advice and information."),
                        Map.of("role", "user", "content", question)
                )
        );

        try {
            log.debug("Sending request to Perplexity API with model: {}", model);
            
            String response = webClient.post()
                    .bodyValue(requestBody)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            log.debug("Response from Perplexity: {}", response);
            
            JsonNode jsonNode = objectMapper.readTree(response);
            return jsonNode.path("choices").get(0).path("message").path("content").asText();

        } catch (WebClientResponseException e) {
            log.error("Perplexity API error - Status: {}, Body: {}", e.getStatusCode(), e.getResponseBodyAsString());
            throw new RuntimeException("Failed to get response from AI: " + e.getResponseBodyAsString());
        } catch (Exception e) {
            log.error("Error calling Perplexity API: {}", e.getMessage());
            throw new RuntimeException("Failed to get response from AI: " + e.getMessage());
        }
    }

    public String getModel() {
        return model;
    }
}