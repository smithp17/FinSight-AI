import { useState, useEffect } from 'react';
import { portfolioAPI } from '../services/api';
import {
  Briefcase, Plus, Trash2, TrendingUp, TrendingDown,
  Loader2, AlertCircle, X, FolderPlus, ChevronRight,
  ChevronDown
} from 'lucide-react';

const Portfolio = () => {
  const [portfolios, setPortfolios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedPortfolio, setExpandedPortfolio] = useState(null);
  const [portfolioDetails, setPortfolioDetails] = useState({});

  // Modals
  const [showCreatePortfolio, setShowCreatePortfolio] = useState(false);
  const [showAddHolding, setShowAddHolding] = useState(null); // portfolioId

  // Forms
  const [portfolioForm, setPortfolioForm] = useState({ name: '', description: '' });
  const [holdingForm, setHoldingForm] = useState({
    symbol: '',
    companyName: '',
    quantity: '',
    buyPrice: ''
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadPortfolios();
  }, []);

  const loadPortfolios = async () => {
    try {
      const response = await portfolioAPI.getAll();
      setPortfolios(response.data || []);
    } catch (error) {
      console.error('Error loading portfolios:', error);
    }
    setLoading(false);
  };

  const loadPortfolioDetails = async (portfolioId) => {
    try {
      const [detailRes, summaryRes] = await Promise.all([
        portfolioAPI.get(portfolioId),
        portfolioAPI.getSummary(portfolioId).catch(() => ({ data: {} }))
      ]);
      setPortfolioDetails(prev => ({
        ...prev,
        [portfolioId]: { ...detailRes.data, summary: summaryRes.data }
      }));
    } catch (error) {
      console.error('Error loading portfolio details:', error);
    }
  };

  const togglePortfolio = (portfolioId) => {
    if (expandedPortfolio === portfolioId) {
      setExpandedPortfolio(null);
    } else {
      setExpandedPortfolio(portfolioId);
      if (!portfolioDetails[portfolioId]) {
        loadPortfolioDetails(portfolioId);
      }
    }
  };

  const handleCreatePortfolio = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await portfolioAPI.create(portfolioForm.name, portfolioForm.description);
      setShowCreatePortfolio(false);
      setPortfolioForm({ name: '', description: '' });
      loadPortfolios();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create portfolio');
    }
    setSubmitting(false);
  };

  const handleAddHolding = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await portfolioAPI.addHolding(showAddHolding, {
        symbol: holdingForm.symbol.toUpperCase(),
        companyName: holdingForm.companyName,
        quantity: parseFloat(holdingForm.quantity),
        buyPrice: parseFloat(holdingForm.buyPrice),
      });
      const portfolioId = showAddHolding;
      setShowAddHolding(null);
      setHoldingForm({ symbol: '', companyName: '', quantity: '', buyPrice: '' });
      loadPortfolioDetails(portfolioId);
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Failed to add holding');
    }
    setSubmitting(false);
  };

  const handleDeletePortfolio = async (id) => {
    if (window.confirm('Delete this portfolio and all its holdings?')) {
      try {
        await portfolioAPI.delete(id);
        loadPortfolios();
        setPortfolioDetails(prev => {
          const updated = { ...prev };
          delete updated[id];
          return updated;
        });
        if (expandedPortfolio === id) {
          setExpandedPortfolio(null);
        }
      } catch (error) {
        alert('Failed to delete portfolio');
      }
    }
  };

  const handleDeleteHolding = async (portfolioId, holdingId) => {
    if (window.confirm('Remove this holding?')) {
      try {
        await portfolioAPI.deleteHolding(portfolioId, holdingId);
        loadPortfolioDetails(portfolioId);
      } catch (error) {
        alert('Failed to delete holding');
      }
    }
  };

  if (loading) {
    return <div className="loading-container"><Loader2 size={48} className="spinning" /></div>;
  }

  return (
      <div className="page-container">
        <div className="page-header">
          <div>
            <h1><Briefcase size={28} /> Portfolio</h1>
            <p>Manage your investment portfolios</p>
          </div>
          <button className="btn-primary" onClick={() => setShowCreatePortfolio(true)}>
            <FolderPlus size={20} /> Create Portfolio
          </button>
        </div>

        {portfolios.length === 0 ? (
            <div className="empty-state-large">
              <Briefcase size={64} />
              <h2>No portfolios yet</h2>
              <p>Create your first portfolio to start tracking investments</p>
              <button className="btn-primary" onClick={() => setShowCreatePortfolio(true)}>
                <FolderPlus size={20} /> Create Your First Portfolio
              </button>
            </div>
        ) : (
            <div className="portfolios-list">
              {portfolios.map((portfolio) => {
                const isExpanded = expandedPortfolio === portfolio.id;
                const details = portfolioDetails[portfolio.id];
                const holdings = details?.holdings || [];
                const summary = details?.summary || {};

                return (
                    <div key={portfolio.id} className={`portfolio-card ${isExpanded ? 'expanded' : ''}`}>
                      <div className="portfolio-header" onClick={() => togglePortfolio(portfolio.id)}>
                        <div className="portfolio-toggle">
                          {isExpanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                        </div>
                        <div className="portfolio-info">
                          <h3>{portfolio.name}</h3>
                          {portfolio.description && <p>{portfolio.description}</p>}
                        </div>
                        <div className="portfolio-actions" onClick={(e) => e.stopPropagation()}>
                          <button className="btn-icon" onClick={() => setShowAddHolding(portfolio.id)} title="Add Holding">
                            <Plus size={18} />
                          </button>
                          <button className="btn-icon danger" onClick={() => handleDeletePortfolio(portfolio.id)} title="Delete Portfolio">
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </div>

                      {isExpanded && (
                          <div className="portfolio-content">
                            {summary.totalValue !== undefined && (
                                <div className="portfolio-summary">
                                  <div className="summary-item">
                                    <span className="summary-label">Total Value</span>
                                    <span className="summary-value">${summary.totalValue?.toFixed(2) || '0.00'}</span>
                                  </div>
                                  <div className="summary-item">
                                    <span className="summary-label">Total Invested</span>
                                    <span className="summary-value">${summary.totalInvested?.toFixed(2) || '0.00'}</span>
                                  </div>
                                  <div className={`summary-item ${(summary.totalProfitLoss || 0) >= 0 ? 'positive' : 'negative'}`}>
                                    <span className="summary-label">P&L</span>
                                    <span className="summary-value">
                            {(summary.totalProfitLoss || 0) >= 0 ? '+' : ''}
                                      ${summary.totalProfitLoss?.toFixed(2) || '0.00'}
                                      ({summary.totalProfitLossPercent?.toFixed(2) || '0.00'}%)
                          </span>
                                  </div>
                                </div>
                            )}

                            {holdings.length === 0 ? (
                                <div className="empty-holdings">
                                  <p>No holdings in this portfolio</p>
                                  <button className="btn-secondary" onClick={() => setShowAddHolding(portfolio.id)}>
                                    <Plus size={16} /> Add Your First Holding
                                  </button>
                                </div>
                            ) : (
                                <div className="holdings-table">
                                  <table>
                                    <thead>
                                    <tr>
                                      <th>Symbol</th>
                                      <th>Company</th>
                                      <th>Quantity</th>
                                      <th>Buy Price</th>
                                      <th>Current</th>
                                      <th>Value</th>
                                      <th>P&L</th>
                                      <th></th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {holdings.map((holding) => {
                                      const currentPrice = holding.currentPrice || holding.buyPrice;
                                      const value = currentPrice * holding.quantity;
                                      const invested = holding.buyPrice * holding.quantity;
                                      const pl = value - invested;
                                      const plPercent = invested > 0 ? (pl / invested) * 100 : 0;

                                      return (
                                          <tr key={holding.id}>
                                            <td><span className="symbol-badge">{holding.symbol}</span></td>
                                            <td className="company-name">{holding.companyName}</td>
                                            <td>{holding.quantity}</td>
                                            <td>${holding.buyPrice?.toFixed(2)}</td>
                                            <td>${currentPrice?.toFixed(2)}</td>
                                            <td><strong>${value.toFixed(2)}</strong></td>
                                            <td>
                                    <span className={`pl-badge ${pl >= 0 ? 'positive' : 'negative'}`}>
                                      {pl >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                                      {pl >= 0 ? '+' : ''}${pl.toFixed(2)} ({plPercent.toFixed(2)}%)
                                    </span>
                                            </td>
                                            <td>
                                              <button
                                                  className="btn-icon danger small"
                                                  onClick={() => handleDeleteHolding(portfolio.id, holding.id)}
                                              >
                                                <Trash2 size={14} />
                                              </button>
                                            </td>
                                          </tr>
                                      );
                                    })}
                                    </tbody>
                                  </table>
                                </div>
                            )}
                          </div>
                      )}
                    </div>
                );
              })}
            </div>
        )}

        {/* Create Portfolio Modal */}
        {showCreatePortfolio && (
            <div className="modal-overlay" onClick={() => setShowCreatePortfolio(false)}>
              <div className="modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                  <h2><FolderPlus size={24} /> Create Portfolio</h2>
                  <button className="btn-icon" onClick={() => setShowCreatePortfolio(false)}><X size={20} /></button>
                </div>
                <form onSubmit={handleCreatePortfolio}>
                  <div className="form-group">
                    <label>Portfolio Name *</label>
                    <input
                        type="text"
                        placeholder="e.g., Tech Stocks, Retirement"
                        value={portfolioForm.name}
                        onChange={(e) => setPortfolioForm({ ...portfolioForm, name: e.target.value })}
                        required
                    />
                  </div>
                  <div className="form-group">
                    <label>Description (optional)</label>
                    <textarea
                        placeholder="What's this portfolio for?"
                        value={portfolioForm.description}
                        onChange={(e) => setPortfolioForm({ ...portfolioForm, description: e.target.value })}
                        rows={3}
                    />
                  </div>
                  {error && <div className="error-message"><AlertCircle size={16} /> {error}</div>}
                  <button type="submit" className="btn-primary full-width" disabled={submitting}>
                    {submitting ? <Loader2 size={20} className="spinning" /> : 'Create Portfolio'}
                  </button>
                </form>
              </div>
            </div>
        )}

        {/* Add Holding Modal */}
        {showAddHolding && (
            <div className="modal-overlay" onClick={() => setShowAddHolding(null)}>
              <div className="modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                  <h2><Plus size={24} /> Add Holding</h2>
                  <button className="btn-icon" onClick={() => setShowAddHolding(null)}><X size={20} /></button>
                </div>
                <form onSubmit={handleAddHolding}>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Stock Symbol *</label>
                      <input
                          type="text"
                          placeholder="e.g., AAPL"
                          value={holdingForm.symbol}
                          onChange={(e) => setHoldingForm({ ...holdingForm, symbol: e.target.value })}
                          required
                      />
                    </div>
                    <div className="form-group">
                      <label>Company Name *</label>
                      <input
                          type="text"
                          placeholder="e.g., Apple Inc."
                          value={holdingForm.companyName}
                          onChange={(e) => setHoldingForm({ ...holdingForm, companyName: e.target.value })}
                          required
                      />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Quantity *</label>
                      <input
                          type="number"
                          placeholder="0"
                          value={holdingForm.quantity}
                          onChange={(e) => setHoldingForm({ ...holdingForm, quantity: e.target.value })}
                          required
                          min="0.01"
                          step="0.01"
                      />
                    </div>
                    <div className="form-group">
                      <label>Buy Price ($) *</label>
                      <input
                          type="number"
                          placeholder="0.00"
                          value={holdingForm.buyPrice}
                          onChange={(e) => setHoldingForm({ ...holdingForm, buyPrice: e.target.value })}
                          required
                          min="0.01"
                          step="0.01"
                      />
                    </div>
                  </div>
                  {error && <div className="error-message"><AlertCircle size={16} /> {error}</div>}
                  <button type="submit" className="btn-primary full-width" disabled={submitting}>
                    {submitting ? <Loader2 size={20} className="spinning" /> : 'Add Holding'}
                  </button>
                </form>
              </div>
            </div>
        )}
      </div>
  );
};

export default Portfolio;