package com.financialrag.stock.controller;

import com.financialrag.stock.dto.HoldingRequest;
import com.financialrag.stock.dto.PortfolioRequest;
import com.financialrag.stock.entity.Holding;
import com.financialrag.stock.entity.Portfolio;
import com.financialrag.stock.service.PortfolioService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/portfolios")
@RequiredArgsConstructor
public class PortfolioController {

    private final PortfolioService portfolioService;

    @PostMapping
    public ResponseEntity<Portfolio> createPortfolio(
            Authentication auth,
            @Valid @RequestBody PortfolioRequest request) {
        return ResponseEntity.ok(portfolioService.createPortfolio(auth.getName(), request));
    }

    @GetMapping
    public ResponseEntity<List<Portfolio>> getPortfolios(Authentication auth) {
        return ResponseEntity.ok(portfolioService.getUserPortfolios(auth.getName()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Portfolio> getPortfolio(Authentication auth, @PathVariable Long id) {
        return ResponseEntity.ok(portfolioService.getPortfolio(auth.getName(), id));
    }

    @GetMapping("/{id}/summary")
    public ResponseEntity<Map<String, Object>> getPortfolioSummary(Authentication auth, @PathVariable Long id) {
        return ResponseEntity.ok(portfolioService.getPortfolioSummary(auth.getName(), id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Portfolio> updatePortfolio(
            Authentication auth,
            @PathVariable Long id,
            @Valid @RequestBody PortfolioRequest request) {
        return ResponseEntity.ok(portfolioService.updatePortfolio(auth.getName(), id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletePortfolio(Authentication auth, @PathVariable Long id) {
        portfolioService.deletePortfolio(auth.getName(), id);
        return ResponseEntity.ok(Map.of("message", "Portfolio deleted successfully"));
    }

    // Holdings endpoints
    @PostMapping("/{portfolioId}/holdings")
    public ResponseEntity<Holding> addHolding(
            Authentication auth,
            @PathVariable Long portfolioId,
            @Valid @RequestBody HoldingRequest request) {
        return ResponseEntity.ok(portfolioService.addHolding(auth.getName(), portfolioId, request));
    }

    @PutMapping("/{portfolioId}/holdings/{holdingId}")
    public ResponseEntity<Holding> updateHolding(
            Authentication auth,
            @PathVariable Long portfolioId,
            @PathVariable Long holdingId,
            @Valid @RequestBody HoldingRequest request) {
        return ResponseEntity.ok(portfolioService.updateHolding(auth.getName(), portfolioId, holdingId, request));
    }

    @DeleteMapping("/{portfolioId}/holdings/{holdingId}")
    public ResponseEntity<?> deleteHolding(
            Authentication auth,
            @PathVariable Long portfolioId,
            @PathVariable Long holdingId) {
        portfolioService.deleteHolding(auth.getName(), portfolioId, holdingId);
        return ResponseEntity.ok(Map.of("message", "Holding deleted successfully"));
    }
}