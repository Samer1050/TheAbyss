

import { useState } from 'react';

interface SecretCodeProps {
 onClose: () => void;
 onSuccess: () => void;
}

export default function SecretCode({ onClose, onSuccess }: SecretCodeProps) {
 const [error, setError] = useState('');
 const [code, setCode] = useState('');

 function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const secretCode = formData.get('secretCode') as string;

  if (secretCode === '1111') {
   // Correct code - access granted
   onSuccess(); // This will trigger access granted in parent component
  } else {
   // Wrong code - show error
   setError('Invalid secret code. Access denied.');
   setCode('');
  }
 }

 return (
  <div style={{
   position: 'fixed',
   top: 0,
   left: 0,
   width: '100vw',
   height: '100vh',
   background: 'rgba(0, 0, 0, 0.8)',
   display: 'flex',
   alignItems: 'center',
   justifyContent: 'center',
   zIndex: 1000,
   backdropFilter: 'blur(5px)',
   WebkitBackdropFilter: 'blur(5px)'
  }}>
   <div style={{
    background: 'linear-gradient(135deg, #5f2636ff 10%, #450e1fff 40%, #33000fff 100%)',
    border: '1px solid rgba(192, 132, 252, 0.3)',
    borderRadius: '1rem',
    padding: '3rem 2.5rem',
    minWidth: 400,
    maxWidth: '90vw',
    textAlign: 'center',
    color: '#fff',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
    fontFamily: "'Segoe UI', Arial, sans-serif"
   }}>
    {/* Close button */}
    <button
     onClick={onClose}
     style={{
      position: 'absolute',
      top: '1rem',
      right: '1rem',
      background: 'transparent',
      border: 'none',
      color: '#c084fc',
      fontSize: '1.5rem',
      cursor: 'pointer',
      padding: '0.5rem',
      borderRadius: '50%',
      transition: 'all 0.3s ease'
     }}
     onMouseEnter={(e) => {
      e.currentTarget.style.background = 'rgba(192, 132, 252, 0.1)';
      e.currentTarget.style.color = '#e879f9';
     }}
     onMouseLeave={(e) => {
      e.currentTarget.style.background = 'transparent';
      e.currentTarget.style.color = '#c084fc';
     }}
    >
     ✕
    </button>

    <div style={{ fontSize: '3rem', marginBottom: '1.5rem' }}>🔐</div>

    <h2 style={{
     fontWeight: 'bold',
     fontSize: '2rem',
     marginBottom: '1rem',
     color: '#79767bff',
     letterSpacing: '0.05em'
    }}>Access Control</h2>

    <p style={{
     fontSize: '1.1rem',
     color: 'rgba(255, 255, 255, 0.87)',
     marginBottom: '2rem',
     lineHeight: '1.6'
    }}>Enter the secret code to access the marketplace</p>

    <form onSubmit={handleSubmit}>
     <div style={{ marginBottom: '1.5rem' }}>
      <input
       type="password"
       id="secretCode"
       name="secretCode"
       value={code}
       onChange={(e) => {
        setCode(e.target.value);
        setError(''); // Clear error when user types
       }}
       placeholder="Enter secret code"
       required
       style={{
        width: '100%',
        padding: '1rem',
        fontSize: '1.5rem',
        borderRadius: '8px',
        border: error ? '2px solid #dc2626' : '1px solid rgba(192, 132, 252, 0.3)',
        background: 'rgba(0, 0, 0, 0.3)',
        color: '#fff',
        textAlign: 'center',
        letterSpacing: '0.2em',
        fontFamily: 'monospace',
        transition: 'all 0.3s ease'
       }}
       onFocus={(e) => {
        e.currentTarget.style.borderColor = '#c084fc';
        e.currentTarget.style.boxShadow = '0 0 10px rgba(192, 132, 252, 0.3)';
       }}
       onBlur={(e) => {
        e.currentTarget.style.borderColor = error ? '#dc2626' : 'rgba(192, 132, 252, 0.3)';
        e.currentTarget.style.boxShadow = 'none';
       }}
      />
     </div>

     {error && (
      <div style={{
       color: '#dc2626',
       fontSize: '0.9rem',
       marginBottom: '1.5rem',
       padding: '0.5rem',
       background: 'rgba(220, 38, 38, 0.1)',
       border: '1px solid rgba(220, 38, 38, 0.3)',
       borderRadius: '0.5rem'
      }}>
       {error}
      </div>
     )}

     <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
      <button
       type="button"
       onClick={onClose}
       style={{
        background: 'linear-gradient(90deg, #6b2737 0%, #8b2635 100%)',
        color: '#ffffff',
        border: '1px solid transparent',
        borderRadius: '8px',
        padding: '0.8rem 1.5rem',
        fontSize: '1rem',
        cursor: 'pointer',
        fontWeight: '500',
        transition: 'all 0.3s ease',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)',
        fontFamily: 'inherit'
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
       }}
      >
       Cancel
      </button>

      <button
       type="submit"
       style={{
        background: 'linear-gradient(135deg, rgba(0, 0, 0, 0.9), rgba(181, 53, 183, 0.9))',
        color: '#00ffff',
        border: '2px solid #00ffff',
        borderRadius: '0.5rem',
        padding: '1rem 2rem',
        fontSize: '1.1rem',
        cursor: 'pointer',
        fontWeight: 'bold',
        fontFamily: "'Orbitron', 'Courier New', monospace",
        textTransform: 'uppercase',
        letterSpacing: '0.1em',
        textShadow: '0 0 10px #00ffff, 0 0 20px #00ffff',
        boxShadow: '0 0 20px rgba(0, 255, 255, 0.4), inset 0 0 20px rgba(139, 92, 246, 0.2)',
        transition: 'all 0.3s ease',
        position: 'relative',
        overflow: 'hidden'
       }}
       onMouseEnter={(e) => {
        e.currentTarget.style.background = 'linear-gradient(135deg, rgba(27, 6, 212, 0.9), rgba(139, 92, 246, 0.9))';
        e.currentTarget.style.transform = 'scale(1.05) translateY(-2px)';
        e.currentTarget.style.boxShadow = '0 0 30px rgba(0, 255, 255, 0.6), inset 0 0 30px rgba(139, 92, 246, 0.3), 0 0 60px rgba(0, 255, 255, 0.3)';
        e.currentTarget.style.color = '#ff00ff';
        e.currentTarget.style.borderColor = '#ff00ff';
        e.currentTarget.style.textShadow = '0 0 15px #ff00ff, 0 0 30px #ff00ff, 0 0 45px #ff00ff';
       }}
       onMouseLeave={(e) => {
        e.currentTarget.style.background = 'linear-gradient(135deg, rgba(0, 0, 0, 0.9), rgba(181, 53, 183, 0.9))';
        e.currentTarget.style.transform = 'scale(1) translateY(0)';
        e.currentTarget.style.boxShadow = '0 0 20px rgba(0, 255, 255, 0.4), inset 0 0 20px rgba(139, 92, 246, 0.2)';
        e.currentTarget.style.color = '#00ffff';
        e.currentTarget.style.borderColor = '#00ffff';
        e.currentTarget.style.textShadow = '0 0 10px #00ffff, 0 0 20px #00ffff';
       }}
      >
       <span style={{
        position: 'relative',
        zIndex: 2,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.8rem'
       }}>
        <span style={{
         fontSize: '1rem',
         filter: 'drop-shadow(0 0 8px currentColor)'
        }}>🚀</span>
        ACCESS NEXUS
        <span style={{
         fontSize: '1.1rem',
         filter: 'drop-shadow(0 0 8px currentColor)'
        }}>⬡</span>
       </span>
      </button>
     </div>
    </form>
   </div>
  </div>
 );
}