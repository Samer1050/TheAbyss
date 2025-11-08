// Utility function to get current user's authentication token
// This function should be used instead of localStorage.getItem('accessToken') or localStorage.getItem('token')

export const getCurrentUserToken = (currentUserId?: number): string | null => {
 // If no currentUserId provided, try to get it from localStorage
 let userId = currentUserId;
 if (!userId) {
  const currentUserIdStr = localStorage.getItem('currentUserId');
  if (!currentUserIdStr) return null;
  userId = parseInt(currentUserIdStr);
 }

 const sessionsData = localStorage.getItem('userSessions');
 if (!sessionsData) return null;

 try {
  const sessions = JSON.parse(sessionsData);
  const userSession = sessions[userId.toString()];
  return userSession?.accessToken || null;
 } catch {
  return null;
 }
};

// Get current user ID from localStorage
export const getCurrentUserId = (): number | null => {
 const currentUserIdStr = localStorage.getItem('currentUserId');
 return currentUserIdStr ? parseInt(currentUserIdStr) : null;
};