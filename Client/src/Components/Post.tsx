import '../Styles/Post.css';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../Context/AuthContextValue';
import axios from 'axios';

type PostProps = {
 id: number;
 title: string;
 content: string;
 image?: string;
 video?: string;
 username: string;
 createdAt: string;
 profilePic?: string;
 showDelete?: boolean;
 onDelete?: (id: number) => void;
};

export default function Post({ id, title, content, image, video, username, createdAt, showDelete, onDelete, profilePic }: PostProps) {
 const [likeCount, setLikeCount] = useState(0);
 const [isLiked, setIsLiked] = useState(false);
 const [isLoading, setIsLoading] = useState(false);
 const authContext = useContext(AuthContext);
 const navigate = useNavigate();

 const currentUser = authContext?.currentUser;

 const formattedDate = new Date(createdAt).toLocaleString('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
 });

 // Load likes data when component mounts
 useEffect(() => {
  const fetchLikesData = async () => {
   try {
    const response = await axios.get(`http://localhost:3001/likes/post/${id}`);
    setLikeCount(response.data.count);

    if (currentUser) {
     const userLike = response.data.likes.find((like: { userId: number }) => like.userId === currentUser.id);
     setIsLiked(!!userLike);
    }
   } catch (error) {
    console.error('Error fetching likes:', error);
   }
  };

  fetchLikesData();
 }, [id, currentUser]);

 const handleLike = async (e: React.MouseEvent) => {
  e.stopPropagation(); // Prevent navigation to post page

  if (!currentUser) {
   alert('Please log in to like posts');
   return;
  }

  if (isLoading) return;
  setIsLoading(true);

  try {
   // Get current user's token from localStorage sessions
   const sessionsData = localStorage.getItem('userSessions');
   if (!sessionsData) {
    console.error('No user sessions found');
    return;
   }

   const sessions = JSON.parse(sessionsData);
   const userSession = sessions[currentUser.id.toString()];
   if (!userSession) {
    console.error('No session found for current user');
    return;
   }

   if (isLiked) {
    // Unlike the post
    await axios.delete(`http://localhost:3001/likes/post/${id}`, {
     headers: {
      accessToken: userSession.accessToken
     }
    });
    setIsLiked(false);
    setLikeCount(prev => prev - 1);
   } else {
    // Like the post
    await axios.post(`http://localhost:3001/likes`, {
     postId: id,
     likeType: 'like'
    }, {
     headers: {
      accessToken: userSession.accessToken
     }
    });
    setIsLiked(true);
    setLikeCount(prev => prev + 1);
   }
  } catch (error) {
   console.error('Error toggling like:', error);
  } finally {
   setIsLoading(false);
  }
 };

 const handleClick = () => {
  navigate(`/post/${id}`);
 };
 // If showDelete is true, use mypost-card classes for MyPosts
 if (showDelete) {
  return (
   <div className="mypost-card" style={{ cursor: 'pointer', position: 'relative' }} onClick={handleClick}>
    <div className="mypost-card-content">
     <h3 className="mypost-title">{title}</h3>
     {image && (
      <div style={{ marginBottom: '0.5rem', width: '100%' }}>
       <img
        src={`http://localhost:3001/uploads/${image}`}
        alt="Post image"
        style={{ width: '100%', maxHeight: '150px', objectFit: 'cover', borderRadius: '0.5rem', boxShadow: '0 2px 8px rgba(0,0,0,0.2)' }}
       />
      </div>
     )}
     {video && (
      <div style={{ marginBottom: '0.5rem', width: '100%' }}>
       <video
        controls
        style={{ width: '100%', maxHeight: '110px', borderRadius: '0.5rem', boxShadow: '0 2px 8px rgba(0,0,0,0.2)' }}
       >
        <source src={`http://localhost:3001/uploads/${video}`} type="video/mp4" />
        Your browser does not support the video tag.
       </video>
      </div>
     )}
     <p className="mypost-content">{content}</p>
     <div className="mypost-footer">{formattedDate}</div>
     {/* Like and delete buttons */}
     <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
      <button
       className={`like-button ${isLiked ? 'liked' : ''}`}
       onClick={handleLike}
       disabled={isLoading}
       title={isLiked ? 'Unlike' : 'Like'}
      >
       <span className="like-icon">{isLiked ? '❤️' : '🤍'}</span>
       <span className="like-count">{likeCount}</span>
      </button>
      {onDelete && (
       <button
        className="post-delete-btn"
        aria-label="Delete post"
        title="Delete post"
        onClick={e => { e.stopPropagation(); onDelete(id); }}
       >
        <span className="icon" aria-hidden="true">
         <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" focusable="false" role="img">
          <path d="M3 6h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M10 11v6M14 11v6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
         </svg>
        </span>
       </button>
      )}
     </div>
    </div>
   </div>
  );
 }
 // Otherwise, use default post-card for other places
 return (
  <div className="post-card" style={{ cursor: 'pointer', position: 'relative' }} onClick={handleClick}>
   <div className="post-header">
    <h2 className="post-title">{title}</h2>
    <div className="post-user">
     <span className='username-span'>
      by {username}
     </span>
     <span className='profile-pic-span'>
      {profilePic && <img className="post-profile-pic" style={{
       width: '20px', height: '20px', borderRadius: '50%', objectFit: 'cover',
       marginLeft: '0rem', boxShadow: '0 2px 8px rgba(30,64,175,0.10)', border: '1px solid #9d95f3ff'
      }} src={profilePic} alt="Profile" />}
     </span>
    </div>
   </div>
   {image && <img className="post-image" src={`http://localhost:3001/uploads/${image}`} alt="Post image" />}
   {
    video && (
     <video className="post-video" controls>
      <source src={`http://localhost:3001/uploads/${video}`} />
     </video>
    )
   }
   <div className="post-content">{content}</div>
   <footer className="post-footer">
    <div className="post-footer-left">
     <span>Posted on {formattedDate}</span>
    </div>
    <div className="post-footer-right">
     <button
      className={`like-button ${isLiked ? 'liked' : ''}`}
      onClick={handleLike}
      disabled={isLoading}
      title={isLiked ? 'Unlike' : 'Like'}
     >
      <span className="like-icon">{isLiked ? '❤️' : '🤍'}</span>
      <span className="like-count">{likeCount}</span>
     </button>
    </div>
   </footer>

  </div >
 );
}