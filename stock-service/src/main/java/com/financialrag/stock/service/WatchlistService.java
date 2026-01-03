package com.financialrag.stock.service;

import com.financialrag.stock.dto.StockQuote;
import com.financialrag.stock.dto.WatchlistItemRequest;
import com.financialrag.stock.dto.WatchlistRequest;
import com.financialrag.stock.entity.Watchlist;
import com.financialrag.stock.entity.WatchlistItem;
import com.financialrag.stock.repository.WatchlistItemRepository;
import com.financialrag.stock.repository.WatchlistRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class WatchlistService {

    private final WatchlistRepository watchlistRepository;
    private final WatchlistItemRepository watchlistItemRepository;
    private final StockApiService stockApiService;

    public Watchlist createWatchlist(String userEmail, WatchlistRequest request) {
        Watchlist watchlist = Watchlist.builder()
                .userEmail(userEmail)
                .name(request.getName())
                .build();
        return watchlistRepository.save(watchlist);
    }

    public List<Watchlist> getUserWatchlists(String userEmail) {
        return watchlistRepository.findByUserEmailOrderByCreatedAtDesc(userEmail);
    }

    public Watchlist getWatchlist(String userEmail, Long watchlistId) {
        return watchlistRepository.findByIdAndUserEmail(watchlistId, userEmail)
                .orElseThrow(() -> new RuntimeException("Watchlist not found"));
    }

    public Watchlist updateWatchlist(String userEmail, Long watchlistId, WatchlistRequest request) {
        Watchlist watchlist = getWatchlist(userEmail, watchlistId);
        watchlist.setName(request.getName());
        return watchlistRepository.save(watchlist);
    }

    @Transactional
    public void deleteWatchlist(String userEmail, Long watchlistId) {
        Watchlist watchlist = getWatchlist(userEmail, watchlistId);
        watchlistRepository.delete(watchlist); // Cascade deletes items
    }

    public WatchlistItem addItem(String userEmail, Long watchlistId, WatchlistItemRequest request) {
        Watchlist watchlist = getWatchlist(userEmail, watchlistId);

        WatchlistItem item = WatchlistItem.builder()
                .watchlist(watchlist)
                .symbol(request.getSymbol().toUpperCase())
                .companyName(request.getCompanyName())
                .targetPrice(request.getTargetPrice())
                .notes(request.getNotes())
                .build();

        return watchlistItemRepository.save(item);
    }

    public void removeItem(String userEmail, Long watchlistId, Long itemId) {
        getWatchlist(userEmail, watchlistId); // Verify ownership
        watchlistItemRepository.deleteById(itemId);
    }

    public Map<String, Object> getWatchlistWithPrices(String userEmail, Long watchlistId) {
        Watchlist watchlist = getWatchlist(userEmail, watchlistId);
        
        Map<String, Object> result = new HashMap<>();
        result.put("id", watchlist.getId());
        result.put("name", watchlist.getName());

        List<Map<String, Object>> itemsWithPrices = watchlist.getItems().stream()
                .map(item -> {
                    Map<String, Object> itemMap = new HashMap<>();
                    itemMap.put("id", item.getId());
                    itemMap.put("symbol", item.getSymbol());
                    itemMap.put("companyName", item.getCompanyName());
                    itemMap.put("targetPrice", item.getTargetPrice());
                    itemMap.put("notes", item.getNotes());
                    itemMap.put("addedAt", item.getAddedAt());

                    try {
                        StockQuote quote = stockApiService.getQuote(item.getSymbol());
                        itemMap.put("currentPrice", quote.getCurrentPrice());
                        itemMap.put("change", quote.getChange());
                        itemMap.put("changePercent", quote.getChangePercent());
                        
                        if (item.getTargetPrice() != null) {
                            itemMap.put("targetReached", quote.getCurrentPrice().compareTo(item.getTargetPrice()) >= 0);
                        }
                    } catch (Exception e) {
                        log.warn("Could not fetch quote for {}", item.getSymbol());
                    }

                    return itemMap;
                })
                .toList();

        result.put("items", itemsWithPrices);
        return result;
    }
}