import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { watchlistAPI, documentAPI } from '../services/api';
import {
  Eye, FileText, TrendingUp, Sparkles, ArrowRight
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [watchlistCount, setWatchlistCount] = useState(0);
  const [documentCount, setDocumentCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [watchRes, docRes] = await Promise.all([
        watchlistAPI.getAll().catch(() => ({ data: [] })),
        documentAPI.getAll().catch(() => ({ data: [] })),
      ]);

      // Count items in first watchlist
      const watchlists = watchRes.data || [];
      if (watchlists.length > 0) {
        const detail = await watchlistAPI.get(watchlists[0].id).catch(() => ({ data: { items: [] } }));
        setWatchlistCount(detail.data?.items?.length || 0);
      }

      setDocumentCount((docRes.data || []).length);
    } catch (error) {
      console.error('Error loading data:', error);
    }
    setLoading(false);
  };

  return (
      <div className="page-container">
        <div className="page-header">
          <div>
            <h1>Welcome, {user?.firstName}! 👋</h1>
            <p>Your financial dashboard</p>
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-card gradient-1">
            <div className="stat-icon"><Eye size={24} /></div>
            <div className="stat-content">
              <span className="stat-label">Watching</span>
              <span className="stat-value">{watchlistCount} stocks</span>
            </div>
          </div>

          <div className="stat-card gradient-2">
            <div className="stat-icon"><FileText size={24} /></div>
            <div className="stat-content">
              <span className="stat-label">Documents</span>
              <span className="stat-value">{documentCount}</span>
            </div>
          </div>

          <div className="stat-card gradient-3">
            <div className="stat-icon"><Sparkles size={24} /></div>
            <div className="stat-content">
              <span className="stat-label">AI Assistant</span>
              <span className="stat-value">Ready</span>
            </div>
          </div>
        </div>

        <div className="quick-actions">
          <h3>Quick Actions</h3>
          <div className="actions-grid">
            <Link to="/stocks" className="action-card">
              <TrendingUp size={28} />
              <span>Search Stocks</span>
              <p>Find and track stocks</p>
            </Link>
            <Link to="/watchlist" className="action-card">
              <Eye size={28} />
              <span>My Watchlist</span>
              <p>View watched stocks</p>
            </Link>
            <Link to="/documents" className="action-card">
              <FileText size={28} />
              <span>Documents</span>
              <p>Upload & analyze</p>
            </Link>
            <Link to="/ask-ai" className="action-card">
              <Sparkles size={28} />
              <span>Ask AI</span>
              <p>Financial questions</p>
            </Link>
          </div>
        </div>
      </div>
  );
};

export default Dashboard;