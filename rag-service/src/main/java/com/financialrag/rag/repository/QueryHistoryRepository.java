package com.financialrag.rag.repository;

import com.financialrag.rag.entity.QueryHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QueryHistoryRepository extends JpaRepository<QueryHistory, Long> {
    List<QueryHistory> findByUserEmailOrderByCreatedAtDesc(String userEmail);
}