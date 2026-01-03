package com.financialrag.stock.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.financialrag.stock.dto.StockQuote;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;

@Service
@Slf4j
public class StockApiService {

    private final WebClient webClient;
    private final ObjectMapper objectMapper;
    private final String apiKey;

    public StockApiService(@Value("${finnhub.api.url}") String apiUrl,
                           @Value("${finnhub.api.key}") String apiKey) {
        this.apiKey = apiKey;
        this.webClient = WebClient.builder()
                .baseUrl(apiUrl)
                .build();
        this.objectMapper = new ObjectMapper();
    }

    public StockQuote getQuote(String symbol) {
        try {
            String response = webClient.get()
                    .uri(uriBuilder -> uriBuilder
                            .path("/quote")
                            .queryParam("symbol", symbol.toUpperCase())
                            .queryParam("token", apiKey)
                            .build())
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            JsonNode json = objectMapper.readTree(response);
            
            BigDecimal currentPrice = BigDecimal.valueOf(json.path("c").asDouble());
            BigDecimal previousClose = BigDecimal.valueOf(json.path("pc").asDouble());
            BigDecimal change = currentPrice.subtract(previousClose);
            BigDecimal changePercent = previousClose.compareTo(BigDecimal.ZERO) != 0 
                    ? change.divide(previousClose, 4, RoundingMode.HALF_UP).multiply(BigDecimal.valueOf(100))
                    : BigDecimal.ZERO;

            return StockQuote.builder()
                    .symbol(symbol.toUpperCase())
                    .currentPrice(currentPrice)
                    .change(change)
                    .changePercent(changePercent)
                    .high(BigDecimal.valueOf(json.path("h").asDouble()))
                    .low(BigDecimal.valueOf(json.path("l").asDouble()))
                    .open(BigDecimal.valueOf(json.path("o").asDouble()))
                    .previousClose(previousClose)
                    .timestamp(json.path("t").asLong())
                    .build();

        } catch (Exception e) {
            log.error("Error fetching quote for {}: {}", symbol, e.getMessage());
            throw new RuntimeException("Failed to fetch stock quote: " + e.getMessage());
        }
    }

    public List<StockQuote> searchStocks(String query) {
        try {
            String response = webClient.get()
                    .uri(uriBuilder -> uriBuilder
                            .path("/search")
                            .queryParam("q", query)
                            .queryParam("token", apiKey)
                            .build())
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            JsonNode json = objectMapper.readTree(response);
            List<StockQuote> results = new ArrayList<>();

            if (json.has("result")) {
                for (JsonNode item : json.path("result")) {
                    if ("Common Stock".equals(item.path("type").asText())) {
                        results.add(StockQuote.builder()
                                .symbol(item.path("symbol").asText())
                                .companyName(item.path("description").asText())
                                .build());
                    }
                    if (results.size() >= 10) break;
                }
            }

            return results;

        } catch (Exception e) {
            log.error("Error searching stocks: {}", e.getMessage());
            throw new RuntimeException("Failed to search stocks: " + e.getMessage());
        }
    }
}