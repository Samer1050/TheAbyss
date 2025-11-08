import axios from 'axios';
import { useEffect } from 'react';
import { useState } from 'react';
import Post from '../Components/Post';
import { useLocation } from 'react-router-dom';
import Sidebar from '../Components/Sidebar';
import Friends from '../Components/Friends';
import { useContext } from 'react';
import { AuthContext } from '../Context/AuthContextValue';
import '../Styles/Home.css';

type PostType = {
 title: string;
 content: string;
 image?: string;
 video?: string;
 username: string;
 createdAt: string;
 profilePic?: string;
 id: number;
};

export default function Home() {
 const [listOfPosts, setListOfPosts] = useState<PostType[]>([]);
 const location = useLocation();
 const [sidebarOpen, setSidebarOpen] = useState(false);
 const [welcomeMsg, setWelcomeMsg] = useState('');
 const context = useContext(AuthContext);
 if (!context) throw new Error('Navbar must be used within an AuthProvider');
 const { loggedIn, logout } = context;



 useEffect(() => {
  if (localStorage.getItem('showWelcome') === 'true') {
   // Try to decode username from JWT token
   const token = localStorage.getItem('accessToken');
   let username = '';
   if (token) {
    try {
     const payload = JSON.parse(atob(token.split('.')[1]));
     username = payload.username || '';
    } catch (e) {
     username = '';
     console.error('Error decoding token', e);
    }
   }
   setWelcomeMsg(username ? `Welcome back, ${username}!` : 'Welcome back!');
   setTimeout(() => {
    setWelcomeMsg('');
   }, 2000);
   setTimeout(() => {
    localStorage.removeItem('showWelcome');
   }, 2500);
  }
 }, []);

 useEffect(() => {
  const fetchData = async () => {
   try {
    const response = await axios.get('http://localhost:3001/posts');
    setListOfPosts(response.data);

   } catch (error) {
    console.error('Error fetching data:', error);
   }
  };

  fetchData();
 }, [location]);


 return (
  <>
   <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />
   {loggedIn && <Friends />}
   {welcomeMsg && (
    <div style={{
     position: 'fixed',
     top: '20px',
     left: '50%',
     transform: 'translateX(-50%)',
     background: 'linear-gradient(90deg, rgba(139, 38, 53, 0.85) 0%, rgba(107, 39, 55, 0.85) 100%)',
     color: '#fff',
     padding: '0.5rem 1.2rem',
     borderRadius: '6px',
     boxShadow: '0 2px 8px rgba(30,64,175,0.10)',
     zIndex: 1000,
     fontSize: '1rem',
     fontWeight: '500',
     letterSpacing: '0.5px',
     opacity: 0.97
    }}>
     {welcomeMsg}
    </div>
   )}
   <div className="post-container">
    {listOfPosts.map((value: PostType, key) => {
     return (
      <Post
       key={key}
       title={value.title}
       content={value.content}
       image={value.image}
       video={value.video}
       username={value.username}
       createdAt={value.createdAt}
       profilePic={value.profilePic}
       id={value.id}
      />
     );
    })}
   </div>
  </>
 );
}