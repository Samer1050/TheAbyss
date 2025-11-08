import React, { useState, useContext, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../Context/AuthContextValue';
import type { UserSession } from '../Context/AuthContextValue';
import '../Styles/UserSwitcher.css';

const UserSwitcher: React.FC = () => {
 const authContext = useContext(AuthContext);
 const navigate = useNavigate();
 const [isOpen, setIsOpen] = useState(false);
 const [showAddModal, setShowAddModal] = useState(false);
 const [showDeleteModal, setShowDeleteModal] = useState(false);
 const [userToDelete, setUserToDelete] = useState<UserSession | null>(null);
 const dropdownRef = useRef<HTMLDivElement>(null);

 if (!authContext) {
  throw new Error('UserSwitcher must be used within an AuthProvider');
 }

 const { currentUser, availableUsers, switchToUser, logout, refreshUserSessions } = authContext;

 // Create ordered user list with current user first, then others
 const orderedUsers = availableUsers.sort((a, b) => {
  if (a.id === currentUser?.id) return -1; // Current user goes first
  if (b.id === currentUser?.id) return 1;
  return 0; // Keep original order for others
 });

 // Close dropdown when clicking outside
 useEffect(() => {
  const handleClickOutside = (event: MouseEvent) => {
   if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
    setIsOpen(false);
   }
  };

  document.addEventListener('mousedown', handleClickOutside);
  return () => document.removeEventListener('mousedown', handleClickOutside);
 }, []);

 const handleDropdownToggle = () => {
  const newIsOpen = !isOpen;
  setIsOpen(newIsOpen);

  // Refresh user profiles when opening dropdown to ensure avatars are up to date
  if (newIsOpen) {
   refreshUserSessions();
  }
 };

 const handleUserSwitch = async (userId: number) => {
  const success = await switchToUser(userId);
  if (success) {
   setIsOpen(false);
  }
 };

 const handleCurrentUserClick = () => {
  navigate('/profile');
  setIsOpen(false);
 };

 const handleDeleteUser = (user: UserSession, event: React.MouseEvent) => {
  event.stopPropagation();
  setUserToDelete(user);
  setShowDeleteModal(true);
 };

 const confirmDeleteUser = () => {
  if (userToDelete) {
   logout(userToDelete.id);
   setShowDeleteModal(false);
   setUserToDelete(null);
  }
 };

 const getInitials = (username: string) => {
  return username.slice(0, 2).toUpperCase();
 };

 const getStatusIndicator = (user: UserSession) => {
  // Only the current user is considered "online"
  if (user.id === currentUser?.id) {
   return 'online';
  }
  // All other accounts are offline since they're not actively being used
  return 'offline';
 };

 if (!currentUser) return null;

 return (
  <div className="user-switcher" ref={dropdownRef}>
   <button
    className="user-switcher-trigger"
    onClick={handleDropdownToggle}
   >
    <div className="user-avatar">
     {currentUser.avatar ? (
      <img src={currentUser.avatar} alt={currentUser.username} />
     ) : (
      <span className="user-initials">{getInitials(currentUser.username)}</span>
     )}
    </div>
    <div className="user-info">
     <span className="user-name">{currentUser.username}</span>
     <span className="user-status">Online</span>
    </div>
    <div className={`dropdown-arrow ${isOpen ? 'open' : ''}`}>
     <span>▼</span>
    </div>
   </button>

   {isOpen && (
    <div className="user-dropdown">
     <div className="dropdown-header">
      <span>Switch Account</span>
     </div>

     <div className="user-list">
      {orderedUsers.map(user => (
       <div
        key={user.id}
        className={`user-item ${user.id === currentUser.id ? 'active' : ''}`}
        onClick={() => user.id === currentUser.id ? handleCurrentUserClick() : handleUserSwitch(user.id)}
       >
        <div className="user-avatar small">
         {user.avatar && user.avatar !== 'https://www.gravatar.com/avatar?d=mp' ? (
          <img
           src={user.avatar}
           alt={user.username}
          />
         ) : (
          <span className="user-initials">{getInitials(user.username)}</span>
         )}
         <div className={`status-dot ${getStatusIndicator(user)}`}></div>
        </div>        <div className="user-details">
         <span className="user-name">{user.username}</span>
        </div>

        {user.id === currentUser.id && (
         <div className="current-badge">Current</div>
        )}

        {user.id !== currentUser.id && (
         <button
          className="logout-user-btn"
          onClick={(e) => handleDeleteUser(user, e)}
          title="Remove account"
         >
          ×
         </button>
        )}
       </div>
      ))}
     </div>

     <div className="dropdown-actions">
      <button
       className="add-account-btn"
       onClick={() => {
        setShowAddModal(true);
        setIsOpen(false);
       }}
      >
       <span className="add-icon">+</span>
       Add Account
      </button>

      <button
       className="logout-all-btn"
       onClick={() => logout()}
      >
       <span className="logout-icon">⚡</span>
       Logout All
      </button>
     </div>
    </div>
   )}

   {showAddModal && (
    <AddAccountModal
     onClose={() => setShowAddModal(false)}
     onSuccess={() => setShowAddModal(false)}
    />
   )}

   {showDeleteModal && userToDelete && (
    <DeleteConfirmationModal
     user={userToDelete}
     onClose={() => {
      setShowDeleteModal(false);
      setUserToDelete(null);
     }}
     onConfirm={confirmDeleteUser}
    />
   )}
  </div>
 );
};

