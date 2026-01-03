import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import StarsBackground from './components/StarsBackground';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Watchlist from './pages/Watchlist';
import Stocks from './pages/Stocks';
import Documents from './pages/Documents';
import AskAI from './pages/AskAI';
import Settings from './pages/Settings';
import Loading from './components/Loading';
import './App.css';

const PrivateRoute = ({ children }) => {
    const { user, loading } = useAuth();

    if (loading) return <Loading />;
    if (!user) return <Navigate to="/login" />;

    return (
        <div className="app-layout">
            <StarsBackground />
            <Navbar />
            <main className="app-main">{children}</main>
        </div>
    );
};

const PublicRoute = ({ children }) => {
    const { user, loading } = useAuth();

    if (loading) return <Loading />;
    if (user) return <Navigate to="/dashboard" />;

    return children;
};

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
                    <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
                    <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
                    <Route path="/watchlist" element={<PrivateRoute><Watchlist /></PrivateRoute>} />
                    <Route path="/stocks" element={<PrivateRoute><Stocks /></PrivateRoute>} />
                    <Route path="/documents" element={<PrivateRoute><Documents /></PrivateRoute>} />
                    <Route path="/ask-ai" element={<PrivateRoute><AskAI /></PrivateRoute>} />
                    <Route path="/settings" element={<PrivateRoute><Settings /></PrivateRoute>} />
                    <Route path="/" element={<Navigate to="/dashboard" />} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;