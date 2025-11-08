import React, { useEffect, useRef, useState, useContext } from 'react';
import { AuthContext } from '../Context/AuthContextValue';
import axios from 'axios';
import MyPosts from '../Components/MyPosts';
import { getCurrentUserToken } from '../utils/auth';

export default function Profile() {
 const [email, setEmail] = useState('');
 const [profilePic, setProfilePic] = useState('');
 const [showNotification, setShowNotification] = useState(false);
 const fileInputRef = useRef<HTMLInputElement>(null);
 const context = useContext(AuthContext);
 if (!context) throw new Error('Profile must be used within an AuthProvider');
 const { setProfileUpdated, currentUser } = context;


 useEffect(() => {
  const token = getCurrentUserToken(currentUser?.id);
  if (!token) return;

  axios.get('http://localhost:3001/users/profile', {
   headers: { accessToken: token }
  }).then((response) => {
   setEmail(response.data.email || '');
   setProfilePic(response.data.profilePic);
  });
 }, [currentUser]);

 const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  setEmail(e.target.value);
 };

 const handleEmailSave = () => {
  const token = getCurrentUserToken(currentUser?.id);
  if (!token) return;

  axios.post('http://localhost:3001/users/updateProfile', { email, profilePic }, {
   headers: { accessToken: token }
  }).then((response) => {
   if (response.data.error) {
    setShowNotification(false);
    setProfileUpdated(false);
    window.alert('Error updating profile: ' + response.data.error);
    return;
   }
   setProfileUpdated(true);
   setShowNotification(true);
   setTimeout(() => {
    setShowNotification(false);
    setProfileUpdated(false);
    window.location.reload();
   }, 1200); // Show notification, then refresh
  });
 };

 const handlePicChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  if (file) {
   const reader = new FileReader();
   reader.onloadend = () => {
    setProfilePic(reader.result as string);
   };
   reader.readAsDataURL(file);
  }
 };

 const handlePicClick = () => {
  if (fileInputRef.current) {
   fileInputRef.current.click();
  }
 };

 return (
  <>
   {/* Floating notification */}
   {showNotification && (
    <div style={{
     position: 'fixed',
     top: '2rem',
     left: '50%',
     transform: 'translateX(-50%)',
     background: 'linear-gradient(90deg, #6b2737 0%, #8b2635 100%)',
     color: '#fff',
     padding: '1rem 2rem',
     borderRadius: '1rem',
     boxShadow: '0 8px 24px rgba(139, 38, 53, 0.3)',
     fontWeight: 'bold',
     fontSize: '1.1rem',
     zIndex: 9999,
     border: '2px solid #97465d',
     letterSpacing: '0.03em',
     textAlign: 'center',
     animation: 'fadeIn 0.5s',
    }}>
     <span role="img" aria-label="success" style={{ marginRight: 8 }}>✅</span>
     Profile updated successfully!
    </div>
   )}
   <div style={{ maxWidth: 400, margin: '2rem auto', padding: '2rem', background: 'linear-gradient(135deg, #97465dff 0%, #582032ff 50%, #0f0508 100%)', border: '2px solid rgba(139, 38, 53, 0.6)', borderRadius: '1.5rem', boxShadow: '0 10px 30px rgba(139, 38, 53, 0.4)', color: '#fff', backdropFilter: 'blur(15px)' }}>
    <h1 style={{ textAlign: 'center', marginBottom: '2rem' }}>Profile Page</h1>
    <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
     <img
      src={profilePic || 'https://www.gravatar.com/avatar?d=mp'}
      alt="Profile"
      style={{ width: 100, height: 100, borderRadius: '50%', objectFit: 'cover', boxShadow: '0 2px 8px rgba(30,64,175,0.10)', border: '2px solid #fff', cursor: 'pointer' }}
      onClick={handlePicClick}
      title="Click to change profile picture"
     />
     <input
      type="file"
      accept="image/*"
      ref={fileInputRef}
      style={{ display: 'none' }}
      onChange={handlePicChange}
     />
    </div>
    <div style={{ marginBottom: '2rem' }}>
     <label htmlFor="email" style={{ fontWeight: 'bold', display: 'block', marginBottom: '0.5rem' }}>Email:</label>
     <input
      id="email"
      type="email"
      value={email || ''}
      onChange={handleEmailChange}
      style={{ width: '100%', padding: '0.5rem', borderRadius: 8, border: '1px solid #b3aee7', fontSize: '1rem', marginBottom: '1rem' }}
     />
     <button
      onClick={handleEmailSave}
      style={{ background: 'linear-gradient(90deg, #6b2737 0%, #8b2635 100%)', color: '#fff', border: 'none', borderRadius: 8, padding: '0.5rem 1.2rem', fontWeight: 'bold', fontSize: '1rem', cursor: 'pointer', boxShadow: '0 2px 8px rgba(30,64,175,0.10)' }}
     >
      Save Profile
     </button>
    </div>
   </div>
   <h2 style={{ textAlign: 'center', margin: '2rem 0', fontSize: '1.5rem', fontWeight: 'bold', color: '#b6b1b1ff' }}>My posts:</h2>
   <div style={{ background: 'none', alignContent: 'center', display: 'flex', justifyContent: 'center', marginTop: '1rem' }}>
    <MyPosts />
   </div>
  </>
 );
}