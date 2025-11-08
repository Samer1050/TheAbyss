import { useLocation, useNavigate } from 'react-router-dom';

type UserResult = {
 id: number;
 username: string;
 email?: {
  email: string;
  profilePic?: string;
 };
 posts?: {
  id: number;
  title: string;
  content: string;
  createdAt: string;
  image?: string;
  video?: string;
 }[];
};

export default function Profile() {
 const location = useLocation();
 const navigate = useNavigate();
 const results = location.state?.results as UserResult[] | undefined;



 // Render searched profile
 if (results && results.length > 0) {
  const user = results[0];
  const userProfilePic = user.email?.profilePic || 'https://www.gravatar.com/avatar?d=mp';
  const userEmail = user.email?.email || '';
  const userPosts = user.posts || [];

  // Debug logging to see what data we're getting
  console.log('User data:', user);
  console.log('User posts:', userPosts);

  return (
   <>
    <div style={{ maxWidth: 600, margin: '2rem auto', padding: '2rem', background: 'linear-gradient(135deg, #97465dff 0%, #582032ff 50%, #0f0508 100%)', borderRadius: '1.5rem', boxShadow: '0 4px 24px rgba(30,64,175,0.12)', color: '#fff' }}>
     <h1 style={{ textAlign: 'center', marginBottom: '2rem', fontSize: '2rem', fontWeight: 'bold' }}>
      Profile: {user.username}
     </h1>

     {/* Profile Picture Section */}
     <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
      <img
       src={userProfilePic}
       alt="Profile"
       style={{
        width: 150,
        height: 150,
        borderRadius: '50%',
        objectFit: 'cover',
        boxShadow: '0 8px 24px rgba(30,64,175,0.25)',
        border: '4px solid #fff',
        marginBottom: '1rem'
       }}
      />
      <div style={{ fontSize: '1.2rem', fontWeight: '500', color: '#ffffff' }}>
       <strong>Email:</strong> {userEmail || 'No email provided'}
      </div>
     </div>
    </div>

    {/* Posts Section - Outside the profile card */}
    <div style={{ maxWidth: '100%', margin: '2rem auto', padding: '0 2rem' }}>
     <h2 style={{
      textAlign: 'center',
      marginBottom: '2rem',
      fontSize: '1.8rem',
      fontWeight: 'bold',
      color: '#ffffff'
     }}>
      Posts by {user.username}
     </h2>

     {userPosts.length === 0 ? (
      <div style={{
       display: 'flex',
       flexDirection: 'column',
       alignItems: 'center',
       justifyContent: 'center',
       minHeight: '20vh',
       width: '100%'
      }}>
       <div style={{ background: 'rgba(255,255,255,0.10)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)', borderRadius: '18px', boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.18)', border: '1.5px solid rgba(255,255,255,0.25)', padding: '2rem', maxWidth: 350, textAlign: 'center', color: '#fff' }}>
        <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>📝</div>
        <h3 style={{ fontWeight: 'bold', fontSize: '1.5rem', marginBottom: '1rem', color: '#ffe6c7' }}>No posts found!</h3>
        <p style={{ fontSize: '1rem', color: '#e3e3fa' }}>This user hasn't created any posts yet.</p>
       </div>
      </div>
     ) : (
      <div style={{
       display: 'flex',
       flexWrap: 'wrap',
       gap: '2rem',
       justifyContent: 'flex-start',
       padding: '1rem 0'
      }}>
       {userPosts.map((post) => (
        <div
         key={post.id}
         onClick={() => navigate(`/post/${post.id}`)}
         style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          boxShadow: '0 2px 16px rgba(30,64,175,0.13)',
          transition: 'transform 0.18s, box-shadow 0.18s',
          background: 'none',
          padding: 0,
          cursor: 'pointer'
         }}
         onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-4px) scale(1.04)';
          e.currentTarget.style.boxShadow = '0 6px 32px rgba(30,64,175,0.18)';
         }}
         onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0) scale(1)';
          e.currentTarget.style.boxShadow = '0 2px 16px rgba(30,64,175,0.13)';
         }}
        >
         <div style={{ background: 'rgba(255,255,255,0.10)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)', borderRadius: '18px', boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.18)', border: '1.5px solid rgba(255,255,255,0.25)', color: '#fff', padding: '1.2rem 1rem', width: '310px', minWidth: '180px', maxWidth: '95vw', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
          <h3 style={{ margin: '0 0 0.7rem 0', fontSize: '1.1rem', fontWeight: 'bold', color: '#ffe6c7' }}>
           {post.title}
          </h3>

          {/* Display post image if it exists */}
          {post.image && (
           <div style={{ marginBottom: '0.5rem', width: '100%' }}>
            <img
             src={`http://localhost:3001/uploads/${post.image}`}
             alt="Post image"
             style={{
              width: '100%',
              maxHeight: '150px',
              objectFit: 'cover',
              borderRadius: '0.5rem',
              boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
             }}
             onError={(e) => {
              console.log('Image failed to load:', post.image);
              console.log('Error:', e);
             }}
             onLoad={() => {
              console.log('Image loaded successfully:', post.image);
             }}
            />
           </div>
          )}

          {/* Debug info */}
          {(() => {
           console.log(`Post ${post.id} image:`, post.image);
           return null;
          })()}

          {/* Display post video if it exists */}
          {post.video && (
           <div style={{ marginBottom: '0.5rem', width: '100%' }}>
            <video
             controls
             style={{
              width: '100%',
              maxHeight: '150px',
              borderRadius: '0.5rem',
              boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
             }}
            >
             <source src={`http://localhost:3001/uploads/${post.video}`} type="video/mp4" />
             Your browser does not support the video tag.
            </video>
           </div>
          )}

          <p style={{
           margin: '0 0 0.5rem 0',
           fontSize: '0.98rem',
           color: '#e3e3fa',
           display: '-webkit-box',
           WebkitLineClamp: 3,
           WebkitBoxOrient: 'vertical',
           overflow: 'hidden',
           lineHeight: '1.4'
          }}>
           {post.content}
          </p>
          <div style={{
           marginTop: 'auto',
           fontSize: '0.85rem',
           color: '#ffd6a0',
           textAlign: 'right'
          }}>
           {new Date(post.createdAt).toLocaleDateString()}
          </div>
         </div>
        </div>
       ))}
      </div>
     )}
    </div>
   </>
  );
 }

 // If no search results, show message to search for a user
 return (
  <div style={{ maxWidth: 600, margin: '2rem auto', padding: '2rem', background: 'linear-gradient(120deg, #6b2737 0%, #8b2635 100%)', borderRadius: '1.5rem', boxShadow: '0 4px 24px rgba(30,64,175,0.12)', color: '#fff' }}>
   <div style={{ textAlign: 'center' }}>
    <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>👤</div>
    <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1rem' }}>No Profile Found</h1>
    <p style={{ fontSize: '1.2rem', marginBottom: '2rem' }}>
     Use the search feature to find and view user profiles.
    </p>
   </div>
  </div>
 );
}
