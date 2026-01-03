import { useState, useEffect } from 'react';
import { stockAPI, watchlistAPI } from '../services/api';
import {
  TrendingUp, Search, Loader2, Eye, AlertCircle,
  ArrowUp, ArrowDown, CheckCircle
} from 'lucide-react';

const Stocks = () => {
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(false);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [defaultWatchlist, setDefaultWatchlist] = useState(null);

  useEffect(() => {
    loadWatchlists();
  }, []);

  const loadWatchlists = async () => {
    try {
      const response = await watchlistAPI.getAll();
      const lists = response.data || [];
      if (lists.length > 0) {
        setDefaultWatchlist(lists[0]);
      }
    } catch (error) {
      console.error('Error loading watchlists:', error);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setError('');
    setSearchResults([]);
    setQuote(null);
    try {
      const response = await stockAPI.search(query);
      // API returns array directly
      setSearchResults(response.data || []);
    } catch (err) {
      setError('Search failed. Please try again.');
    }
    setLoading(false);
  };

  const getQuote = async (symbol, companyName) => {
    setQuoteLoading(true);
    setError('');
    setQuote(null);
    try {
      const response = await stockAPI.getQuote(symbol);
      // Spread response.data first, then override symbol and companyName
      setQuote({
        ...response.data,
        symbol,
        companyName: companyName || response.data?.companyName || symbol,
      });
    } catch (err) {
      setError('Failed to get quote');
    }
    setQuoteLoading(false);
  };

  const addToWatchlist = async () => {
    if (!quote) return;
    setError('');

    try {
      let watchlistId = defaultWatchlist?.id;

      // Create default watchlist if none exists
      if (!watchlistId) {
        const createRes = await watchlistAPI.create('My Watchlist');
        watchlistId = createRes.data.id;
        setDefaultWatchlist(createRes.data);
      }

      await watchlistAPI.addItem(
          watchlistId,
          quote.symbol,
          quote.companyName,
          ''
      );

      setSuccess(`${quote.symbol} added to watchlist!`);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.response?.data?.error || 'Failed to add to watchlist';
      if (errorMsg.toLowerCase().includes('already')) {
        setError(`${quote.symbol} is already in your watchlist`);
      } else {
        setError(errorMsg);
      }
    }
  };

  return (
      <div className="page-container">
        <div className="page-header">
          <div>
            <h1><TrendingUp size={28} /> Stock Search</h1>
            <p>Search stocks and add to your watchlist</p>
          </div>
        </div>

        <div className="search-section">
          <form onSubmit={handleSearch} className="search-form">
            <div className="search-input-wrapper">
              <Search size={20} />
              <input
                  type="text"
                  placeholder="Search by company name or symbol (e.g., Tesla, AAPL)..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? <Loader2 size={20} className="spinning" /> : 'Search'}
            </button>
          </form>
        </div>

        {error && <div className="error-banner"><AlertCircle size={16} /> {error}</div>}
        {success && <div className="success-banner"><CheckCircle size={16} /> {success}</div>}

        <div className="stocks-layout">
          {/* Search Results */}
          {searchResults.length > 0 && (
              <div className="search-results-panel">
                <h3>Search Results ({searchResults.length})</h3>
                <div className="results-list">
                  {searchResults.slice(0, 15).map((result, index) => (
                      <div
                          key={index}
                          className={`result-item ${quote?.symbol === result.symbol ? 'active' : ''}`}
                          onClick={() => getQuote(result.symbol, result.companyName)}
                      >
                        <div className="result-symbol">{result.symbol}</div>
                        <div className="result-name">{result.companyName}</div>
                      </div>
                  ))}
                </div>
              </div>
          )}

          {/* Quote Display */}
          <div className="quote-panel">
            {quoteLoading && (
                <div className="quote-loading">
                  <Loader2 size={32} className="spinning" />
                  <p>Loading quote...</p>
                </div>
            )}

            {!quote && !quoteLoading && searchResults.length === 0 && (
                <div className="quote-placeholder">
                  <TrendingUp size={48} />
                  <h3>Search for a stock</h3>
                  <p>Enter a company name or symbol to see real-time quotes</p>
                </div>
            )}

            {!quote && !quoteLoading && searchResults.length > 0 && (
                <div className="quote-placeholder">
                  <TrendingUp size={48} />
                  <h3>Select a stock</h3>
                  <p>Click on a search result to see the quote</p>
                </div>
            )}

            {quote && !quoteLoading && (
                <div className="quote-card">
                  <div className="quote-header">
                    <div>
                      <h2>{quote.symbol}</h2>
                      <span className="quote-company">{quote.companyName}</span>
                    </div>
                    <button className="btn-primary" onClick={addToWatchlist}>
                      <Eye size={18} /> Add to Watchlist
                    </button>
                  </div>

                  <div className="quote-price-section">
                    <div className="current-price">
                      <span className="price-label">Current Price</span>
                      <span className="price-value">
                    ${quote.currentPrice?.toFixed(2) || quote.c?.toFixed(2) || 'N/A'}
                  </span>
                    </div>
                    {(quote.change !== null || quote.d !== undefined) && (
                        <div className={`price-change ${(quote.change || quote.d || 0) >= 0 ? 'positive' : 'negative'}`}>
                          {(quote.change || quote.d || 0) >= 0 ? <ArrowUp size={24} /> : <ArrowDown size={24} />}
                          <span>
                      ${Math.abs(quote.change || quote.d || 0).toFixed(2)}
                            ({(quote.changePercent || quote.dp || 0).toFixed(2)}%)
                    </span>
                        </div>
                    )}
                  </div>

                  <div className="quote-details">
                    <div className="detail-item">
                      <span className="detail-label">Open</span>
                      <span className="detail-value">${quote.open?.toFixed(2) || quote.o?.toFixed(2) || 'N/A'}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">High</span>
                      <span className="detail-value">${quote.high?.toFixed(2) || quote.h?.toFixed(2) || 'N/A'}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Low</span>
                      <span className="detail-value">${quote.low?.toFixed(2) || quote.l?.toFixed(2) || 'N/A'}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Prev Close</span>
                      <span className="detail-value">${quote.previousClose?.toFixed(2) || quote.pc?.toFixed(2) || 'N/A'}</span>
                    </div>
                  </div>
                </div>
            )}
          </div>
        </div>
      </div>
  );
};

export default Stocks;