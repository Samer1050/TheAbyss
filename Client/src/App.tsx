import { Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Home from './pages/Home';
import Landing from './pages/Landing';
import { useContext } from 'react';
import { AuthContext } from './Context/AuthContextValue';
import Login from './pages/Login';
import './Styles/App.css';
import Register from './pages/Register';
import CreatePost from './pages/CreatePost';
import Profile from './pages/Profile';
import MarketPlace from './pages/MarketPlace';
import PostPage from './pages/PostPage';
import Navbar from './Components/Navbar';
import MyProfile from './pages/MyProfile';
import AddFunds from './pages/AddFunds';
import OwnedMarketItems from './pages/OwnedMarketItems';
import ProtectedMarketplaceRoute from './Components/ProtectedMarketplaceRoute';
import About from './pages/About';
import Messages from './pages/Messages';

function App() {
  const location = useLocation();
  const hideNavbarPaths = ['/marketplace', '/addfunds', '/ownedmarketitems'];
  const shouldHideNavbar = hideNavbarPaths.includes(location.pathname);

  // Global marketplace access monitor - runs on every route change
  useEffect(() => {
    const marketplaceRoutes = ['/marketplace', '/addfunds', '/ownedmarketitems'];
    const isOnMarketplaceRoute = marketplaceRoutes.some(route =>
      location.pathname.includes(route)
    );

    // Clear access when navigating away from marketplace ecosystem
    if (!isOnMarketplaceRoute) {
      sessionStorage.removeItem('marketplaceAccess');
      localStorage.removeItem('marketplaceAccess');
      localStorage.removeItem('marketplaceAccessTime');
    }
  }, [location.pathname]);

  const context = useContext(AuthContext);
  if (!context) throw new Error('App must be used within an AuthProvider');
  const { loggedIn } = context;

  return (
    <>
      {loggedIn && !shouldHideNavbar && <Navbar />}
      <Routes>
        <Route path="/" element={loggedIn ? <Home /> : <Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/createpost" element={<CreatePost />} />
        <Route path="/profile" element={<MyProfile />} />
        <Route path="/marketplace" element={
          <ProtectedMarketplaceRoute>
            <MarketPlace />
          </ProtectedMarketplaceRoute>
        } />
        <Route path="/post/:id" element={<PostPage />} />
        <Route path="/searchresults" element={<Profile />} />
        <Route path="/addfunds" element={
          <ProtectedMarketplaceRoute>
            <AddFunds />
          </ProtectedMarketplaceRoute>
        } />
        <Route path="/ownedmarketitems" element={
          <ProtectedMarketplaceRoute>
            <OwnedMarketItems />
          </ProtectedMarketplaceRoute>
        } />
        <Route path="/about" element={<About />} />
        <Route path="/messages" element={<Messages />} />
        <Route path="*" element={<h1>404 Not Found</h1>} />
      </Routes>
    </>
  )
}

export default App
