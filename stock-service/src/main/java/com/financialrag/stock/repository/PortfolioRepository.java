package com.financialrag.stock.repository;

import com.financialrag.stock.entity.Portfolio;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PortfolioRepository extends JpaRepository<Portfolio, Long> {
    List<Portfolio> findByUserEmailOrderByCreatedAtDesc(String userEmail);
    Optional<Portfolio> findByIdAndUserEmail(Long id, String userEmail);
    boolean existsByNameAndUserEmail(String name, String userEmail);
}