// Simple Add Account Modal Component
const AddAccountModal: React.FC<{
 onClose: () => void;
 onSuccess: () => void;
}> = ({ onClose, onSuccess }) => {
 const authContext = useContext(AuthContext);
 const [formData, setFormData] = useState({
  username: '',
  password: ''
 });
 const [loading, setLoading] = useState(false);
 const [error, setError] = useState('');

 if (!authContext) return null;

 const { addUserSession, availableUsers, switchToUser } = authContext;

 const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setLoading(true);
  setError('');

  try {
   // Login API call
   const response = await fetch('http://localhost:3001/users/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(formData)
   });

   if (!response.ok) {
    throw new Error('Login failed');
   }

   const data = await response.json();

   // Check if user is already logged in
   const existingUser = availableUsers.find(u => u.id === data.id);
   if (existingUser) {
    setError('This account is already logged in. Please switch to it from the dropdown.');
    setLoading(false);
    return;
   }

   // Create user session
   const userSession: UserSession = {
    id: data.id,
    username: data.username,
    email: formData.username, // Use username as email for now
    accessToken: data.token,
    lastActive: new Date(),
    avatar: data.avatar,
    balance: data.balance
   };

   addUserSession(userSession);
   await switchToUser(data.id);
   onSuccess();
  } catch {
   setError('Failed to add account. Please check your credentials.');
  } finally {
   setLoading(false);
  }
 };

 return (
  <div className="modal-overlay">
   <div className="add-account-modal">
    <div className="modal-header">
     <h3>Add Account</h3>
     <button className="close-btn" onClick={onClose}>×</button>
    </div>

    <form onSubmit={handleSubmit} className="modal-form">
     {error && <div className="error-message">{error}</div>}

     <div className="form-group">
      <label>Username</label>
      <input
       type="text"
       value={formData.username}
       onChange={(e) => setFormData({ ...formData, username: e.target.value })}
       required
      />
     </div>

     <div className="form-group">
      <label>Password</label>
      <input
       type="password"
       value={formData.password}
       onChange={(e) => setFormData({ ...formData, password: e.target.value })}
       required
      />
     </div>

     <div className="modal-actions">
      <button type="button" onClick={onClose} disabled={loading}>
       Cancel
      </button>
      <button type="submit" disabled={loading}>
       {loading ? 'Adding...' : 'Add Account'}
      </button>
     </div>
    </form>
   </div>
  </div>
 );
};

// Delete Confirmation Modal Component
const DeleteConfirmationModal: React.FC<{
 user: UserSession;
 onClose: () => void;
 onConfirm: () => void;
}> = ({ user, onClose, onConfirm }) => {
 return (
  <div className="modal-overlay">
   <div className="add-account-modal">
    <div className="modal-header">
     <h3>Remove Account</h3>
     <button className="close-btn" onClick={onClose}>×</button>
    </div>

    <div className="modal-form">
     <div className="form-group">
      <p style={{ margin: '0 0 1rem 0', color: '#fff', textAlign: 'center' }}>
       Are you sure you want to remove the account for <strong>{user.username}</strong>?
      </p>
      <p style={{ margin: '0', color: '#ff9999', textAlign: 'center', fontSize: '0.9rem', fontStyle: 'italic' }}>
       This will log out this account from the application.
      </p>
     </div>

     <div className="modal-actions">
      <button type="button" onClick={onClose}>
       Cancel
      </button>
      <button
       type="button"
       onClick={onConfirm}
       style={{
        background: 'linear-gradient(135deg, #dc3545 0%, #c82333 100%)',
        borderColor: '#dc3545',
       }}
      >
       Remove Account
      </button>
     </div>
    </div>
   </div>
  </div>
 );
};

export default UserSwitcher;