package com.financialrag.document.repository;

import com.financialrag.document.entity.Document;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DocumentRepository extends JpaRepository<Document, Long> {
    List<Document> findByUserEmailOrderByUploadedAtDesc(String userEmail);
    Optional<Document> findByIdAndUserEmail(Long id, String userEmail);
    long countByUserEmail(String userEmail);
}