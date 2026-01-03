package com.financialrag.stock.controller;

import com.financialrag.stock.dto.WatchlistItemRequest;
import com.financialrag.stock.dto.WatchlistRequest;
import com.financialrag.stock.entity.Watchlist;
import com.financialrag.stock.entity.WatchlistItem;
import com.financialrag.stock.service.WatchlistService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/watchlists")
@RequiredArgsConstructor
public class WatchlistController {

    private final WatchlistService watchlistService;

    @PostMapping
    public ResponseEntity<Watchlist> createWatchlist(
            Authentication auth,
            @Valid @RequestBody WatchlistRequest request) {
        return ResponseEntity.ok(watchlistService.createWatchlist(auth.getName(), request));
    }

    @GetMapping
    public ResponseEntity<List<Watchlist>> getWatchlists(Authentication auth) {
        return ResponseEntity.ok(watchlistService.getUserWatchlists(auth.getName()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getWatchlist(Authentication auth, @PathVariable Long id) {
        return ResponseEntity.ok(watchlistService.getWatchlistWithPrices(auth.getName(), id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Watchlist> updateWatchlist(
            Authentication auth,
            @PathVariable Long id,
            @Valid @RequestBody WatchlistRequest request) {
        return ResponseEntity.ok(watchlistService.updateWatchlist(auth.getName(), id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteWatchlist(Authentication auth, @PathVariable Long id) {
        watchlistService.deleteWatchlist(auth.getName(), id);
        return ResponseEntity.ok(Map.of("message", "Watchlist deleted successfully"));
    }

    @PostMapping("/{watchlistId}/items")
    public ResponseEntity<WatchlistItem> addItem(
            Authentication auth,
            @PathVariable Long watchlistId,
            @Valid @RequestBody WatchlistItemRequest request) {
        return ResponseEntity.ok(watchlistService.addItem(auth.getName(), watchlistId, request));
    }

    @DeleteMapping("/{watchlistId}/items/{itemId}")
    public ResponseEntity<?> removeItem(
            Authentication auth,
            @PathVariable Long watchlistId,
            @PathVariable Long itemId) {
        watchlistService.removeItem(auth.getName(), watchlistId, itemId);
        return ResponseEntity.ok(Map.of("message", "Item removed from watchlist"));
    }
}