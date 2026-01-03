package com.financialrag.document.repository;

import com.financialrag.document.entity.DocumentChunk;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

@Repository
public class DocumentChunkRepositoryImpl implements DocumentChunkRepositoryCustom {

    @PersistenceContext
    private EntityManager entityManager;

    @Override
    @Transactional
    public DocumentChunk saveWithEmbedding(DocumentChunk chunk) {
        // First save without embedding
        entityManager.persist(chunk);
        entityManager.flush();

        // Then update with native SQL to properly cast the vector
        if (chunk.getEmbedding() != null) {
            entityManager.createNativeQuery(
                            "UPDATE document_chunks SET embedding = cast(:embedding as vector) WHERE id = :id")
                    .setParameter("embedding", chunk.getEmbedding())
                    .setParameter("id", chunk.getId())
                    .executeUpdate();
        }

        return chunk;
    }
}