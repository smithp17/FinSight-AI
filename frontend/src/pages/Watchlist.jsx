import { useState, useEffect } from 'react';
import { watchlistAPI, stockAPI } from '../services/api';
import { Eye, Trash2, Loader2, TrendingUp, TrendingDown, RefreshCw } from 'lucide-react';

const Watchlist = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [watchlistId, setWatchlistId] = useState(null);

  useEffect(() => {
    loadWatchlist();
  }, []);

  const loadWatchlist = async () => {
    try {
      // Get all watchlists
      const response = await watchlistAPI.getAll();
      const watchlists = response.data || [];

      if (watchlists.length > 0) {
        // Get items from first watchlist
        const detailRes = await watchlistAPI.get(watchlists[0].id);
        setWatchlistId(watchlists[0].id);
        setItems(detailRes.data?.items || []);
      }
    } catch (error) {
      console.error('Error loading watchlist:', error);
    }
    setLoading(false);
  };

  const refreshPrices = async () => {
    setRefreshing(true);
    try {
      // Reload watchlist data
      if (watchlistId) {
        const detailRes = await watchlistAPI.get(watchlistId);
        setItems(detailRes.data?.items || []);
      }
    } catch (error) {
      console.error('Error refreshing:', error);
    }
    setRefreshing(false);
  };

  const handleDelete = async (itemId) => {
    if (!window.confirm('Remove from watchlist?')) return;
    try {
      await watchlistAPI.deleteItem(watchlistId, itemId);
      setItems(items.filter(item => item.id !== itemId));
    } catch (error) {
      alert('Failed to remove');
    }
  };

  if (loading) {
    return <div className="loading-container"><Loader2 size={48} className="spinning" /></div>;
  }

  return (
      <div className="page-container">
        <div className="page-header">
          <div>
            <h1><Eye size={28} /> My Watchlist</h1>
            <p>Stocks you're monitoring</p>
          </div>
          <button className="btn-secondary" onClick={refreshPrices} disabled={refreshing}>
            <RefreshCw size={18} className={refreshing ? 'spinning' : ''} /> Refresh
          </button>
        </div>

        {items.length === 0 ? (
            <div className="empty-state-large">
              <Eye size={64} />
              <h2>Your watchlist is empty</h2>
              <p>Search for stocks and add them to your watchlist</p>
              <a href="/stocks" className="btn-primary">
                <TrendingUp size={20} /> Search Stocks
              </a>
            </div>
        ) : (
            <div className="watchlist-grid">
              {items.map((item) => (
                  <div key={item.id} className="stock-card">
                    <div className="stock-card-header">
                      <span className="stock-symbol">{item.symbol}</span>
                      <button
                          className="btn-icon danger small"
                          onClick={() => handleDelete(item.id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <div className="stock-company">{item.companyName}</div>
                    <div className="stock-price">
                      ${item.currentPrice?.toFixed(2) || 'N/A'}
                    </div>
                    {item.priceChange !== undefined && (
                        <div className={`stock-change ${item.priceChange >= 0 ? 'positive' : 'negative'}`}>
                          {item.priceChange >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                          {item.priceChange >= 0 ? '+' : ''}{item.priceChange?.toFixed(2)}%
                        </div>
                    )}
                    {item.notes && <div className="stock-notes">{item.notes}</div>}
                  </div>
              ))}
            </div>
        )}
      </div>
  );
};

export default Watchlist;