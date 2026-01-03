import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    LayoutDashboard, Eye, FileText, MessageSquare,
    TrendingUp, LogOut, DollarSign, Menu, X, Settings
} from 'lucide-react';
import { useState } from 'react';

const Navbar = () => {
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [mobileOpen, setMobileOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navItems = [
        { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
        { path: '/stocks', icon: TrendingUp, label: 'Stocks' },
        { path: '/watchlist', icon: Eye, label: 'Watchlist' },
        { path: '/documents', icon: FileText, label: 'Documents' },
        { path: '/ask-ai', icon: MessageSquare, label: 'Ask AI' },
        { path: '/settings', icon: Settings, label: 'Settings' },
    ];

    return (
        <nav className="navbar">
            <div className="nav-brand">
                <DollarSign size={28} />
                <span>FinSight AI</span>
            </div>

            <button className="mobile-toggle" onClick={() => setMobileOpen(!mobileOpen)}>
                {mobileOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            <div className={`nav-links ${mobileOpen ? 'open' : ''}`}>
                {navItems.map((item) => (
                    <Link
                        key={item.path}
                        to={item.path}
                        className={`nav-link ${location.pathname === item.path ? 'active' : ''}`}
                        onClick={() => setMobileOpen(false)}
                    >
                        <item.icon size={18} />
                        <span>{item.label}</span>
                    </Link>
                ))}
            </div>

            <div className="nav-user">
                <div className="user-info">
                    <span className="user-name">{user?.firstName}</span>
                </div>
                <button onClick={handleLogout} className="logout-btn" title="Logout">
                    <LogOut size={18} />
                </button>
            </div>
        </nav>
    );
};

export default Navbar;