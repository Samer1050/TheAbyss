import axios from "axios";
import { useEffect, useContext } from "react";
import { useParams } from "react-router-dom";
import Post from "../Components/Post";
import { useState } from "react";
import CommentMenu from '../Components/CommentMenu';
import '../Styles/PostPage.css';
import { AuthContext } from '../Context/AuthContextValue';


export default function PostPage() {
 const [showDeleteModal, setShowDeleteModal] = useState(false);
 const [commentToDelete, setCommentToDelete] = useState<string | null>(null);
 const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
 const [editingCommentText, setEditingCommentText] = useState('');

 const authContext = useContext(AuthContext);
 if (!authContext) {
  throw new Error('PostPage must be used within an AuthProvider');
 }
 const { currentUser } = authContext;

 const id = useParams().id;
 const [post, setPost] = useState({
  title: '',
  content: '',
  image: '',
  video: '',
  username: '',
  createdAt: '',
  id: ''
 });
 const [comments, setComments] = useState<Array<{ id: string, username: string, text: string, createdAt?: string }>>([]);
 const [commentInput, setCommentInput] = useState('');
 useEffect(() => {
  axios.get(`http://localhost:3001/posts/${id}`).then((response) => {
   setPost(response.data);
  });
  axios.get(`http://localhost:3001/comments/${id}`).then((response) => {
   setComments(Array.isArray(response.data) ? response.data : []);
  });
 }, [id]);

 function handleDeleteComment(commentId: string) {
  setCommentToDelete(commentId);
  setShowDeleteModal(true);
 }

 function addComment(e: React.FormEvent) {
  e.preventDefault();

  // Prevent empty comments
  if (!commentInput.trim()) {
   return;
  }

  if (!currentUser) {
   console.error('No current user found');
   return;
  }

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

  axios.post(`http://localhost:3001/comments`, {
   text: commentInput,
   postId: id,
  }, {
   headers: {
    accessToken: userSession.accessToken
   }
  }).then((response) => {
   if (response.data.error) {
    console.log(response.data.error);
   } else {
    setComments(prev => [...prev, response.data]);
    setCommentInput('');
   }
  });
 }


 return (
  <div className="postpage-container" style={{ position: 'relative' }}>
   {showDeleteModal && (
    <div className="modal-overlay">
     <div className="modal-box">
      <div className="modal-header">
       <h3>Delete Comment</h3>
       <button
        onClick={() => {
         setShowDeleteModal(false);
         setCommentToDelete(null);
        }}
        className="modal-close-btn"
        aria-label="Close modal"
       >×</button>
      </div>
      <div className="modal-content">
       <p>Are you sure you want to delete this comment?</p>
       <p className="warning">This action cannot be undone.</p>
      </div>
      <div className="modal-actions">
       <button
        onClick={() => {
         setShowDeleteModal(false);
         setCommentToDelete(null);
        }}
        className="modal-btn modal-btn-cancel"
       >Cancel</button>
       <button
        onClick={async () => {
         if (!commentToDelete || !currentUser) return;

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

         try {
          await axios.delete(`http://localhost:3001/comments/${commentToDelete}`, {
           headers: {
            accessToken: userSession.accessToken
           }
          });
          // Successfully deleted, update state
          setComments(prev => prev.filter(c => c.id !== commentToDelete));
          setShowDeleteModal(false);
          setCommentToDelete(null);
         } catch (error) {
          console.error('Failed to delete comment:', error);
          alert('Failed to delete comment. Please try again.');
          setShowDeleteModal(false);
          setCommentToDelete(null);
         }
        }}
        className="modal-btn modal-btn-delete"
       >Confirm</button>
      </div>
     </div>
    </div>
   )}
   <div className="postpage-post">
    <Post
     title={post.title}
     content={post.content}
     image={post.image}
     video={post.video}
     username={post.username}
     createdAt={post.createdAt}
     id={Number(id)}
    />
   </div>
   <div className="postpage-comments">
    <h2>Comments</h2>
    <form
     className="postpage-comment-form"
     onSubmit={addComment}
    >
     <div className="comment-input-wrapper">
      <textarea
       className="postpage-comment-textarea"
       placeholder="Write a comment..."
       value={commentInput}
       onChange={e => setCommentInput(e.target.value)}
      />
      <button type="submit" className="postpage-comment-send" aria-label="Post comment">
       <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M22 2L11 13" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M22 2L15 22L11 13L2 9L22 2Z" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
       </svg>
       <span className="sr-only">Post Comment</span>
      </button>
     </div>
    </form>
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
     {comments.length === 0 && <div style={{ color: '#888' }}>No comments yet.</div>}
     {comments.map((c) => (
      <div key={c.id} style={{
       background: 'rgba(255, 255, 255, 0.08)',
       backdropFilter: 'blur(10px)',
       borderRadius: '8px',
       padding: '0.7rem 0.9rem',
       boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)',
       fontSize: '0.95rem',
       position: 'relative',
       border: '1px solid rgba(255, 255, 255, 0.15)'
      }}>
       <div style={{ fontWeight: 'bold', color: '#e0e0e0', fontSize: '0.98em' }}>{c.username}</div>
       {editingCommentId === c.id ? (
        <form
         onSubmit={async (e) => {
          e.preventDefault();
          if (!currentUser) return;
          const sessionsData = localStorage.getItem('userSessions');
          if (!sessionsData) return;
          const sessions = JSON.parse(sessionsData);
          const userSession = sessions[currentUser.id.toString()];
          if (!userSession) return;
          try {
           const response = await axios.put(`http://localhost:3001/comments/${c.id}`, {
            text: editingCommentText
           }, {
            headers: { accessToken: userSession.accessToken }
           });
           if (response.data && !response.data.error) {
            setComments(prev => prev.map(com => com.id === c.id ? { ...com, text: editingCommentText } : com));
            setEditingCommentId(null);
            setEditingCommentText('');
           }
          } catch (err) {
           console.error(err);
          }
         }}
         className="edit-comment-form"
        >
         <textarea
          value={editingCommentText}
          onChange={e => setEditingCommentText(e.target.value)}
          className="edit-comment-textarea"
          autoFocus
         />
         <div className="edit-comment-actions">
          <button
           type="button"
           onClick={() => { setEditingCommentId(null); setEditingCommentText(''); }}
           className="edit-comment-cancel-btn"
          >Cancel</button>
          <button
           type="submit"
           className="edit-comment-save-btn"
          >Save</button>
         </div>
        </form>
       ) : (
        <div style={{ margin: '0.3rem 0', fontSize: '0.97em' }}>{c.text}</div>
       )}
       <div style={{ fontSize: '0.8em', color: '#c1c1c1ff' }}>
        {c.createdAt ? new Date(c.createdAt).toLocaleString('en-US', {
         year: 'numeric',
         month: 'short',
         day: 'numeric',
         hour: '2-digit',
         minute: '2-digit',
        }) : ''}
       </div>
       {currentUser?.username === c.username && (
        <CommentMenu
         onEdit={() => {
          setEditingCommentId(c.id);
          setEditingCommentText(c.text);
         }}
         onDelete={() => handleDeleteComment(c.id)}
        />
       )}
      </div>
     ))}
    </div>
   </div>
  </div>
 );
}