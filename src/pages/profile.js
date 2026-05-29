import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AppContext';
import api from '../api/axios';
import toast from 'react-hot-toast';
import './profile.css';

export default function Profile() {
  const { user, login, logout, isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('info');

  // Edit form
  const [editForm, setEditForm] = useState({ name: '', phone: '' });
  const [editLoading, setEditLoading] = useState(false);

  // Password form
  const [passForm, setPassForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [passLoading, setPassLoading] = useState(false);

  // Picture upload
  const [picLoading, setPicLoading] = useState(false);
  const [picPreview, setPicPreview] = useState(null);

  useEffect(() => {
    if (!isLoggedIn) { navigate('/login'); return; }
    fetchProfile();
  }, [isLoggedIn]);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/profile');
      setProfile(data.user);
      setEditForm({ name: data.user.name, phone: data.user.phone || '' });
      if (data.user.profilePicture) {
        setPicPreview(getImageUrl(data.user.profilePicture));
      }
    } catch {
      toast.error('Failed to load profile.');
    } finally {
      setLoading(false);
    }
  };

  const getImageUrl = (img) => {
    if (!img) return null;
    if (img.startsWith('/uploads')) return `http://localhost:5000${img}`;
    return img;
  };

  const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  // Handle profile picture selection
  const handlePicSelect = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Show preview immediately
    setPicPreview(URL.createObjectURL(file));
    setPicLoading(true);

    try {
      const fd = new FormData();
      fd.append('profilePicture', file);
      const { data } = await api.put('/profile/picture', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setProfile(data.user);
      // Update auth context with new picture
      const token = localStorage.getItem('ka_token');
      login(data.user, token);
      toast.success('Profile picture updated! 🎉');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to upload picture.');
      setPicPreview(profile?.profilePicture ? getImageUrl(profile.profilePicture) : null);
    } finally {
      setPicLoading(false);
    }
  };

  // Handle profile info update
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editForm.name.trim()) { toast.error('Name cannot be empty.'); return; }
    setEditLoading(true);
    try {
      const { data } = await api.put('/profile', editForm);
      setProfile(data.user);
      const token = localStorage.getItem('ka_token');
      login(data.user, token);
      toast.success('Profile updated successfully! ✅');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setEditLoading(false);
    }
  };

  // Handle password change
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!passForm.currentPassword || !passForm.newPassword || !passForm.confirmPassword) {
      toast.error('Please fill in all fields.'); return;
    }
    if (passForm.newPassword !== passForm.confirmPassword) {
      toast.error('New passwords do not match.'); return;
    }
    if (passForm.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters.'); return;
    }
    setPassLoading(true);
    try {
      await api.put('/profile/password', {
        currentPassword: passForm.currentPassword,
        newPassword: passForm.newPassword,
      });
      toast.success('Password changed successfully! 🔒');
      setPassForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password.');
    } finally {
      setPassLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    toast.success('Logged out successfully.');
  };

  if (loading) return (
    <div className="profile-page page-enter">
      <div className="container profile-loading">
        <div className="profile-skeleton" />
      </div>
    </div>
  );

  return (
    <div className="profile-page page-enter">
      <div className="container">
        <div className="profile-layout">

          {/* ── LEFT: Profile Card ── */}
          <div className="profile-sidebar">
            {/* Avatar */}
            <div className="avatar-section">
              <div className="avatar-wrap">
                {picPreview ? (
                  <img src={picPreview} alt="Profile" className="avatar-img" />
                ) : (
                  <div className="avatar-initials">{getInitials(profile?.name)}</div>
                )}
                <button
                  className={`avatar-edit-btn ${picLoading ? 'loading' : ''}`}
                  onClick={() => fileInputRef.current.click()}
                  disabled={picLoading}
                  title="Change profile picture"
                >
                  {picLoading ? '⏳' : '📷'}
                </button>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePicSelect}
                hidden
              />
              <h2 className="profile-name">{profile?.name}</h2>
              <p className="profile-email">{profile?.email}</p>
              <span className="profile-role">
                {profile?.role === 'admin' ? '👑 Admin' : '👤 Customer'}
              </span>
            </div>

            {/* Quick Links */}
            <div className="profile-quick-links">
              <Link to="/orders" className="quick-link-item">
                <span>📦</span>
                <span>My Orders</span>
                <span className="arrow">→</span>
              </Link>
              <button className="quick-link-item logout" onClick={handleLogout}>
                <span>🚪</span>
                <span>Logout</span>
                <span className="arrow">→</span>
              </button>
            </div>

            {/* Member Since */}
            <p className="member-since">
              Member since {new Date(profile?.createdAt).toLocaleDateString('en-GH', { month: 'long', year: 'numeric' })}
            </p>
          </div>

          {/* ── RIGHT: Tabs ── */}
          <div className="profile-main">
            {/* Tabs */}
            <div className="profile-tabs">
              {[
                { id: 'info', label: '👤 Personal Info' },
                { id: 'password', label: '🔒 Change Password' },
              ].map(tab => (
                <button
                  key={tab.id}
                  className={`profile-tab ${activeTab === tab.id ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* ── Tab: Personal Info ── */}
            {activeTab === 'info' && (
              <div className="profile-card">
                <div className="card-title">
                  <h3>Personal Information</h3>
                  <p>Update your name and phone number</p>
                </div>
                <form onSubmit={handleEditSubmit} className="profile-form">
                  <div className="form-row">
                    <div className="form-field">
                      <label>Full Name</label>
                      <input
                        value={editForm.name}
                        onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                        placeholder="Your full name"
                      />
                    </div>
                    <div className="form-field">
                      <label>Phone Number</label>
                      <input
                        value={editForm.phone}
                        onChange={e => setEditForm({ ...editForm, phone: e.target.value })}
                        placeholder="024 XXX XXXX"
                      />
                    </div>
                  </div>
                  <div className="form-field">
                    <label>Email Address</label>
                    <input value={profile?.email} disabled className="disabled-input" />
                    <small>Email cannot be changed</small>
                  </div>
                  <button type="submit" className="btn-primary save-btn" disabled={editLoading}>
                    {editLoading ? '⏳ Saving...' : '✅ Save Changes'}
                  </button>
                </form>

                {/* Stats */}
                <div className="profile-stats">
                  <div className="pstat">
                    <strong>{profile?.phone || '—'}</strong>
                    <span>Phone</span>
                  </div>
                  <div className="pstat-divider" />
                  <div className="pstat">
                    <strong>{new Date(profile?.createdAt).toLocaleDateString()}</strong>
                    <span>Joined</span>
                  </div>
                  <div className="pstat-divider" />
                  <div className="pstat">
                    <strong>{profile?.isActive ? 'Active' : 'Inactive'}</strong>
                    <span>Status</span>
                  </div>
                </div>
              </div>
            )}

            {/* ── Tab: Change Password ── */}
            {activeTab === 'password' && (
              <div className="profile-card">
                <div className="card-title">
                  <h3>Change Password</h3>
                  <p>Make sure your new password is strong and unique</p>
                </div>
                <form onSubmit={handlePasswordSubmit} className="profile-form">
                  <div className="form-field">
                    <label>Current Password</label>
                    <input
                      type="password"
                      placeholder="Enter current password"
                      value={passForm.currentPassword}
                      onChange={e => setPassForm({ ...passForm, currentPassword: e.target.value })}
                    />
                  </div>
                  <div className="form-row">
                    <div className="form-field">
                      <label>New Password</label>
                      <input
                        type="password"
                        placeholder="Min. 6 characters"
                        value={passForm.newPassword}
                        onChange={e => setPassForm({ ...passForm, newPassword: e.target.value })}
                      />
                    </div>
                    <div className="form-field">
                      <label>Confirm New Password</label>
                      <input
                        type="password"
                        placeholder="Repeat new password"
                        value={passForm.confirmPassword}
                        onChange={e => setPassForm({ ...passForm, confirmPassword: e.target.value })}
                      />
                    </div>
                  </div>

                  {/* Password strength indicator */}
                  {passForm.newPassword && (
                    <div className="password-strength">
                      <div className={`strength-bar ${
                        passForm.newPassword.length < 6 ? 'weak' :
                        passForm.newPassword.length < 10 ? 'medium' : 'strong'
                      }`} />
                      <span>{
                        passForm.newPassword.length < 6 ? '⚠️ Too short' :
                        passForm.newPassword.length < 10 ? '🟡 Medium' : '✅ Strong'
                      }</span>
                    </div>
                  )}

                  <button type="submit" className="btn-primary save-btn" disabled={passLoading}>
                    {passLoading ? '⏳ Changing...' : '🔒 Change Password'}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}