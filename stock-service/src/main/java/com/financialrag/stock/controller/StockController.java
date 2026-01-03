package com.financialrag.stock.controller;

import com.financialrag.stock.dto.StockQuote;
import com.financialrag.stock.service.StockApiService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/stocks")
@RequiredArgsConstructor
public class StockController {

    private final StockApiService stockApiService;

    @GetMapping("/quote/{symbol}")
    public ResponseEntity<StockQuote> getQuote(@PathVariable String symbol) {
        return ResponseEntity.ok(stockApiService.getQuote(symbol));
    }

    @GetMapping("/search")
    public ResponseEntity<List<StockQuote>> searchStocks(@RequestParam String query) {
        return ResponseEntity.ok(stockApiService.searchStocks(query));
    }

    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("Stock Service is running!");
    }
}