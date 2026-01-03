package com.financialrag.document.repository;

import com.financialrag.document.entity.DocumentChunk;

public interface DocumentChunkRepositoryCustom {
    DocumentChunk saveWithEmbedding(DocumentChunk chunk);
}