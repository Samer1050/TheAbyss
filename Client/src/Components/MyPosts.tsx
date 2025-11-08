import React, { useEffect, useState, useContext } from 'react'
import axios from 'axios'
import Post from './Post';
import '../Styles/MyPosts.css';
import { AuthContext } from '../Context/AuthContextValue';

type PostType = {
  title: string;
  content: string;
  image?: string;
  video?: string;
  username: string;
  createdAt: string;
  id: number;
};

export default function MyPosts() {
  const [listOfPosts, setListOfPosts] = useState<PostType[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const authContext = useContext(AuthContext);
  if (!authContext) {
    throw new Error('MyPosts must be used within an AuthProvider');
  }
  const { currentUser } = authContext;


  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) return;

    axios.get('http://localhost:3001/posts/mine', {
      headers: {
        accessToken: token
      }
    }).then((response) => {
      setListOfPosts(response.data);
    });
  }, [currentUser]);


  const handleDeleteRequest = (id: number) => {
    setDeleteId(id);
    setModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (deleteId === null) return;
    const token = localStorage.getItem('accessToken');
    if (!token) return;

    try {
      await axios.delete(`http://localhost:3001/posts/${deleteId}`, {
        headers: { accessToken: token }
      });
      setListOfPosts(listOfPosts.filter(post => post.id !== deleteId));
      setModalOpen(false);
      setDeleteId(null);
    } catch (err) {
      console.log(err);
      setModalOpen(false);
      setDeleteId(null);
      // Optionally show error modal or toast
    }
  };

  const handleDeleteCancel = () => {
    setModalOpen(false);
    setDeleteId(null);
  };

  // close modal on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && modalOpen) {
        setModalOpen(false);
        setDeleteId(null);
      }
    };
    if (modalOpen) document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [modalOpen]);

  return (
    <div className="myposts-container">
      {listOfPosts.length > 0 ?
        listOfPosts.map((value: PostType) => (
          <Post
            title={value.title}
            content={value.content}
            image={value.image}
            video={value.video}
            username={value.username}
            createdAt={value.createdAt}
            id={value.id}
            showDelete={true}
            onDelete={handleDeleteRequest}
          />

        )
        ) :
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '40vh', width: '100%',
        }}>
          <div style={{
            background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 25%, #4a1e3a 50%, #6b2737 75%, #2a1a3d 100%)',
            borderRadius: '1rem',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
            padding: '3rem 2.5rem',
            maxWidth: 450,
            textAlign: 'center',
            color: '#fff',
            margin: '0 auto',
            border: '1px solid rgba(192, 132, 252, 0.3)',
            fontFamily: "'Segoe UI', Arial, sans-serif"
          }}>
            <div style={{
              fontSize: '4rem',
              marginBottom: '1.5rem'
            }}>📝</div>
            <h2 style={{
              fontWeight: 'bold',
              fontSize: '2.2rem',
              marginBottom: '1.5rem',
              color: '#c084fc',
              letterSpacing: '0.05em'
            }}>No Posts Found!</h2>
            <p style={{
              fontSize: '1.2rem',
              color: 'rgba(255, 255, 255, 0.87)',
              marginBottom: '2.5rem',
              lineHeight: '1.6'
            }}>You haven't created any posts yet.<br />Start sharing your thoughts and creations!</p>
            <a href='/createpost' style={{
              display: 'inline-block',
              background: 'linear-gradient(90deg, #6b2737 0%, #8b2635 100%)',
              color: '#ffffff',
              fontWeight: 'bold',
              fontSize: '1.1rem',
              padding: '1rem 2.5rem',
              borderRadius: '8px',
              textDecoration: 'none',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)',
              transition: 'all 0.3s ease',
              border: '1px solid transparent'
            }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'linear-gradient(90deg, #8b2635 0%, #a73039 100%)';
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.3)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'linear-gradient(90deg, #6b2737 0%, #8b2635 100%)';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.2)';
              }}>Create Post</a>
          </div>
        </div>
      }

      {modalOpen && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="delete-modal-title">
          <div className="glassy-modal" id="delete-modal">
            <div className="modal-icon" aria-hidden>⚠️</div>
            <h3 id="delete-modal-title" className="modal-title">Delete Post?</h3>
            <p className="modal-desc">Are you sure you want to delete this post?<br />This action cannot be undone.</p>
            <div className="modal-actions">
              <button className="modal-btn cancel" onClick={handleDeleteCancel}>Cancel</button>
              <button className="modal-btn confirm" onClick={handleDeleteConfirm}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}