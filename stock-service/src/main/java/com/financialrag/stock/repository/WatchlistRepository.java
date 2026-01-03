package com.financialrag.stock.repository;

import com.financialrag.stock.entity.Watchlist;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface WatchlistRepository extends JpaRepository<Watchlist, Long> {
    List<Watchlist> findByUserEmailOrderByCreatedAtDesc(String userEmail);
    Optional<Watchlist> findByIdAndUserEmail(Long id, String userEmail);
}