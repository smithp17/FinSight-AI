package com.financialrag.document.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class DocumentQueryRequest {
    @NotBlank(message = "Question is required")
    private String question;

    private Long documentId;  // Optional: ask about specific document
}