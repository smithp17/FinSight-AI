import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import {
    Settings as SettingsIcon, Lock, Trash2, Loader2,
    AlertCircle, CheckCircle, User, Mail, Shield, Eye, EyeOff
} from 'lucide-react';

const Settings = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    // Change Password State
    const [passwordForm, setPasswordForm] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [showPasswords, setShowPasswords] = useState({
        current: false,
        new: false,
        confirm: false
    });
    const [passwordLoading, setPasswordLoading] = useState(false);
    const [passwordError, setPasswordError] = useState('');
    const [passwordSuccess, setPasswordSuccess] = useState('');

    // Delete Account State
    const [deletePassword, setDeletePassword] = useState('');
    const [showDeletePassword, setShowDeletePassword] = useState(false);
    const [deleteLoading, setDeleteLoading] = useState(false);
    const [deleteError, setDeleteError] = useState('');
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    const handleChangePassword = async (e) => {
        e.preventDefault();
        setPasswordError('');
        setPasswordSuccess('');

        // Validate passwords match
        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            setPasswordError('New passwords do not match');
            return;
        }

        // Validate password length
        if (passwordForm.newPassword.length < 6) {
            setPasswordError('New password must be at least 6 characters');
            return;
        }

        setPasswordLoading(true);
        try {
            await authAPI.changePassword(passwordForm.currentPassword, passwordForm.newPassword);
            setPasswordSuccess('Password changed successfully!');
            setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
            setTimeout(() => setPasswordSuccess(''), 5000);
        } catch (err) {
            setPasswordError(err.response?.data?.error || err.response?.data?.message || 'Failed to change password');
        }
        setPasswordLoading(false);
    };

    const handleDeleteAccount = async (e) => {
        e.preventDefault();
        setDeleteError('');

        if (!deletePassword) {
            setDeleteError('Please enter your password to confirm');
            return;
        }

        setDeleteLoading(true);
        try {
            await authAPI.deleteAccount(deletePassword);
            logout();
            navigate('/login');
        } catch (err) {
            setDeleteError(err.response?.data?.error || err.response?.data?.message || 'Failed to delete account');
        }
        setDeleteLoading(false);
    };

    const togglePasswordVisibility = (field) => {
        setShowPasswords(prev => ({ ...prev, [field]: !prev[field] }));
    };

    return (
        <div className="page-container">
            <div className="page-header">
                <div>
                    <h1><SettingsIcon size={28} /> Settings</h1>
                    <p>Manage your account settings</p>
                </div>
            </div>

            <div className="settings-grid">
                {/* Profile Info Card */}
                <div className="settings-card">
                    <div className="settings-card-header">
                        <User size={22} />
                        <h3>Profile Information</h3>
                    </div>
                    <div className="settings-card-content">
                        <div className="profile-info">
                            <div className="profile-avatar">
                                {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
                            </div>
                            <div className="profile-details">
                                <div className="profile-item">
                                    <User size={16} />
                                    <span>{user?.firstName} {user?.lastName}</span>
                                </div>
                                <div className="profile-item">
                                    <Mail size={16} />
                                    <span>{user?.email}</span>
                                </div>
                                <div className="profile-item">
                                    <Shield size={16} />
                                    <span className="role-badge">{user?.role}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Change Password Card */}
                <div className="settings-card">
                    <div className="settings-card-header">
                        <Lock size={22} />
                        <h3>Change Password</h3>
                    </div>
                    <div className="settings-card-content">
                        <form onSubmit={handleChangePassword}>
                            <div className="form-group">
                                <label>Current Password</label>
                                <div className="password-input-wrapper">
                                    <input
                                        type={showPasswords.current ? 'text' : 'password'}
                                        placeholder="Enter current password"
                                        value={passwordForm.currentPassword}
                                        onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                                        required
                                    />
                                    <button
                                        type="button"
                                        className="password-toggle"
                                        onClick={() => togglePasswordVisibility('current')}
                                    >
                                        {showPasswords.current ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>

                            <div className="form-group">
                                <label>New Password</label>
                                <div className="password-input-wrapper">
                                    <input
                                        type={showPasswords.new ? 'text' : 'password'}
                                        placeholder="Enter new password"
                                        value={passwordForm.newPassword}
                                        onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                                        required
                                        minLength={6}
                                    />
                                    <button
                                        type="button"
                                        className="password-toggle"
                                        onClick={() => togglePasswordVisibility('new')}
                                    >
                                        {showPasswords.new ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Confirm New Password</label>
                                <div className="password-input-wrapper">
                                    <input
                                        type={showPasswords.confirm ? 'text' : 'password'}
                                        placeholder="Confirm new password"
                                        value={passwordForm.confirmPassword}
                                        onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                                        required
                                        minLength={6}
                                    />
                                    <button
                                        type="button"
                                        className="password-toggle"
                                        onClick={() => togglePasswordVisibility('confirm')}
                                    >
                                        {showPasswords.confirm ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>

                            {passwordError && (
                                <div className="error-message">
                                    <AlertCircle size={16} /> {passwordError}
                                </div>
                            )}

                            {passwordSuccess && (
                                <div className="success-message">
                                    <CheckCircle size={16} /> {passwordSuccess}
                                </div>
                            )}

                            <button type="submit" className="btn-primary" disabled={passwordLoading}>
                                {passwordLoading ? <Loader2 size={18} className="spinning" /> : <Lock size={18} />}
                                Change Password
                            </button>
                        </form>
                    </div>
                </div>

                {/* Delete Account Card */}
                <div className="settings-card danger-card">
                    <div className="settings-card-header danger">
                        <Trash2 size={22} />
                        <h3>Delete Account</h3>
                    </div>
                    <div className="settings-card-content">
                        <div className="danger-warning">
                            <AlertCircle size={20} />
                            <div>
                                <strong>Warning:</strong> This action is permanent and cannot be undone.
                                All your data including watchlists, portfolios, and documents will be deleted.
                            </div>
                        </div>

                        {!showDeleteConfirm ? (
                            <button
                                className="btn-danger"
                                onClick={() => setShowDeleteConfirm(true)}
                            >
                                <Trash2 size={18} /> Delete My Account
                            </button>
                        ) : (
                            <form onSubmit={handleDeleteAccount}>
                                <div className="form-group">
                                    <label>Enter your password to confirm deletion</label>
                                    <div className="password-input-wrapper">
                                        <input
                                            type={showDeletePassword ? 'text' : 'password'}
                                            placeholder="Enter your password"
                                            value={deletePassword}
                                            onChange={(e) => setDeletePassword(e.target.value)}
                                            required
                                        />
                                        <button
                                            type="button"
                                            className="password-toggle"
                                            onClick={() => setShowDeletePassword(!showDeletePassword)}
                                        >
                                            {showDeletePassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>
                                </div>

                                {deleteError && (
                                    <div className="error-message">
                                        <AlertCircle size={16} /> {deleteError}
                                    </div>
                                )}

                                <div className="delete-actions">
                                    <button
                                        type="button"
                                        className="btn-secondary"
                                        onClick={() => {
                                            setShowDeleteConfirm(false);
                                            setDeletePassword('');
                                            setDeleteError('');
                                        }}
                                    >
                                        Cancel
                                    </button>
                                    <button type="submit" className="btn-danger" disabled={deleteLoading}>
                                        {deleteLoading ? <Loader2 size={18} className="spinning" /> : <Trash2 size={18} />}
                                        Permanently Delete
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Settings;