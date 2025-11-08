import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../Context/AuthContextValue';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import '../Styles/Register-Login.css';

type AuthFormProps = {
 type: 'login' | 'register';
};

function AuthForm({ type }: AuthFormProps) {
 const [form, setForm] = useState({ username: '', password: '' });
 const [message, setMessage] = useState('');
 const nav = useNavigate();
 const context = useContext(AuthContext);
 if (!context) throw new Error('AuthForm must be used within an AuthProvider');
 const { login } = context;
 const [loggedIn, setLoggedIn] = useState(false);

 const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  setForm({ ...form, [e.target.name]: e.target.value });
 };

 const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  const endpoint = type === 'login' ? '/users/login' : '/users/register';
  try {
   const res = await axios.post(`http://localhost:3001${endpoint}`, form);

   // Check if response contains an error (even with 200 status)
   if (res.data && res.data.error) {
    setMessage(res.data.error);
    return;
   }

   if (res.data && res.data.token) {
    // Prepare user info from login response
    const userInfo = {
     id: res.data.id,
     username: res.data.username,
     email: form.username, // Use username as email for now
     avatar: undefined, // Will be fetched during login
     balance: undefined // Will be fetched during login
    };

    await login(res.data.token, userInfo); // Use context login function with both token and userInfo
    // Set localStorage flag for welcome alert
    localStorage.setItem('showWelcome', 'true');
    setMessage(type === 'login' ? 'Login successful!' : 'Registration successful!');
    if (type === "login") {
     setLoggedIn(true);
    } else {
     setTimeout(() => {
      nav('/login');
     }, 1000);
    }
   }

  } catch (error) {
   // Handle both network errors and server errors
   const errorMessage = (error as { response?: { data?: { error?: string } } })?.response?.data?.error || (type === 'login' ? 'Login failed.' : 'Registration failed.');
   setMessage(errorMessage);
  }
 };

 useEffect(() => {
  const timer = setTimeout(() => {
   if (loggedIn) {
    nav('/');
   }
  }, 1000);
  return () => clearTimeout(timer);
 }, [loggedIn, nav]);

 return (
  <form className='form-unique' onSubmit={handleSubmit} style={{ maxWidth: 400, margin: '2rem auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
   <input
    name="username"
    type="text"
    placeholder="Username"
    value={form.username}
    onChange={handleChange}
    required
   />
   <input
    name="password"
    type="password"
    placeholder="Password"
    value={form.password}
    onChange={handleChange}
    required
   />
   <button type="submit">{type === 'login' ? 'Login' : 'Register'}</button>
   {message && (
    <div style={{
     color: message.includes('successful') ? '#22c55e' : '#ef4444',
     background: message.includes('successful')
      ? 'rgba(34, 197, 94, 0.1)'
      : 'rgba(239, 68, 68, 0.1)',
     border: `1px solid ${message.includes('successful') ? '#22c55e' : '#ef4444'}`,
     borderRadius: '8px',
     padding: '0.75rem',
     textAlign: 'center',
     fontWeight: '500',
     fontSize: '0.95rem'
    }}>
     {message}
    </div>
   )}
   <span style={{ marginTop: '1rem' }}>{type === 'login' ? 'Need an account?' : 'Already have an account?'}</span>
   <a style={{ width: 'fit-content' }} href={type === 'login' ? '/register' : '/login'}>{type === 'login' ? ' Register here.' : ' Login here.'}</a>
  </form>
 );
}

export default AuthForm;
