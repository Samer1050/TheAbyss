import { Link } from "react-router-dom";
import '../Styles/Navbar.css';
import { useLocation } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../Context/AuthContextValue';
import UserSwitcher from './UserSwitcher';
import axios from 'axios';
import { useState } from 'react';


export default function Navbar() {
  const [showSearch, setShowSearch] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const location = useLocation();
  const nav = useNavigate();
  const context = useContext(AuthContext);
  if (!context) throw new Error('Navbar must be used within an AuthProvider');
  const { loggedIn, currentUser } = context;

  const getCurrentUserToken = () => {
    if (!currentUser) return null;

    const sessionsData = localStorage.getItem('userSessions');
    if (!sessionsData) return null;

    const sessions = JSON.parse(sessionsData);
    const userSession = sessions[currentUser.id.toString()];
    return userSession?.accessToken || null;
  };

  function submitSearch() {
    const token = getCurrentUserToken();
    if (!token) {
      console.error('No authentication token found');
      return;
    }

    axios.get(`http://localhost:3001/users/search?query=${searchValue}`, { headers: { accessToken: token } })
      .then((response) => {
        console.log('Search results:', response.data);
        nav('/searchresults', { state: { results: response.data, query: searchValue } });
      })
      .catch((error) => {
        console.error('Error searching users:', error);
      });
  }

  return (
    <nav className="navbar">
      <button className="navbar-logo" onClick={() => nav('/')}>The Abyss</button>
      <div className="navbar-links">
        {loggedIn ? (
          <>
            {(location.pathname == '/') && (
              <>
                <span style={{ display: 'flex', alignItems: 'center', marginRight: '2rem', position: 'relative' }}>
                  <span
                    style={{
                      fontSize: '1.5rem',
                      marginRight: '0.5rem',
                      color: '#ffffff',
                      cursor: 'pointer',
                      marginTop: '0.2rem',
                      filter: 'drop-shadow(0 0 8px rgba(255, 255, 255, 0.6)) drop-shadow(0 0 16px rgba(127, 110, 220, 0.4))',
                      transition: 'all 0.2s'
                    }}
                    onClick={() => setShowSearch((prev) => !prev)}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none">
                      <circle cx="11" cy="11" r="7" stroke="#ffffff" strokeWidth="2.5" fill="rgba(255, 255, 255, 0.1)" />
                      <rect x="16.5" y="16.5" width="20.2" height="2.2" rx="1.1" transform="rotate(45 16.5 16.5)" fill="#ffffff" />
                    </svg>
                  </span>
                  {showSearch && (
                    <div style={{
                      position: 'absolute', left: 0, top: '2.5rem', width: '220px',
                      background: 'linear-gradient(90deg, #6b2737 0%, #8b2635 100%)', borderRadius: '1.2rem', boxShadow: '0 4px 16px rgba(30,64,175,0.13)',
                      border: '1px solid #debfbfff', padding: '0.4rem 1.1rem', zIndex: 100,
                      display: 'flex', alignItems: 'center',
                    }}>
                      <input
                        type="text"
                        value={searchValue}
                        onChange={e => setSearchValue(e.target.value)}
                        placeholder="Search users..."
                        onKeyDown={e => {
                          if (e.key === 'Enter') {
                            submitSearch();
                          }
                        }}
                        style={{
                          border: 'none', outline: 'none', background: 'transparent', color: '#ffffff', fontSize: '1rem', width: '100%'
                        }}
                        autoFocus
                      />
                    </div>
                  )}
                  <Link to="/createpost" style={{
                    fontWeight: 'bold',
                    fontSize: '1.5rem',
                    color: '#ffffff',
                    textDecoration: 'none',
                    marginBottom: '0.1rem',
                    marginLeft: showSearch ? '8.5rem' : '3rem',
                    marginRight: '2rem',
                    textShadow: '0 0 8px rgba(255, 255, 255, 0.6), 0 0 16px rgba(127, 110, 220, 0.4)',
                    transition: 'all 0.2s'
                  }}>Create Post</Link>

                </span>
                <div className="user-switcher-container">
                  <UserSwitcher />
                </div>
              </>
            )}
          </>
        ) : (
          <>
            {location.pathname == '/register' && <Link to="/login" style={{
              fontWeight: 'bold',
              fontSize: '1.5rem',
              color: '#ffffff',
              textDecoration: 'none',
              textShadow: '0 0 8px rgba(255, 255, 255, 0.6), 0 0 16px rgba(127, 110, 220, 0.4)',
              transition: 'all 0.2s'
            }}>Login</Link>}
            {location.pathname == '/login' && <Link to="/register" style={{
              fontWeight: 'bold',
              fontSize: '1.5rem',
              color: '#ffffff',
              textDecoration: 'none',
              textShadow: '0 0 8px rgba(255, 255, 255, 0.6), 0 0 16px rgba(127, 110, 220, 0.4)',
              transition: 'all 0.2s'
            }}>Register</Link>}
            {location.pathname == '/' && <Link to="/login" style={{
              color: '#ffffff',
              textDecoration: 'none',
              textShadow: '0 0 8px rgba(255, 255, 255, 0.6), 0 0 16px rgba(127, 110, 220, 0.4)',
              transition: 'all 0.2s'
            }}>Login</Link>}
            {location.pathname == '/' && <Link to="/register" style={{
              color: '#ffffff',
              textDecoration: 'none',
              textShadow: '0 0 8px rgba(255, 255, 255, 0.6), 0 0 16px rgba(127, 110, 220, 0.4)',
              transition: 'all 0.2s'
            }}>Register</Link>}
          </>
        )}
      </div>
    </nav>
  );
}