import { Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Home from './pages/Home';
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

  return (
    <>
      {/* Shooting Stars Background Effect */}
      <div className="shooting-star"></div>
      <div className="shooting-star"></div>
      <div className="shooting-star"></div>
      <div className="shooting-star"></div>

      {!shouldHideNavbar && <Navbar />}
      <Routes>
        <Route path="/" element={<Home />} />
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
        <Route path="*" element={<h1>404 Not Found</h1>} />
      </Routes>
    </>
  )
}

export default App
