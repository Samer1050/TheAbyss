import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import SecretCode from './SecretCode';

interface ProtectedMarketplaceRouteProps {
 children: React.ReactNode;
}

export default function ProtectedMarketplaceRoute({ children }: ProtectedMarketplaceRouteProps) {
 const [showSecretForm, setShowSecretForm] = useState(true);
 const [accessGranted, setAccessGranted] = useState(false);
 const navigate = useNavigate();

 // Check for existing access on component mount
 useEffect(() => {
  const sessionAccess = sessionStorage.getItem('marketplaceAccess');

  if (sessionAccess === 'granted') {
   setAccessGranted(true);
   setShowSecretForm(false);
  } else {
   // Clear any old access tokens
   localStorage.removeItem('marketplaceAccess');
   localStorage.removeItem('marketplaceAccessTime');
   setAccessGranted(false);
   setShowSecretForm(true);
  }
 }, []);

 const handleAccessGranted = () => {
  // Store access in sessionStorage only (clears when browser session ends)
  sessionStorage.setItem('marketplaceAccess', 'granted');
  setShowSecretForm(false);
  setAccessGranted(true);
 };

 const handleCloseSecretForm = () => {
  setShowSecretForm(false);
  // Redirect to home page
  navigate('/');
 };

 if (accessGranted) {
  return <>{children}</>;
 }

 return (
  <>
   {showSecretForm && (
    <SecretCode onClose={handleCloseSecretForm} onSuccess={handleAccessGranted} />
   )}
   {/* Show a loading or placeholder while secret form is open */}
   <div style={{
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 25%, #4a1e3a 50%, #6b2737 75%, #2a1a3d 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#fff'
   }}>
    <div style={{ textAlign: 'center' }}>
     <h2 style={{ color: '#c084fc', marginBottom: '1rem' }}>Accessing Marketplace...</h2>
     <p style={{ color: 'rgba(255, 255, 255, 0.7)' }}>Please enter your access code</p>
    </div>
   </div>
  </>
 );
}