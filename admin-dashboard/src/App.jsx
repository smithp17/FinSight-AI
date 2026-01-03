import { useState, useEffect, useRef } from 'react';
import { authAPI, adminAPI, documentAPI } from './api';
import {
  Users, Activity, FileText, Shield, Trash2, RefreshCw, LogOut,
  DollarSign, TrendingUp, Database, Server, CheckCircle, XCircle,
  ChevronRight, Sparkles, BarChart3, PieChart, Zap
} from 'lucide-react';
import './App.css';

// Animated Counter Component
const AnimatedCounter = ({ end, duration = 2000, prefix = '', suffix = '' }) => {
  const [count, setCount] = useState(0);
  const countRef = useRef(null);

  useEffect(() => {
    const startTime = Date.now();
    const endValue = parseFloat(end) || 0;

    const updateCount = () => {
      const now = Date.now();
      const progress = Math.min((now - startTime) / duration, 1);
      const easeOut = 1 - Math.pow(1 - progress, 3);
      setCount(easeOut * endValue);

      if (progress < 1) {
        countRef.current = requestAnimationFrame(updateCount);
      }
    };

    countRef.current = requestAnimationFrame(updateCount);
    return () => cancelAnimationFrame(countRef.current);
  }, [end, duration]);

  return <span>{prefix}{typeof end === 'number' ? Math.floor(count) : count.toFixed(2)}{suffix}</span>;
};

