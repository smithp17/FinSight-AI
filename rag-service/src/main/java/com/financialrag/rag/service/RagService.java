package com.financialrag.rag.service;

import com.financialrag.rag.dto.QueryRequest;
import com.financialrag.rag.dto.QueryResponse;
import com.financialrag.rag.entity.QueryHistory;
import com.financialrag.rag.repository.QueryHistoryRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class RagService {

    private final PerplexityService perplexityService;
    private final QueryHistoryRepository queryHistoryRepository;

    public QueryResponse askQuestion(String userEmail, QueryRequest request) {
        log.info("Processing question for user: {}", userEmail);

        String answer = perplexityService.askQuestion(request.getQuestion());

        QueryHistory history = QueryHistory.builder()
                .userEmail(userEmail)
                .question(request.getQuestion())
                .answer(answer)
                .model(perplexityService.getModel())
                .build();

        QueryHistory saved = queryHistoryRepository.save(history);

        return QueryResponse.builder()
                .id(saved.getId())
                .question(saved.getQuestion())
                .answer(saved.getAnswer())
                .model(saved.getModel())
                .createdAt(saved.getCreatedAt())
                .build();
    }

    public List<QueryResponse> getQueryHistory(String userEmail) {
        return queryHistoryRepository.findByUserEmailOrderByCreatedAtDesc(userEmail)
                .stream()
                .map(q -> QueryResponse.builder()
                        .id(q.getId())
                        .question(q.getQuestion())
                        .answer(q.getAnswer())
                        .model(q.getModel())
                        .createdAt(q.getCreatedAt())
                        .build())
                .collect(Collectors.toList());
    }

    public void deleteQuery(String userEmail, Long queryId) {
        QueryHistory query = queryHistoryRepository.findById(queryId)
                .orElseThrow(() -> new RuntimeException("Query not found"));

        if (!query.getUserEmail().equals(userEmail)) {
            throw new RuntimeException("Not authorized to delete this query");
        }

        queryHistoryRepository.delete(query);
    }
}