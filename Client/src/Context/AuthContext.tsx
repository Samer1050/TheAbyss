import React, { useState, useEffect } from 'react';
import { AuthContext } from './AuthContextValue';
import type { UserSession, CurrentUser } from './AuthContextValue';
import axios from 'axios';

// Storage keys
const STORAGE_KEYS = {
 CURRENT_USER_ID: 'currentUserId',
 USER_SESSIONS: 'userSessions',
 LEGACY_TOKEN: 'accessToken' // For backward compatibility
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
 const [loggedIn, setLoggedIn] = useState(false);
 const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
 const [availableUsers, setAvailableUsers] = useState<UserSession[]>([]);
 const [profileUpdated, setProfileUpdated] = useState(false);

 const migrateLegacyAuth = async (token: string) => {
  try {
   // Fetch user info from token
   const response = await axios.get('http://localhost:3001/users/auth', {
    headers: { accessToken: token }
   });

   const userInfo = response.data;
   const userSession: UserSession = {
    id: userInfo.id,
    username: userInfo.username,
    email: userInfo.email,
    accessToken: token,
    lastActive: new Date(),
    avatar: userInfo.avatar,
    balance: userInfo.balance
   };

   // Save to new format
   addUserSession(userSession);
   await switchToUser(userInfo.id);

   // Remove legacy token
   localStorage.removeItem(STORAGE_KEYS.LEGACY_TOKEN);
  } catch {
   localStorage.removeItem(STORAGE_KEYS.LEGACY_TOKEN);
  }
 };

 // Initialize auth state from localStorage
 const initializeAuthState = () => {
  try {
   const currentUserId = localStorage.getItem(STORAGE_KEYS.CURRENT_USER_ID);
   const sessionsData = localStorage.getItem(STORAGE_KEYS.USER_SESSIONS);
   const legacyToken = localStorage.getItem(STORAGE_KEYS.LEGACY_TOKEN);

   if (sessionsData) {
    const sessions: Record<string, UserSession> = JSON.parse(sessionsData);
    const userList = Object.values(sessions);
    setAvailableUsers(userList);

    if (currentUserId && sessions[currentUserId]) {
     // Switch to current user which will fetch fresh profile data
     switchToUser(parseInt(currentUserId));
    }
   } else if (legacyToken) {
    // Migrate legacy single-user setup
    migrateLegacyAuth(legacyToken);
   } else {
    setLoggedIn(false);
    setCurrentUser(null);
   }
  } catch (error) {
   console.error('Error initializing auth state:', error);
   setLoggedIn(false);
   setCurrentUser(null);
  }
 };

 useEffect(() => {
  initializeAuthState();

  // Listen for storage events for cross-tab sync
  const checkAuth = () => initializeAuthState();
  window.addEventListener('storage', checkAuth);
  return () => window.removeEventListener('storage', checkAuth);
 }, []); // eslint-disable-line react-hooks/exhaustive-deps

 const login = async (token: string, userInfo: CurrentUser) => {

  // Always create the initial session first
  const userSession: UserSession = {
   ...userInfo,
   accessToken: token,
   lastActive: new Date()
  };

  // Store session temporarily
  const sessionsData = localStorage.getItem(STORAGE_KEYS.USER_SESSIONS);
  const sessions: Record<string, UserSession> = sessionsData ? JSON.parse(sessionsData) : {};
  sessions[userSession.id.toString()] = userSession;
  localStorage.setItem(STORAGE_KEYS.USER_SESSIONS, JSON.stringify(sessions));

  // Now switch to user which will fetch profile and update the session
  await switchToUser(userInfo.id);
 }; const logout = (userId?: number) => {
  if (userId) {
   // Logout specific user
   removeUserSession(userId);

   // If logging out current user, switch to another or logout completely
   if (currentUser?.id === userId) {
    const remainingUsers = availableUsers.filter(u => u.id !== userId);
    if (remainingUsers.length > 0) {
     switchToUser(remainingUsers[0].id);
    } else {
     logoutAll();
    }
   }
  } else {
   // Logout all users
   logoutAll();
  }
 };

 const logoutAll = () => {
  localStorage.removeItem(STORAGE_KEYS.CURRENT_USER_ID);
  localStorage.removeItem(STORAGE_KEYS.USER_SESSIONS);
  localStorage.removeItem('marketplaceAccess');
  localStorage.removeItem('marketplaceAccessTime');
  localStorage.removeItem('accessToken'); // Clear current user's token
  setLoggedIn(false);
  setCurrentUser(null);
  setAvailableUsers([]);
 };

 const switchToUser = async (userId: number): Promise<boolean> => {
  try {
   const sessionsData = localStorage.getItem(STORAGE_KEYS.USER_SESSIONS);
   if (!sessionsData) return false;

   const sessions: Record<string, UserSession> = JSON.parse(sessionsData);
   const userSession = sessions[userId.toString()];

   if (!userSession) return false;

   // Validate token and fetch fresh profile data
   try {
    const profileResponse = await axios.get('http://localhost:3001/users/profile', {
     headers: { accessToken: userSession.accessToken }
    });

    // Update session with fresh profile data
    userSession.lastActive = new Date();
    userSession.avatar = profileResponse.data.profilePic;
    userSession.balance = profileResponse.data.balance;
    userSession.email = profileResponse.data.email;

    sessions[userId.toString()] = userSession;
    localStorage.setItem(STORAGE_KEYS.USER_SESSIONS, JSON.stringify(sessions));
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER_ID, userId.toString());

    // Set current user's access token for backward compatibility
    localStorage.setItem('accessToken', userSession.accessToken);

    // Update availableUsers state with the updated session data
    setAvailableUsers(Object.values(sessions));

    const newCurrentUser = {
     id: userSession.id,
     username: userSession.username,
     email: userSession.email,
     avatar: userSession.avatar,
     balance: userSession.balance
    };

    setCurrentUser(newCurrentUser);
    setLoggedIn(true);

    return true;
   } catch {
    // Token invalid, remove session
    removeUserSession(userId);
    return false;
   }
  } catch (error) {
   console.error('Error switching user:', error);
   return false;
  }
 };

 const addUserSession = (userSession: UserSession) => {
  const sessionsData = localStorage.getItem(STORAGE_KEYS.USER_SESSIONS);
  const sessions: Record<string, UserSession> = sessionsData ? JSON.parse(sessionsData) : {};

  // Check if user is already logged in
  if (sessions[userSession.id.toString()]) {
   console.log('User already logged in, updating session instead');
   // Update the existing session with latest data
   sessions[userSession.id.toString()] = {
    ...sessions[userSession.id.toString()],
    ...userSession,
    lastActive: new Date()
   };
  } else {
   // Add new session
   sessions[userSession.id.toString()] = userSession;
  }

  localStorage.setItem(STORAGE_KEYS.USER_SESSIONS, JSON.stringify(sessions));
  setAvailableUsers(Object.values(sessions));
 };

 const removeUserSession = (userId: number) => {
  const sessionsData = localStorage.getItem(STORAGE_KEYS.USER_SESSIONS);
  if (!sessionsData) return;

  const sessions: Record<string, UserSession> = JSON.parse(sessionsData);
  delete sessions[userId.toString()];

  localStorage.setItem(STORAGE_KEYS.USER_SESSIONS, JSON.stringify(sessions));
  setAvailableUsers(Object.values(sessions));
 };

 const refreshUserSessions = async () => {
  const sessionsData = localStorage.getItem(STORAGE_KEYS.USER_SESSIONS);
  if (!sessionsData) return;

  try {
   const sessions: Record<string, UserSession> = JSON.parse(sessionsData);
   let hasUpdates = false;

   // Fetch fresh profile data for each user
   for (const [userId, userSession] of Object.entries(sessions)) {
    try {
     const profileResponse = await axios.get('http://localhost:3001/users/profile', {
      headers: { accessToken: userSession.accessToken }
     });

     // Update the session with fresh profile data
     sessions[userId] = {
      ...userSession,
      avatar: profileResponse.data.profilePic,
      balance: profileResponse.data.balance,
      email: profileResponse.data.email,
      lastActive: new Date()
     };
     hasUpdates = true;
    } catch (error) {
     console.error(`Failed to refresh profile for user ${userId}:`, error);
    }
   }

   if (hasUpdates) {
    // Save updated sessions and refresh state
    localStorage.setItem(STORAGE_KEYS.USER_SESSIONS, JSON.stringify(sessions));
    setAvailableUsers(Object.values(sessions));
   }
  } catch (error) {
   console.error('Error refreshing user sessions:', error);
  }
 };

 return (
  <AuthContext.Provider value={{
   loggedIn,
   currentUser,
   availableUsers,
   login,
   logout,
   switchToUser,
   addUserSession,
   removeUserSession,
   refreshUserSessions,
   profileUpdated,
   setProfileUpdated
  }}>
   {children}
  </AuthContext.Provider>
 );
};