// Stars Background Component
const StarsBackground = () => {
  return (
      <div className="stars-container">
        {[...Array(100)].map((_, i) => (
            <div
                key={i}
                className="star"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  animationDelay: `${Math.random() * 3}s`,
                  animationDuration: `${2 + Math.random() * 3}s`
                }}
            />
        ))}
        {[...Array(20)].map((_, i) => (
            <div
                key={`shooting-${i}`}
                className="shooting-star"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 50}%`,
                  animationDelay: `${Math.random() * 10}s`
                }}
            />
        ))}
      </div>
  );
};

// Floating Money Icons
const FloatingMoney = () => {
  const symbols = ['$', '€', '£', '¥', '₿', '📈', '💰', '💎'];
  return (
      <div className="floating-money">
        {[...Array(15)].map((_, i) => (
            <span
                key={i}
                className="money-symbol"
                style={{
                  left: `${Math.random() * 100}%`,
                  animationDelay: `${Math.random() * 10}s`,
                  animationDuration: `${15 + Math.random() * 10}s`,
                  fontSize: `${12 + Math.random() * 20}px`,
                  opacity: 0.1 + Math.random() * 0.2
                }}
            >
          {symbols[Math.floor(Math.random() * symbols.length)]}
        </span>
        ))}
      </div>
  );
};

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Data states
  const [users, setUsers] = useState([]);
  const [userStats, setUserStats] = useState(null);
  const [health, setHealth] = useState(null);
  const [docStats, setDocStats] = useState(null);

  // Login form
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      checkAuth();
    }
  }, []);

  const checkAuth = async () => {
    try {
      const response = await authAPI.me();
      if (response.data.role === 'ADMIN') {
        setUser(response.data);
        setIsLoggedIn(true);
        loadDashboardData();
      } else {
        setError('Admin access required');
        localStorage.removeItem('token');
      }
    } catch (err) {
      localStorage.removeItem('token');
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoginLoading(true);
    try {
      const response = await authAPI.login(email, password);
      localStorage.setItem('token', response.data.token);
      await checkAuth();
    } catch (err) {
      setError('Invalid credentials or not an admin');
    }
    setLoginLoading(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsLoggedIn(false);
    setUser(null);
  };

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [usersRes, statsRes, healthRes, docRes] = await Promise.all([
        adminAPI.getUsers(),
        adminAPI.getUserStats(),
        adminAPI.getServicesHealth(),
        documentAPI.getStats(),
      ]);
      setUsers(usersRes.data);
      setUserStats(statsRes.data);
      setHealth(healthRes.data);
      setDocStats(docRes.data);
    } catch (err) {
      console.error('Error loading data:', err);
    }
    setLoading(false);
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await adminAPI.updateUserRole(userId, newRole);
      loadDashboardData();
    } catch (err) {
      alert('Failed to update role');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await adminAPI.deleteUser(userId);
        loadDashboardData();
      } catch (err) {
        alert('Failed to delete user');
      }
    }
  };

  if (!isLoggedIn) {
    return (
        <div className="login-container">
          <StarsBackground />
          <FloatingMoney />
          <div className="login-box">
            <div className="login-logo">
              <div className="logo-icon">
                <DollarSign size={40} />
              </div>
              <h1>FinSight AI</h1>
              <p>Administration Portal</p>
            </div>
            <form onSubmit={handleLogin}>
              <div className="input-group">
                <input
                    type="email"
                    placeholder="Admin Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />
                <div className="input-glow"></div>
              </div>
              <div className="input-group">
                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />
                <div className="input-glow"></div>
              </div>
              {error && <div className="error"><XCircle size={16} /> {error}</div>}
              <button type="submit" disabled={loginLoading}>
                {loginLoading ? (
                    <RefreshCw size={20} className="spinning" />
                ) : (
                    <>Access Dashboard <ChevronRight size={20} /></>
                )}
              </button>
            </form>
            <div className="login-footer">
              <Sparkles size={14} /> Powered by AI
            </div>
          </div>
        </div>
    );
  }

  return (
      <div className="admin-container">
        <StarsBackground />
        <FloatingMoney />

        <aside className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
          <div className="sidebar-header">
            <div className="logo">
              <DollarSign size={28} />
              {!sidebarCollapsed && <span>FinSight AI</span>}
            </div>
            <button className="collapse-btn" onClick={() => setSidebarCollapsed(!sidebarCollapsed)}>
              <ChevronRight size={20} className={sidebarCollapsed ? 'rotated' : ''} />
            </button>
          </div>

          <nav>
            <button
                className={activeTab === 'dashboard' ? 'active' : ''}
                onClick={() => setActiveTab('dashboard')}
            >
              <BarChart3 size={20} />
              {!sidebarCollapsed && <span>Dashboard</span>}
            </button>
            <button
                className={activeTab === 'users' ? 'active' : ''}
                onClick={() => setActiveTab('users')}
            >
              <Users size={20} />
              {!sidebarCollapsed && <span>Users</span>}
            </button>
            <button
                className={activeTab === 'health' ? 'active' : ''}
                onClick={() => setActiveTab('health')}
            >
              <Server size={20} />
              {!sidebarCollapsed && <span>Services</span>}
            </button>
            <button
                className={activeTab === 'documents' ? 'active' : ''}
                onClick={() => setActiveTab('documents')}
            >
              <Database size={20} />
              {!sidebarCollapsed && <span>Storage</span>}
            </button>
          </nav>

          <div className="sidebar-footer">
            {!sidebarCollapsed && (
                <div className="user-info">
                  <div className="avatar">{user?.firstName?.[0]}{user?.lastName?.[0]}</div>
                  <div className="user-details">
                    <span className="user-name">{user?.firstName}</span>
                    <span className="user-role">Administrator</span>
                  </div>
                </div>
            )}
            <button onClick={handleLogout} className="logout-btn">
              <LogOut size={18} />
              {!sidebarCollapsed && <span>Logout</span>}
            </button>
          </div>
        </aside>

        <main className="main-content">
          <header className="main-header">
            <div className="header-left">
              <h1>
                {activeTab === 'dashboard' && <><BarChart3 size={28} /> Dashboard</>}
                {activeTab === 'users' && <><Users size={28} /> User Management</>}
                {activeTab === 'health' && <><Server size={28} /> Service Health</>}
                {activeTab === 'documents' && <><Database size={28} /> Document Storage</>}
              </h1>
              <p className="header-subtitle">
                {activeTab === 'dashboard' && 'Overview of your financial platform'}
                {activeTab === 'users' && 'Manage user accounts and permissions'}
                {activeTab === 'health' && 'Monitor microservices status'}
                {activeTab === 'documents' && 'Track document uploads and storage'}
              </p>
            </div>
            <button onClick={loadDashboardData} className="refresh-btn" disabled={loading}>
              <RefreshCw size={18} className={loading ? 'spinning' : ''} />
              <span>Refresh</span>
            </button>
          </header>

          <div className="content-area">
            {activeTab === 'dashboard' && (
                <div className="dashboard fade-in">
                  <div className="stats-grid">
                    <div className="stat-card gradient-1">
                      <div className="stat-icon"><Users size={24} /></div>
                      <div className="stat-content">
                        <span className="stat-label">Total Users</span>
                        <span className="stat-value">
                      <AnimatedCounter end={userStats?.totalUsers || 0} />
                    </span>
                      </div>
                      <div className="stat-trend up">
                        <TrendingUp size={16} /> Active
                      </div>
                    </div>

                    <div className="stat-card gradient-2">
                      <div className="stat-icon"><Shield size={24} /></div>
                      <div className="stat-content">
                        <span className="stat-label">Administrators</span>
                        <span className="stat-value">
                      <AnimatedCounter end={userStats?.admins || 0} />
                    </span>
                      </div>
                      <div className="stat-trend"><Zap size={16} /> Secure</div>
                    </div>

                    <div className="stat-card gradient-3">
                      <div className="stat-icon"><FileText size={24} /></div>
                      <div className="stat-content">
                        <span className="stat-label">Documents</span>
                        <span className="stat-value">
                      <AnimatedCounter end={docStats?.totalDocuments || 0} />
                    </span>
                      </div>
                      <div className="stat-trend"><Database size={16} /> Indexed</div>
                    </div>

                    <div className="stat-card gradient-4">
                      <div className="stat-icon"><Database size={24} /></div>
                      <div className="stat-content">
                        <span className="stat-label">Storage Used</span>
                        <span className="stat-value">
                      <AnimatedCounter end={parseFloat(docStats?.totalSizeMB) || 0} suffix=" MB" />
                    </span>
                      </div>
                      <div className="stat-trend"><PieChart size={16} /> Optimized</div>
                    </div>
                  </div>

                  <div className="dashboard-grid">
                    <div className="card services-overview">
                      <div className="card-header">
                        <h3><Activity size={20} /> Services Status</h3>
                        <span className={`overall-badge ${health?.overall === 'UP' ? 'up' : 'down'}`}>
                      {health?.overall === 'UP' ? <CheckCircle size={14} /> : <XCircle size={14} />}
                          {health?.overall || 'Loading...'}
                    </span>
                      </div>
                      <div className="services-list">
                        {health && Object.entries(health).filter(([key]) => key !== 'overall').map(([name, data], index) => (
                            <div
                                key={name}
                                className={`service-item ${data.status === 'UP' ? 'up' : 'down'}`}
                                style={{ animationDelay: `${index * 0.1}s` }}
                            >
                              <div className="service-indicator">
                                <span className="pulse"></span>
                              </div>
                              <span className="service-name">{name.replace('Service', ' Service')}</span>
                              <span className="service-status">{data.status}</span>
                            </div>
                        ))}
                      </div>
                    </div>

                    <div className="card user-breakdown">
                      <div className="card-header">
                        <h3><PieChart size={20} /> User Distribution</h3>
                      </div>
                      <div className="breakdown-list">
                        <div className="breakdown-item">
                          <div className="breakdown-bar" style={{ '--width': `${(userStats?.users / userStats?.totalUsers) * 100 || 0}%`, '--color': '#3b82f6' }}></div>
                          <span className="breakdown-label">Users</span>
                          <span className="breakdown-value">{userStats?.users || 0}</span>
                        </div>
                        <div className="breakdown-item">
                          <div className="breakdown-bar" style={{ '--width': `${(userStats?.analysts / userStats?.totalUsers) * 100 || 0}%`, '--color': '#8b5cf6' }}></div>
                          <span className="breakdown-label">Analysts</span>
                          <span className="breakdown-value">{userStats?.analysts || 0}</span>
                        </div>
                        <div className="breakdown-item">
                          <div className="breakdown-bar" style={{ '--width': `${(userStats?.admins / userStats?.totalUsers) * 100 || 0}%`, '--color': '#f59e0b' }}></div>
                          <span className="breakdown-label">Admins</span>
                          <span className="breakdown-value">{userStats?.admins || 0}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
            )}

            {activeTab === 'users' && (
                <div className="users-section fade-in">
                  <div className="card">
                    <div className="table-container">
                      <table>
                        <thead>
                        <tr>
                          <th>User</th>
                          <th>Email</th>
                          <th>Role</th>
                          <th>Actions</th>
                        </tr>
                        </thead>
                        <tbody>
                        {users.map((u, index) => (
                            <tr key={u.id} style={{ animationDelay: `${index * 0.05}s` }} className="fade-in-row">
                              <td>
                                <div className="user-cell">
                                  <div className="user-avatar">{u.firstName?.[0]}{u.lastName?.[0]}</div>
                                  <span>{u.firstName} {u.lastName}</span>
                                </div>
                              </td>
                              <td><span className="email-text">{u.email}</span></td>
                              <td>
                                <select
                                    value={u.role}
                                    onChange={(e) => handleRoleChange(u.id, e.target.value)}
                                    disabled={u.email === user?.email}
                                    className={`role-select ${u.role.toLowerCase()}`}
                                >
                                  <option value="USER">USER</option>
                                  <option value="ANALYST">ANALYST</option>
                                  <option value="ADMIN">ADMIN</option>
                                </select>
                              </td>
                              <td>
                                <button
                                    className="action-btn delete"
                                    onClick={() => handleDeleteUser(u.id)}
                                    disabled={u.email === user?.email}
                                    title="Delete user"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </td>
                            </tr>
                        ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
            )}

            {activeTab === 'health' && (
                <div className="health-section fade-in">
                  <div className="health-header">
                    <div className={`system-status ${health?.overall === 'UP' ? 'up' : 'down'}`}>
                      {health?.overall === 'UP' ? <CheckCircle size={48} /> : <XCircle size={48} />}
                      <div>
                        <h2>System Status</h2>
                        <p>{health?.overall === 'UP' ? 'All systems operational' : 'Some services are down'}</p>
                      </div>
                    </div>
                  </div>
                  <div className="health-grid">
                    {health && Object.entries(health).filter(([key]) => key !== 'overall').map(([name, data], index) => (
                        <div
                            key={name}
                            className={`health-card ${data.status === 'UP' ? 'up' : 'down'}`}
                            style={{ animationDelay: `${index * 0.1}s` }}
                        >
                          <div className="health-card-header">
                            <Server size={24} />
                            <span className={`status-badge ${data.status === 'UP' ? 'up' : 'down'}`}>
                        {data.status}
                      </span>
                          </div>
                          <h3>{name.replace('Service', '')}</h3>
                          <p className="health-url">{data.url}</p>
                          {data.error && <p className="health-error">{data.error}</p>}
                          <div className="health-indicator">
                            <span className="ping"></span>
                            <span className="ping delay-1"></span>
                            <span className="ping delay-2"></span>
                          </div>
                        </div>
                    ))}
                  </div>
                </div>
            )}

            {activeTab === 'documents' && (
                <div className="documents-section fade-in">
                  <div className="storage-stats">
                    <div className="storage-card">
                      <div className="storage-icon"><FileText size={32} /></div>
                      <div className="storage-info">
                    <span className="storage-value">
                      <AnimatedCounter end={docStats?.totalDocuments || 0} />
                    </span>
                        <span className="storage-label">Total Documents</span>
                      </div>
                      <div className="storage-visual">
                        <div className="storage-ring">
                          <svg viewBox="0 0 100 100">
                            <circle cx="50" cy="50" r="45" className="ring-bg" />
                            <circle cx="50" cy="50" r="45" className="ring-progress"
                                    style={{ strokeDashoffset: 283 - (283 * Math.min((docStats?.totalDocuments || 0) / 100, 1)) }} />
                          </svg>
                        </div>
                      </div>
                    </div>

                    <div className="storage-card">
                      <div className="storage-icon"><Sparkles size={32} /></div>
                      <div className="storage-info">
                    <span className="storage-value">
                      <AnimatedCounter end={docStats?.totalChunks || 0} />
                    </span>
                        <span className="storage-label">Vector Chunks</span>
                      </div>
                      <div className="storage-visual">
                        <div className="chunk-bars">
                          {[...Array(10)].map((_, i) => (
                              <div
                                  key={i}
                                  className="chunk-bar"
                                  style={{
                                    height: `${20 + Math.random() * 60}%`,
                                    animationDelay: `${i * 0.1}s`
                                  }}
                              />
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="storage-card">
                      <div className="storage-icon"><Database size={32} /></div>
                      <div className="storage-info">
                    <span className="storage-value">
                      <AnimatedCounter end={parseFloat(docStats?.totalSizeMB) || 0} suffix=" MB" />
                    </span>
                        <span className="storage-label">Storage Used</span>
                      </div>
                      <div className="storage-visual">
                        <div className="storage-meter">
                          <div className="meter-fill" style={{ width: `${Math.min((parseFloat(docStats?.totalSizeMB) || 0) / 100 * 100, 100)}%` }}></div>
                        </div>
                        <span className="meter-label">{((parseFloat(docStats?.totalSizeMB) || 0) / 100 * 100).toFixed(1)}% of 100MB</span>
                      </div>
                    </div>
                  </div>
                </div>
            )}
          </div>
        </main>
      </div>
  );
}

export default App;