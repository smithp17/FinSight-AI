package com.financialrag.document.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class SearchRequest {
    @NotBlank(message = "Query is required")
    private String query;

    private Long documentId;  // Optional: search in specific document

    private Integer limit = 5;  // Default 5 results
}