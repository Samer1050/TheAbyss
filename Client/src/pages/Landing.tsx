import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import axios from 'axios';

type PostPreview = {
 id: number;
 title: string;
 content: string;
 image?: string | null;
 username: string;
 createdAt: string;
};

export default function Landing() {
 const [posts, setPosts] = useState<PostPreview[]>([]);
 const [loading, setLoading] = useState(false);
 const [error, setError] = useState<string | null>(null);

 useEffect(() => {
  const fetchPosts = async () => {
   setLoading(true);
   setError(null);
   try {
    const res = await axios.get('http://localhost:3001/posts');
    const data: PostPreview[] = Array.isArray(res.data) ? res.data : [];
    setPosts(data.slice(0, 5));
   } catch {
    setError('Failed to load posts');
   } finally {
    setLoading(false);
   }
  };
  fetchPosts();
 }, []);

 const snippet = (text: string) => (text.length > 140 ? text.slice(0, 137) + '...' : text);

 return (
  <main
   style={{
    minHeight: 'calc(100vh - 64px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2rem',
    color: '#e6eef8',
    fontFamily: "Inter, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial",
   }}
  >
   <section
    style={{
     maxWidth: 980,
     width: '100%',
     display: 'grid',
     gridTemplateColumns: '1fr',
     gap: '1.25rem',
    }}
   >
    <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center', justifyContent: 'space-between' }}>
     <div>
      <h1 style={{ margin: 0, fontSize: '2.2rem', color: '#ffd6e0' }}>Welcome to TheAbyss</h1>
      <p style={{ marginTop: '0.5rem', opacity: 0.9 }}>
       A small social + marketplace demo. Share posts, browse items, and connect with friends.
      </p>
      <div style={{ marginTop: '1rem', display: 'flex', gap: '0.75rem' }}>
       <Link to="/login">
        <button style={{ padding: '0.6rem 1rem', borderRadius: 6, border: 'none', background: '#8b2635', color: '#fff', cursor: 'pointer' }}>
         Log in
        </button>
       </Link>
       <Link to="/register">
        <button style={{ padding: '0.6rem 1rem', borderRadius: 6, border: '1px solid rgba(255,255,255,0.08)', background: 'transparent', color: '#fff', cursor: 'pointer' }}>
         Create account
        </button>
       </Link>
      </div>
     </div>

     <div style={{ minWidth: 260, textAlign: 'right' }}>
      <div style={{ background: 'linear-gradient(135deg, rgba(155,231,255,0.06), rgba(255,214,224,0.04))', padding: '1rem', borderRadius: 8 }}>
       <h3 style={{ margin: '0 0 0.5rem 0' }}>Explore</h3>
       <p style={{ margin: 0, opacity: 0.9 }}>Browse posts and items in the marketplace without an account.</p>
      </div>
     </div>
    </div>

    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem' }}>
     <div style={{ background: 'rgba(255,255,255,0.02)', padding: '0.85rem', borderRadius: 8 }}>
      <h4 style={{ margin: 0 }}>Public posts</h4>
      <p style={{ marginTop: '0.5rem', opacity: 0.9 }}>Read posts from other users without signing in.</p>
     </div>
     <div style={{ background: 'rgba(255,255,255,0.02)', padding: '0.85rem', borderRadius: 8 }}>
      <h4 style={{ margin: 0 }}>Marketplace preview</h4>
      <p style={{ marginTop: '0.5rem', opacity: 0.9 }}>See items for sale and get a feel for the app.</p>
     </div>
     <div style={{ background: 'rgba(255,255,255,0.02)', padding: '0.85rem', borderRadius: 8 }}>
      <h4 style={{ margin: 0 }}>Privacy-first</h4>
      <p style={{ marginTop: '0.5rem', opacity: 0.9 }}>Your personal data stays local unless you create an account.</p>
     </div>
    </div>

    <div style={{ marginTop: '0.75rem' }}>
     <h3 style={{ margin: '0 0 0.6rem 0' }}>Recent posts</h3>
     {loading && <p>Loading posts...</p>}
     {error && <p style={{ color: '#ffb4c1' }}>{error}</p>}
     {!loading && posts.length === 0 && <p style={{ opacity: 0.85 }}>No public posts yet.</p>}
     <div style={{ display: 'grid', gap: '0.6rem' }}>
      {posts.map(p => (
       <article key={p.id} style={{ background: 'rgba(255,255,255,0.02)', padding: '0.8rem', borderRadius: 8, display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
        {p.image ? (
         <img
          src={p.image.startsWith('http') || p.image.startsWith('data:') ? p.image : `http://localhost:3001/uploads/${p.image}`}
          alt="post"
          style={{ width: 72, height: 72, objectFit: 'cover', borderRadius: 6 }}
         />
        ) : (
         <div style={{ width: 72, height: 72, background: 'rgba(255,255,255,0.03)', borderRadius: 6 }} />
        )}
        <div style={{ flex: 1 }}>
         <Link to={`/post/${p.id}`} style={{ color: '#9be7ff', textDecoration: 'none', fontWeight: 600 }}>{p.title || 'Untitled'}</Link>
         <p style={{ margin: '0.25rem 0 0 0', opacity: 0.9 }}>{snippet(p.content)}</p>
         <div style={{ marginTop: '0.25rem', opacity: 0.7, fontSize: '0.9rem' }}>By {p.username}</div>
        </div>
       </article>
      ))}
     </div>
     <div style={{ marginTop: '0.75rem' }}>
      <Link to="/searchresults" style={{ color: '#9be7ff', textDecoration: 'underline' }}>View more posts</Link>
     </div>
    </div>

    <footer style={{ marginTop: '1rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
     <Link to="/about" style={{ color: '#9be7ff', textDecoration: 'underline' }}>About</Link>
     <a href="#" style={{ color: '#ffd6e0' }}>Project repo</a>
    </footer>
   </section>
  </main>
 );
}
