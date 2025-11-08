import React, { useState, useContext } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import '../Styles/PostForm.css';
import { AuthContext } from '../Context/AuthContextValue';
import { getCurrentUserToken } from '../utils/auth';

function PostForm() {
 const [form, setForm] = useState({
  title: '',
  content: ''
 });
 const [file, setFile] = useState<File | null>(null);
 const [message, setMessage] = useState('');
 const nav = useNavigate();

 const authContext = useContext(AuthContext);
 if (!authContext) {
  throw new Error('PostForm must be used within an AuthProvider');
 }
 const { currentUser } = authContext;

 const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
  setForm({ ...form, [e.target.name]: e.target.value });
 };

 const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  if (e.target.files && e.target.files[0]) {
   setFile(e.target.files[0]);
  } else {
   setFile(null);
  }
 };

 const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  const formData = new FormData();
  formData.append('title', form.title);
  formData.append('content', form.content);
  if (file) {
   // Check file type and append as image or video
   if (file.type.startsWith('image/')) {
    formData.append('image', file);
   } else if (file.type.startsWith('video/')) {
    formData.append('video', file);
   }
  }
  try {
   console.log(formData);
   const token = getCurrentUserToken(currentUser?.id);
   if (!token) {
    setMessage('Authentication error. Please login again.');
    return;
   }

   await axios.post('http://localhost:3001/posts', formData, {
    headers: {
     'Content-Type': 'multipart/form-data',
     accessToken: token
    }
   });
   setMessage('Post created!');
   setForm({ title: '', content: '' });
   setFile(null);
   nav('/');
  } catch {
   setMessage('Error creating post.');
  }
 };

 return (
  <form className="post-form" onSubmit={handleSubmit}>
   <input name="title" placeholder="Title" value={form.title} onChange={handleChange} required />
   <textarea name="content" placeholder="Content" value={form.content} onChange={handleChange} required />
   <label className="file-label" htmlFor="file-upload">{file ? "Change File" : "Choose File"}</label>
   <input id="file-upload" type="file" className='file' accept="image/*,video/*" onChange={handleFileChange} />
   {file && <div className="file-name">{file.name}</div>}
   <button type="submit">Create Post</button>
   {message && <div>{message}</div>}
  </form>
 );
}

export default PostForm;
