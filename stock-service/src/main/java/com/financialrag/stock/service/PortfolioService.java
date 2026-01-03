package com.financialrag.stock.service;

import com.financialrag.stock.dto.HoldingRequest;
import com.financialrag.stock.dto.PortfolioRequest;
import com.financialrag.stock.dto.StockQuote;
import com.financialrag.stock.entity.Holding;
import com.financialrag.stock.entity.Portfolio;
import com.financialrag.stock.repository.HoldingRepository;
import com.financialrag.stock.repository.PortfolioRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class PortfolioService {

    private final PortfolioRepository portfolioRepository;
    private final HoldingRepository holdingRepository;
    private final StockApiService stockApiService;

    public Portfolio createPortfolio(String userEmail, PortfolioRequest request) {
        if (portfolioRepository.existsByNameAndUserEmail(request.getName(), userEmail)) {
            throw new RuntimeException("Portfolio with this name already exists");
        }

        Portfolio portfolio = Portfolio.builder()
                .userEmail(userEmail)
                .name(request.getName())
                .description(request.getDescription())
                .build();

        return portfolioRepository.save(portfolio);
    }

    public List<Portfolio> getUserPortfolios(String userEmail) {
        return portfolioRepository.findByUserEmailOrderByCreatedAtDesc(userEmail);
    }

    public Portfolio getPortfolio(String userEmail, Long portfolioId) {
        return portfolioRepository.findByIdAndUserEmail(portfolioId, userEmail)
                .orElseThrow(() -> new RuntimeException("Portfolio not found"));
    }

    public Portfolio updatePortfolio(String userEmail, Long portfolioId, PortfolioRequest request) {
        Portfolio portfolio = getPortfolio(userEmail, portfolioId);
        portfolio.setName(request.getName());
        portfolio.setDescription(request.getDescription());
        return portfolioRepository.save(portfolio);
    }

    @Transactional
    public void deletePortfolio(String userEmail, Long portfolioId) {
        Portfolio portfolio = getPortfolio(userEmail, portfolioId);
        portfolioRepository.delete(portfolio); // Cascade deletes holdings
    }

    // Holding operations
    public Holding addHolding(String userEmail, Long portfolioId, HoldingRequest request) {
        Portfolio portfolio = getPortfolio(userEmail, portfolioId);

        Holding holding = Holding.builder()
                .portfolio(portfolio)
                .symbol(request.getSymbol().toUpperCase())
                .companyName(request.getCompanyName())
                .quantity(request.getQuantity())
                .buyPrice(request.getBuyPrice())
                .buyDate(request.getBuyDate())
                .notes(request.getNotes())
                .build();

        return holdingRepository.save(holding);
    }

    public Holding updateHolding(String userEmail, Long portfolioId, Long holdingId, HoldingRequest request) {
        getPortfolio(userEmail, portfolioId); // Verify ownership
        
        Holding holding = holdingRepository.findById(holdingId)
                .orElseThrow(() -> new RuntimeException("Holding not found"));

        holding.setSymbol(request.getSymbol().toUpperCase());
        holding.setCompanyName(request.getCompanyName());
        holding.setQuantity(request.getQuantity());
        holding.setBuyPrice(request.getBuyPrice());
        holding.setBuyDate(request.getBuyDate());
        holding.setNotes(request.getNotes());

        return holdingRepository.save(holding);
    }

    public void deleteHolding(String userEmail, Long portfolioId, Long holdingId) {
        getPortfolio(userEmail, portfolioId); // Verify ownership
        holdingRepository.deleteById(holdingId);
    }

    // Portfolio analytics
    public Map<String, Object> getPortfolioSummary(String userEmail, Long portfolioId) {
        Portfolio portfolio = getPortfolio(userEmail, portfolioId);
        List<Holding> holdings = portfolio.getHoldings();

        BigDecimal totalInvested = BigDecimal.ZERO;
        BigDecimal totalCurrentValue = BigDecimal.ZERO;
        Map<String, Object> holdingDetails = new HashMap<>();

        for (Holding holding : holdings) {
            BigDecimal invested = holding.getBuyPrice().multiply(holding.getQuantity());
            totalInvested = totalInvested.add(invested);

            try {
                StockQuote quote = stockApiService.getQuote(holding.getSymbol());
                BigDecimal currentValue = quote.getCurrentPrice().multiply(holding.getQuantity());
                totalCurrentValue = totalCurrentValue.add(currentValue);

                Map<String, Object> detail = new HashMap<>();
                detail.put("symbol", holding.getSymbol());
                detail.put("quantity", holding.getQuantity());
                detail.put("buyPrice", holding.getBuyPrice());
                detail.put("currentPrice", quote.getCurrentPrice());
                detail.put("invested", invested);
                detail.put("currentValue", currentValue);
                detail.put("profitLoss", currentValue.subtract(invested));
                detail.put("profitLossPercent", invested.compareTo(BigDecimal.ZERO) != 0 
                        ? currentValue.subtract(invested).divide(invested, 4, RoundingMode.HALF_UP).multiply(BigDecimal.valueOf(100))
                        : BigDecimal.ZERO);

                holdingDetails.put(holding.getSymbol(), detail);
            } catch (Exception e) {
                log.warn("Could not fetch quote for {}: {}", holding.getSymbol(), e.getMessage());
            }
        }

        BigDecimal totalProfitLoss = totalCurrentValue.subtract(totalInvested);
        BigDecimal totalProfitLossPercent = totalInvested.compareTo(BigDecimal.ZERO) != 0
                ? totalProfitLoss.divide(totalInvested, 4, RoundingMode.HALF_UP).multiply(BigDecimal.valueOf(100))
                : BigDecimal.ZERO;

        Map<String, Object> summary = new HashMap<>();
        summary.put("portfolioId", portfolio.getId());
        summary.put("portfolioName", portfolio.getName());
        summary.put("totalInvested", totalInvested);
        summary.put("totalCurrentValue", totalCurrentValue);
        summary.put("totalProfitLoss", totalProfitLoss);
        summary.put("totalProfitLossPercent", totalProfitLossPercent);
        summary.put("holdingCount", holdings.size());
        summary.put("holdings", holdingDetails);

        return summary;
    }
}