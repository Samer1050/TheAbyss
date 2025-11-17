import { useState, useEffect, useRef } from 'react';
import '../Styles/Friends.css';
// Inline SVG for message icon
const MessageIcon = ({ color = "#fff", size = 20 }) => (
 <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M21 15.5V6.5C21 5.12 19.88 4 18.5 4H5.5C4.12 4 3 5.12 3 6.5V15.5C3 16.88 4.12 18 5.5 18H18.5C19.88 18 21 16.88 21 15.5ZM5.5 6H18.5C18.78 6 19 6.22 19 6.5V15.5C19 15.78 18.78 16 18.5 16H5.5C5.22 16 5 15.78 5 15.5V6.5C5 6.22 5.22 6 5.5 6ZM7 13H17V11H7V13ZM7 10H17V8H7V10Z" fill={color} />
 </svg>
);

interface Friend {
 id: number;
 username: string;
 profilePic: string;
 isOnline: boolean;
 lastSeen?: string;
}

export default function Friends() {
 const [isExpanded, setIsExpanded] = useState(false);
 const [currentUsername, setCurrentUsername] = useState('');
 const containerRef = useRef<HTMLDivElement | null>(null);

 // Get current user's username from token
 useEffect(() => {
  const token = localStorage.getItem('accessToken');
  if (token) {
   try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    setCurrentUsername(payload.username?.toLowerCase() || '');
   } catch (e) {
    console.error('Error decoding token', e);
   }
  }
 }, []);

 // Close the friends panel when clicking or touching outside of it
 useEffect(() => {
  if (!isExpanded) return;

  const handleOutsideClick = (event: MouseEvent | TouchEvent) => {
   const target = event.target as Node | null;
   if (containerRef.current && target && !containerRef.current.contains(target)) {
    setIsExpanded(false);
   }
  };

  document.addEventListener('mousedown', handleOutsideClick);
  document.addEventListener('touchstart', handleOutsideClick);

  return () => {
   document.removeEventListener('mousedown', handleOutsideClick);
   document.removeEventListener('touchstart', handleOutsideClick);
  };
 }, [isExpanded]);

 // Theme-based friends based on username
 const defaultPfp = 'https://www.gravatar.com/avatar?d=mp';
 const getFriendsList = (): Friend[] => {
  if (currentUsername === 'genji') {
   return [
    { id: 1, username: 'Tracer', profilePic: defaultPfp, isOnline: true },
    { id: 2, username: 'Mercy', profilePic: defaultPfp, isOnline: true },
    { id: 3, username: 'Hanzo', profilePic: defaultPfp, isOnline: true },
    { id: 4, username: 'Widowmaker', profilePic: defaultPfp, isOnline: false, lastSeen: '1h ago' },
    { id: 5, username: 'Reaper', profilePic: defaultPfp, isOnline: false, lastSeen: '3h ago' },
    { id: 6, username: 'DVa', profilePic: defaultPfp, isOnline: false, lastSeen: '5h ago' },
    { id: 7, username: 'Reinhardt', profilePic: defaultPfp, isOnline: false, lastSeen: '1d ago' },
   ];
  }

  if (currentUsername === 'mesmer the impaler') {
   return [
    { id: 1, username: 'Malenia', profilePic: defaultPfp, isOnline: true },
    { id: 2, username: 'Radahn', profilePic: defaultPfp, isOnline: true },
    { id: 3, username: 'Ranni', profilePic: defaultPfp, isOnline: true },
    { id: 4, username: 'Godrick', profilePic: defaultPfp, isOnline: false, lastSeen: '2h ago' },
    { id: 5, username: 'Rennala', profilePic: defaultPfp, isOnline: false, lastSeen: '4h ago' },
    { id: 6, username: 'Morgott', profilePic: defaultPfp, isOnline: false, lastSeen: '1d ago' },
    { id: 7, username: 'Mohg', profilePic: defaultPfp, isOnline: false, lastSeen: '2d ago' },
   ];
  }

  if (currentUsername === 'hornet') {
   return [
    { id: 1, username: 'Lace', profilePic: defaultPfp, isOnline: true },
    { id: 2, username: 'Shakra', profilePic: defaultPfp, isOnline: true },
    { id: 3, username: 'Forge', profilePic: defaultPfp, isOnline: true },
    { id: 4, username: 'Moss Mother', profilePic: defaultPfp, isOnline: false, lastSeen: '1h ago' },
    { id: 5, username: 'Seth', profilePic: defaultPfp, isOnline: false, lastSeen: '6h ago' },
    { id: 6, username: 'Bonebottom', profilePic: defaultPfp, isOnline: false, lastSeen: '12h ago' },
    { id: 7, username: 'Caravan', profilePic: defaultPfp, isOnline: false, lastSeen: '1d ago' },
   ];
  }

  return [
   { id: 1, username: 'CyberNinja', profilePic: defaultPfp, isOnline: true },
   { id: 2, username: 'NeonKnight', profilePic: defaultPfp, isOnline: true },
   { id: 3, username: 'PixelWarrior', profilePic: defaultPfp, isOnline: true },
   { id: 4, username: 'VoidHacker', profilePic: defaultPfp, isOnline: false, lastSeen: '2h ago' },
   { id: 5, username: 'GlitchMaster', profilePic: defaultPfp, isOnline: false, lastSeen: '5h ago' },
   { id: 6, username: 'QuantumDreamer', profilePic: defaultPfp, isOnline: false, lastSeen: '1d ago' },
   { id: 7, username: 'ShadowRunner', profilePic: defaultPfp, isOnline: false, lastSeen: '3d ago' },
  ];
 };

 const friends = getFriendsList();
 const onlineFriends = friends.filter(f => f.isOnline);
 const offlineFriends = friends.filter(f => !f.isOnline);

 return (
  <div ref={containerRef} className={`friends-container ${isExpanded ? 'expanded' : ''}`}>
   {/* Expanded Friends List */}
   {isExpanded && (
    <div className="friends-list">
     {/* Online Friends */}
     {onlineFriends.length > 0 && (
      <div className="friends-section">
       <div className="section-header">
        <span className="online-indicator"></span>
        <h3>Online ({onlineFriends.length})</h3>
       </div>
       {onlineFriends.map(friend => (
        <div key={friend.id} className="friend-item">
         <div className="friend-avatar-wrapper">
          <img src={friend.profilePic} alt={friend.username} className="friend-avatar" />
          <span className="status-dot online"></span>
         </div>
         <div className="friend-info">
          <span className="friend-username">{friend.username}</span>
          <span className="friend-status online-text">Online</span>
          <button
           className="friend-message-btn"
           title={`Message ${friend.username}`}
           aria-label={`Message ${friend.username}`}
           onClick={() => {/* Add messaging logic here */ }}
           style={{ background: 'none', border: 'none', cursor: 'pointer', marginLeft: '0.5rem', padding: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', transition: 'transform 0.15s' }}
          >
           <MessageIcon />
          </button>
         </div>
        </div>
       ))}
      </div>
     )}

     {/* Offline Friends */}
     {offlineFriends.length > 0 && (
      <div className="friends-section">
       <div className="section-header">
        <span className="offline-indicator"></span>
        <h3>Offline ({offlineFriends.length})</h3>
       </div>
       {offlineFriends.map(friend => (
        <div key={friend.id} className="friend-item">
         <div className="friend-avatar-wrapper">
          <img src={friend.profilePic} alt={friend.username} className="friend-avatar" />
          <span className="status-dot offline"></span>
         </div>
         <div className="friend-info">
          <span className="friend-username">{friend.username}</span>
          <span className="friend-status offline-text">{friend.lastSeen}</span>
         </div>
        </div>
       ))}
      </div>
     )}
    </div>
   )}

   {/* Toggle Button */}
   <button
    className="friends-toggle"
    onClick={() => setIsExpanded(!isExpanded)}
   >
    <span className="toggle-icon">{isExpanded ? '✕' : '👥'}</span>
    <span className="toggle-text">{isExpanded ? 'Close' : 'Friends'}</span>
    {!isExpanded && onlineFriends.length > 0 && (
     <span className="online-badge">{onlineFriends.length}</span>
    )}
   </button>
  </div>
 );
}
