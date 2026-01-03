package com.financialrag.document.repository;

import com.financialrag.document.entity.DocumentChunk;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DocumentChunkRepository extends JpaRepository<DocumentChunk, Long>, DocumentChunkRepositoryCustom {

    List<DocumentChunk> findByDocumentIdOrderByChunkIndex(Long documentId);

    @Query(value = """
        SELECT dc.* FROM document_chunks dc
        JOIN documents d ON dc.document_id = d.id
        WHERE d.user_email = :userEmail
        AND dc.embedding IS NOT NULL
        ORDER BY dc.embedding <-> cast(:queryEmbedding as vector)
        LIMIT :limit
        """, nativeQuery = true)
    List<DocumentChunk> findSimilarChunks(
            @Param("userEmail") String userEmail,
            @Param("queryEmbedding") String queryEmbedding,
            @Param("limit") int limit
    );

    @Query(value = """
        SELECT dc.* FROM document_chunks dc
        WHERE dc.document_id = :documentId
        AND dc.embedding IS NOT NULL
        ORDER BY dc.embedding <-> cast(:queryEmbedding as vector)
        LIMIT :limit
        """, nativeQuery = true)
    List<DocumentChunk> findSimilarChunksInDocument(
            @Param("documentId") Long documentId,
            @Param("queryEmbedding") String queryEmbedding,
            @Param("limit") int limit
    );
}