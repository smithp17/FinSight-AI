package com.financialrag.rag.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class QueryResponse {
    private Long id;
    private String question;
    private String answer;
    private String model;
    private LocalDateTime createdAt;
}