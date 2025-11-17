import React, { useContext } from 'react';
import '../Styles/Sidebar.css';
import { AuthContext } from '../Context/AuthContextValue';

interface SidebarProps {
 open: boolean;
 setOpen: (open: boolean) => void;
}

function Sidebar({ open, setOpen }: SidebarProps) {

 const context = useContext(AuthContext);
 if (!context) throw new Error('Navbar must be used within an AuthProvider');
 const { loggedIn, logout, currentUser } = context;
 return (
  <>
   {/* Backdrop overlay */}
   {open && (
    <div
     className="sidebar-backdrop"
     onClick={() => setOpen(false)}
     style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      zIndex: 1200,
      backdropFilter: 'blur(2px)',
     }}
    />
   )}
   {/* Arrow handle, always visible at left edge, slides with sidebar */}
   <button
    className={`sidebar-handle${open ? ' open' : ''}`}
    onClick={() => {
     if (typeof setOpen === 'function') setOpen(!open);
    }}
    aria-label={open ? 'Close sidebar' : 'Open sidebar'}
    style={{
     position: 'fixed',
     top: '50%',
     left: open ? '300px' : '0',
     transform: 'translateY(-50%)',
     zIndex: 1300,
     background: 'rgba(255,255,255,0.18)',
     border: '1.5px solid rgba(139,38,53,0.25)',
     borderRadius: '0 14px 14px 0',
     boxShadow: '2px 0 16px 2px rgba(139,38,53,0.10), 0 2px 8px rgba(30,64,175,0.10)',
     width: '44px',
     height: '54px',
     display: 'flex',
     alignItems: 'center',
     justifyContent: 'center',
     cursor: 'pointer',
     transition: 'left 0.3s cubic-bezier(0.4,0,0.2,1), background 0.2s',
     backdropFilter: 'blur(8px)',
     WebkitBackdropFilter: 'blur(8px)',
     outline: 'none',
    }}
   >
    {/* Arrow icon changes direction based on open state */}
    <span style={{ fontSize: '22px', color: '#717171ff', fontWeight: 'bold', textShadow: '0 2px 8px rgba(139,38,53,0.18), 0 0 2px #fff' }}>
     {open ? '◀' : '▶'}
    </span>
   </button>
   <aside className={`sidebar${open ? ' open' : ''}`}>
    <nav>
     <ul>
      <li></li>
      <li>
       <a href={loggedIn ? "/profile" : "/login"}>Profile</a><span style={{ marginLeft: '0.5rem', color: '#948e8eff' }}>{!loggedIn && '(account required!)'}</span>
      </li>
      <li style={{ position: 'relative' }}>
       <a href={loggedIn ? "/messages" : "/login"} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
        Messages
        {loggedIn && (
         <span style={{ background: '#e23f6f', color: '#fff', padding: '0.12rem 0.45rem', borderRadius: 999, fontSize: '0.75rem', fontWeight: 700 }}>3</span>
        )}
       </a>
       <span style={{ marginLeft: '0.5rem', color: '#948e8eff' }}>{!loggedIn && '(account required!)'}</span>
      </li>
      <li></li>
      <li style={{ position: 'relative' }}>
       <a
        href={loggedIn ? "/marketplace" : "/login"}
        style={{
         position: 'relative',
         transition: 'all 0.3s ease'
        }}
        onMouseEnter={(e) => {
         const overlay = e.currentTarget.querySelector('.secret-overlay');
         if (overlay) {
          (overlay as HTMLElement).style.opacity = '1';
          (overlay as HTMLElement).style.transform = 'scale(1)';
         }
        }}
        onMouseLeave={(e) => {
         const overlay = e.currentTarget.querySelector('.secret-overlay');
         if (overlay) {
          (overlay as HTMLElement).style.transition = 'opacity 1s ease, transform 1s ease';
          (overlay as HTMLElement).style.opacity = '0';
          (overlay as HTMLElement).style.transform = 'scale(0.8)';
          // Reset transition after hiding
          setTimeout(() => {
           if (overlay) {
            (overlay as HTMLElement).style.transition = 'all 5s cubic-bezier(0.68, -0.55, 0.265, 1.55)';
           }
          }, 100);
         }
        }}
       >
        Marketplace
        <div
         className="secret-overlay"
         style={{
          textAlign: 'center',
          position: 'absolute',
          top: '0px',
          left: '0px',
          bottom: '0px',
          right: '0px',
          transform: 'scale(0.8)',
          background: 'linear-gradient(135deg, rgba(11, 7, 128, 0.95), rgba(187, 57, 194, 0.95))',
          color: '#670264ff',
          padding: '1rem 1rem',
          borderRadius: '0.5rem',
          fontSize: '1rem',
          fontWeight: 'bold',
          fontFamily: "'Courier New', monospace",
          textTransform: 'uppercase',
          letterSpacing: '0.1em',
          border: '2px solid #00ffff',
          boxShadow: '0 0 15px rgba(136, 25, 146, 0.5), inset 0 0 10px rgba(139, 92, 246, 0.3)',
          textShadow: '0 0 8px #e023f1ff',
          opacity: '0',
          transition: 'all 5s cubic-bezier(0.68, -0.55, 0.265, 1.55)',
          zIndex: 100,
          whiteSpace: 'nowrap',
          pointerEvents: 'none'
         }}
        >
         <span style={{ fontWeight: '900', fontSize: '1.1em', WebkitTextStroke: '1px #00ffff' }}>⬢</span> SECRET NEXUS <span style={{ fontWeight: '900', fontSize: '1.1em', WebkitTextStroke: '1px #00ffff' }}>⬢</span>
        </div>
       </a>
       <span style={{ marginLeft: '0.5rem', color: '#948e8eff' }}>{!loggedIn && '(account required!)'}</span>
      </li>
      <li>
       <a href={loggedIn ? "/about" : "/login"}>About</a><span style={{ marginLeft: '0.5rem', color: '#948e8eff' }}>{!loggedIn && '(account required!)'}</span>
      </li>
      <li></li>
      <li></li>
      <li>
       {loggedIn && <button className="logout-btn" onClick={() => logout(currentUser?.id)}>Logout</button>}
      </li>
     </ul>
    </nav>
   </aside>
  </>
 );
}

export default Sidebar;