
import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import MarketplaceItem from '../Components/MarketplaceItem';
import '../Styles/MarketPlace.css';

type MarketItem = {
  id: number;
  title: string;
  description: string;
  price: number;
  category: 'digital' | 'physical' | 'service' | 'rare';
  seller: string;
  sellerId: number;
  image?: string | null;
  rarity?: 'common' | 'uncommon' | 'rare' | 'legendary' | 'mythic';
  tags: string[];
  createdAt?: string;
  updatedAt?: string;
};

type MarketplaceResponse = {
  items: MarketItem[];
  totalCount: number;
  currentPage: number;
  totalPages: number;
};

export default function MarketPlace() {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'price' | 'rarity' | 'newest'>('newest');
  const [marketItems, setMarketItems] = useState<MarketItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    category: 'digital' as 'digital' | 'physical' | 'service' | 'rare',
    rarity: 'common' as 'common' | 'uncommon' | 'rare' | 'legendary' | 'mythic',
    tags: '',
    image: ''
  });
  const [submitLoading, setSubmitLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState<{ id: number, username: string } | null>(null);
  const [deleteLoading, setDeleteLoading] = useState<number | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingItem, setEditingItem] = useState<MarketItem | null>(null);
  const [balance, setBalance] = useState(0);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<number | null>(null);
  const [mountTime] = useState(Date.now()); // Add mount timestamp for forcing fresh renders
  const [notification, setNotification] = useState<{
    type: 'success' | 'error' | 'info';
    message: string;
    show: boolean;
  } | null>(null);

  // Fetch marketplace items from API
  const fetchMarketplaceItems = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const params: {
        page: number;
        limit: number;
        category?: string;
        search?: string;
        sortBy?: string;
      } = {
        page: currentPage,
        limit: 20
      };

      if (selectedCategory !== 'all') {
        params.category = selectedCategory;
      }

      if (searchTerm.trim()) {
        params.search = searchTerm.trim();
      }

      if (sortBy) {
        params.sortBy = sortBy;
      }

      const response = await axios.get('http://localhost:3001/marketplace', {
        params: params
      });

      const data: MarketplaceResponse = response.data;
      console.log('Marketplace items received:', data.items);
      setMarketItems(data.items);
      setTotalPages(data.totalPages);

    } catch (err) {
      console.error('Error fetching marketplace items:', err);
      setError('Failed to load marketplace items. Please try again.');
      setMarketItems([]); // Fallback to empty array
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, searchTerm, sortBy, currentPage]);

  // Fetch items when component mounts or filters change
  useEffect(() => {
    fetchMarketplaceItems();
  }, [fetchMarketplaceItems]);

  // Reset to first page when filters change (excluding currentPage to avoid infinite loop)
  useEffect(() => {
    if (currentPage !== 1) {
      setCurrentPage(1);
    }
  }, [selectedCategory, searchTerm, sortBy, currentPage]);

  // Fetch current user info and balance
  const fetchCurrentUser = useCallback(async () => {
    try {
      const token = localStorage.getItem('accessToken');
      console.log('Access token:', token ? 'exists' : 'missing');
      if (token) {
        const response = await fetch('http://localhost:3001/users/profile', {
          headers: { accessToken: token }
        });
        console.log('Profile response status:', response.status);
        if (response.ok) {
          const userData = await response.json();
          setCurrentUser({ id: userData.id, username: userData.username });
          setBalance(parseFloat(userData.balance) || 0);
        } else {
          console.log('Profile fetch failed:', response.status);
        }
      }
    } catch (error) {
      console.error('Error fetching user info:', error);
    }
  }, []);

  // Notification system
  const showNotification = useCallback((type: 'success' | 'error' | 'info', message: string) => {
    setNotification({ type, message, show: true });
    setTimeout(() => {
      setNotification(prev => prev ? { ...prev, show: false } : null);
      setTimeout(() => setNotification(null), 300); // Remove after animation
    }, 3000);
  }, []);

  // Handle item acquisition - refresh both marketplace and user data
  const handleItemAcquired = useCallback(async (success: boolean, message: string) => {
    if (success) {
      showNotification('success', message);
      await Promise.all([
        fetchMarketplaceItems(),
        fetchCurrentUser()
      ]);
    } else {
      showNotification('error', message);
    }
  }, [fetchMarketplaceItems, fetchCurrentUser, showNotification]);

  // Fetch current user info
  useEffect(() => {
    fetchCurrentUser();
  }, [fetchCurrentUser]);

  // Refresh data when user returns to the page (e.g., from AddFunds)
  useEffect(() => {
    const handleFocus = () => {
      fetchCurrentUser(); // Refresh balance when page gains focus
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [fetchCurrentUser]);

  // Handle delete item
  const handleDeleteItem = async (itemId: number) => {
    setItemToDelete(itemId);
    setShowDeleteModal(true);
  };

  // Confirm and execute delete
  const confirmDelete = async () => {
    if (!itemToDelete) return;

    try {
      setDeleteLoading(itemToDelete);

      const response = await fetch(`http://localhost:3001/marketplace/${itemToDelete}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'accessToken': localStorage.getItem('accessToken') || ''
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete item');
      }

      // Remove item from local state and show notification
      fetchMarketplaceItems();
      showNotification('success', '🗑️ Item Deleted: Digital artifact has been erased from the Nexus!');

    } catch (err) {
      console.error('Error deleting item:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete item';
      setError(errorMessage);
      showNotification('error', `🗑️ Deletion Failed: ${errorMessage}`);
    } finally {
      setDeleteLoading(null);
      setShowDeleteModal(false);
      setItemToDelete(null);
    }
  };

  // Handle edit item
  const handleEditItem = (item: MarketItem) => {
    setEditingItem(item);
    setFormData({
      title: item.title,
      description: item.description,
      price: item.price.toString(),
      category: item.category,
      rarity: item.rarity || 'common',
      tags: item.tags.join(', '),
      image: item.image || ''
    });
    setShowEditModal(true);
  };

  // Handle update item
  const handleUpdateItem = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!editingItem) return;

    try {
      setSubmitLoading(true);
      setError(null);

      // Validation
      if (!formData.title.trim() || !formData.description.trim() || !formData.price || parseFloat(formData.price) <= 0) {
        setError('Please fill in all required fields with valid values');
        return;
      }

      const tagsArray = formData.tags ? formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag) : [];

      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        price: parseFloat(formData.price),
        category: formData.category,
        rarity: formData.rarity,
        tags: tagsArray,
        image: formData.image.trim() || null
      };

      const response = await fetch(`http://localhost:3001/marketplace/${editingItem.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'accessToken': localStorage.getItem('accessToken') || ''
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update marketplace item');
      }

      const updatedItem = await response.json();

      // Update the item in local state
      setMarketItems(prev =>
        prev.map(item =>
          item.id === editingItem.id ? updatedItem : item
        )
      );

      // Reset form and close modal
      setFormData({
        title: '',
        description: '',
        price: '',
        category: 'digital',
        rarity: 'common',
        tags: '',
        image: ''
      });
      setShowEditModal(false);
      setEditingItem(null);

      // Show success notification
      showNotification('success', `🔧 Item Updated: "${updatedItem.title}" has been modified successfully!`);

    } catch (err) {
      console.error('Error updating marketplace item:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to update marketplace item';
      setError(errorMessage);
      showNotification('error', `🔧 Update Failed: ${errorMessage}`);
    } finally {
      setSubmitLoading(false);
    }
  };

  // Handle form submission
  const handleSubmitItem = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setSubmitLoading(true);
      setError(null);

      // Validation
      if (!formData.title.trim() || !formData.description.trim() || !formData.price || parseFloat(formData.price) <= 0) {
        setError('Please fill in all required fields with valid values');
        return;
      }

      const tagsArray = formData.tags ? formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag) : [];

      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        price: parseFloat(formData.price),
        category: formData.category,
        rarity: formData.rarity,
        tags: tagsArray,
        image: formData.image.trim() || null
      };

      const response = await fetch('http://localhost:3001/marketplace', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'accessToken': localStorage.getItem('accessToken') || ''
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create marketplace item');
      }

      // Reset form and close modal
      setFormData({
        title: '',
        description: '',
        price: '',
        category: 'digital',
        rarity: 'common',
        tags: '',
        image: ''
      });
      setShowAddModal(false);

      // Show success notification and refresh
      showNotification('success', `🎯 Item Listed: "${payload.title}" is now available in the Nexus!`);
      fetchMarketplaceItems();

    } catch (err) {
      console.error('Error creating marketplace item:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to create marketplace item';
      setError(errorMessage);
      showNotification('error', `💥 Creation Failed: ${errorMessage}`);
    } finally {
      setSubmitLoading(false);
    }
  };

  const categories = [
    { id: 'all', name: 'All Realms', icon: '🌌' },
    { id: 'digital', name: 'Digital Assets', icon: '💾' },
    { id: 'physical', name: 'Physical Items', icon: '📦' },
    { id: 'service', name: 'Services', icon: '⚡' },
    { id: 'rare', name: 'Rare Finds', icon: '💎' }
  ];

  return (
    <>
      <div className="marketplace-container">
        {/* Exit Button */}
        <button
          className="exit-button"
          onClick={() => navigate('/')}
          title="Exit Marketplace"
        >
          <span className="exit-icon">←</span>
          <span className="exit-text">EXIT</span>
        </button>

        {/* Balance Display */}
        <div
          onClick={() => navigate('/addfunds')}
          style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            zIndex: 1000,
            fontWeight: 700,
            fontSize: '1.2rem',
            color: '#00ffff',
            background: 'linear-gradient(135deg, rgba(138, 43, 226, 0.9), rgba(75, 0, 130, 0.9))',
            border: '2px solid #00ffff',
            borderRadius: '0.5rem',
            padding: '0.6rem 1.2rem',
            boxShadow: '0 0 30px rgba(0, 255, 255, 0.5), inset 0 0 20px rgba(138, 43, 226, 0.3)',
            backdropFilter: 'blur(15px)',
            WebkitBackdropFilter: 'blur(15px)',
            letterSpacing: '0.1em',
            textShadow: '0 0 10px #00ffff, 0 0 20px #00ffff',
            transition: 'all 0.3s ease',
            display: 'flex',
            alignItems: 'center',
            gap: '0.8rem',
            textTransform: 'uppercase',
            fontFamily: 'monospace',
            cursor: 'pointer'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.05)';
            e.currentTarget.style.boxShadow = '0 0 40px rgba(0, 255, 255, 0.7), inset 0 0 25px rgba(138, 43, 226, 0.4)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1)';
            e.currentTarget.style.boxShadow = '0 0 30px rgba(0, 255, 255, 0.5), inset 0 0 20px rgba(138, 43, 226, 0.3)';
          }}
          title="Click to add funds"
        >
          <span style={{
            color: '#ff00ff',
            fontSize: '1.4rem',
            filter: 'drop-shadow(0 0 5px #ff00ff)'
          }}>⬡</span>
          <span>{(Number(balance) || 0).toFixed(2)} NEX</span>
          <span style={{
            color: '#00ffff',
            fontSize: '1rem',
            opacity: 0.8,
            marginLeft: '0.2rem'
          }}>+</span>
        </div>

        {/* Inventory Button */}
        <div
          onClick={() => navigate('/ownedmarketitems')}
          style={{
            position: 'fixed',
            top: '80px',
            right: '20px',
            zIndex: 1000,
            marginTop: '1rem',
            fontWeight: 700,
            fontSize: '1rem',
            color: '#ff00ff',
            background: 'linear-gradient(135deg, rgba(255, 0, 255, 0.1), rgba(138, 43, 226, 0.2))',
            border: '2px solid #ff00ff',
            borderRadius: '0.5rem',
            padding: '0.8rem 1.5rem',
            boxShadow: '0 0 25px rgba(255, 0, 255, 0.4), inset 0 0 15px rgba(255, 0, 255, 0.1)',
            backdropFilter: 'blur(15px)',
            WebkitBackdropFilter: 'blur(15px)',
            letterSpacing: '0.1em',
            textShadow: '0 0 8px #ff00ff, 0 0 15px #ff00ff',
            transition: 'all 0.3s ease',
            display: 'flex',
            alignItems: 'center',
            gap: '0.8rem',
            textTransform: 'uppercase',
            fontFamily: 'monospace',
            cursor: 'pointer',
            minWidth: '160px',
            justifyContent: 'center'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.05) translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 5px 35px rgba(255, 0, 255, 0.6), inset 0 0 25px rgba(255, 0, 255, 0.2)';
            e.currentTarget.style.background = 'linear-gradient(135deg, rgba(255, 0, 255, 0.2), rgba(138, 43, 226, 0.3))';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1) translateY(0)';
            e.currentTarget.style.boxShadow = '0 0 25px rgba(255, 0, 255, 0.4), inset 0 0 15px rgba(255, 0, 255, 0.1)';
            e.currentTarget.style.background = 'linear-gradient(135deg, rgba(255, 0, 255, 0.1), rgba(138, 43, 226, 0.2))';
          }}
          title="View your digital collection"
        >
          <span style={{
            color: '#ff00ff',
            fontSize: '1.3rem',
            filter: 'drop-shadow(0 0 5px #ff00ff)',
            animation: 'pulse 3s infinite'
          }}>⬢</span>
          <span>MY NEXUS</span>
        </div>

        {/* Cyberpunk-style background */}
        <div className="marketplace-bg">
          <div className="grid-overlay"></div>
          <div className="floating-particles"></div>
        </div>

        {/* Header */}
        <div className="marketplace-header">
          <h1 className="marketplace-title">
            <span className="title-text">NEXUS</span>
            <span className="title-subtitle">MARKETPLACE</span>
          </h1>
          <p className="marketplace-tagline">Where Digital Dreams Become Reality</p>
        </div>

        {/* Controls */}
        <div className="marketplace-controls">
          <div className="search-container">
            <input
              type="text"
              placeholder="Search the digital realm..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            <div className="search-icon">🔍</div>
          </div>

          <div className="category-tabs">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`category-tab ${selectedCategory === category.id ? 'active' : ''}`}
              >
                <span className="category-icon">{category.icon}</span>
                <span className="category-name">{category.name}</span>
              </button>
            ))}
          </div>

          <div className="sort-container">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'newest' | 'price' | 'rarity')}
              className="sort-select"
            >
              <option value="newest">Newest First</option>
              <option value="price">Price: Low to High</option>
              <option value="rarity">Rarity</option>
            </select>
          </div>
        </div>

        {/* Items Grid */}
        {loading ? (
          <div className="marketplace-grid">
            <div style={{
              gridColumn: '1 / -1',
              textAlign: 'center',
              padding: '4rem 2rem',
              fontSize: '1.2rem',
              color: '#c084fc'
            }}>
              <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>⚡</div>
              Loading digital treasures...
            </div>
          </div>
        ) : error ? (
          <div className="marketplace-grid">
            <div style={{
              gridColumn: '1 / -1',
              textAlign: 'center',
              padding: '4rem 2rem',
              fontSize: '1.2rem',
              color: '#ef4444'
            }}>
              <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>❌</div>
              {error}
              <button
                onClick={fetchMarketplaceItems}
                style={{
                  display: 'block',
                  margin: '1rem auto',
                  padding: '0.75rem 1.5rem',
                  background: 'linear-gradient(45deg, #8b5cf6, #06b6d4)',
                  border: 'none',
                  borderRadius: '0.5rem',
                  color: '#fff',
                  cursor: 'pointer'
                }}
              >
                Retry
              </button>
            </div>
          </div>
        ) : marketItems.length === 0 ? (
          <div className="marketplace-grid">
            <div style={{
              gridColumn: '1 / -1',
              textAlign: 'center',
              padding: '4rem 2rem',
              fontSize: '1.2rem',
              color: '#c084fc'
            }}>
              <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>🔍</div>
              No items found in this realm...
              <p style={{ fontSize: '1rem', marginTop: '1rem', opacity: 0.7 }}>
                Try adjusting your search filters or explore different categories
              </p>
            </div>
          </div>
        ) : (
          <div className="marketplace-grid">
            {marketItems.map((item) => (
              <MarketplaceItem
                key={`${item.id}-${mountTime}`}
                item={item}
                currentUser={currentUser}
                onDelete={handleDeleteItem}
                onEdit={handleEditItem}
                deleteLoading={deleteLoading}
                onAcquire={handleItemAcquired}
              />
            ))}
          </div>
        )}   {/* Floating Action Button */}
        <button
          className="fab-button"
          onClick={() => setShowAddModal(true)}
        >
          <span className="fab-icon">+</span>
          <span className="fab-text">List Item</span>
        </button>

        {/* Add Item Modal */}
        {showAddModal && (
          <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>List New Item</h2>
                <button className="modal-close" onClick={() => setShowAddModal(false)}>×</button>
              </div>

              <form onSubmit={handleSubmitItem} className="add-item-form">
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="title">Title * (3-100 characters)</label>
                    <input
                      type="text"
                      id="title"
                      value={formData.title}
                      onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                      placeholder="Enter item title..."
                      minLength={3}
                      maxLength={100}
                      required
                    />
                    <small className="char-count">{formData.title.length}/100</small>
                  </div>

                  <div className="form-group">
                    <label htmlFor="price">Price (Credits) *</label>
                    <input
                      type="number"
                      id="price"
                      value={formData.price}
                      onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                      placeholder="0.00"
                      min="0"
                      step="0.01"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="description">Description * (10-1000 characters)</label>
                  <textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Describe your item in detail... (minimum 10 characters)"
                    rows={3}
                    minLength={10}
                    maxLength={1000}
                    required
                  />
                  <small className="char-count">{formData.description.length}/1000</small>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="category">Category *</label>
                    <select
                      id="category"
                      value={formData.category}
                      onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value as 'digital' | 'physical' | 'service' | 'rare' }))}
                      required
                    >
                      <option value="digital">Digital Assets</option>
                      <option value="physical">Physical Items</option>
                      <option value="service">Services</option>
                      <option value="rare">Rare Finds</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="rarity">Rarity</label>
                    <select
                      id="rarity"
                      value={formData.rarity}
                      onChange={(e) => setFormData(prev => ({ ...prev, rarity: e.target.value as 'common' | 'uncommon' | 'rare' | 'legendary' | 'mythic' }))}
                    >
                      <option value="common">Common</option>
                      <option value="uncommon">Uncommon</option>
                      <option value="rare">Rare</option>
                      <option value="legendary">Legendary</option>
                      <option value="mythic">Mythic</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="tags">Tags (comma separated)</label>
                  <input
                    type="text"
                    id="tags"
                    value={formData.tags}
                    onChange={(e) => setFormData(prev => ({ ...prev, tags: e.target.value }))}
                    placeholder="e.g. code, quantum, reality"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="image">Image URL</label>
                  <input
                    type="url"
                    id="image"
                    value={formData.image}
                    onChange={(e) => setFormData(prev => ({ ...prev, image: e.target.value }))}
                    placeholder="https://example.com/image.jpg"
                  />
                </div>

                {error && <div className="error-message">{error}</div>}

                <div className="form-actions">
                  <button
                    type="button"
                    className="cancel-button"
                    onClick={() => setShowAddModal(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="submit-button"
                    disabled={submitLoading}
                  >
                    {submitLoading ? 'Creating...' : 'List Item'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Edit Item Modal */}
        {showEditModal && editingItem && (
          <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Edit Item</h2>
                <button className="modal-close" onClick={() => setShowEditModal(false)}>×</button>
              </div>

              <form onSubmit={handleUpdateItem} className="add-item-form">
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="edit-title">Title * (3-100 characters)</label>
                    <input
                      type="text"
                      id="edit-title"
                      value={formData.title}
                      onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                      placeholder="Enter item title..."
                      minLength={3}
                      maxLength={100}
                      required
                    />
                    <small className="char-count">{formData.title.length}/100</small>
                  </div>

                  <div className="form-group">
                    <label htmlFor="edit-price">Price (Credits) *</label>
                    <input
                      type="number"
                      id="edit-price"
                      value={formData.price}
                      onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                      placeholder="0.00"
                      min="0"
                      step="0.01"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="edit-description">Description * (10-1000 characters)</label>
                  <textarea
                    id="edit-description"
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Describe your item in detail... (minimum 10 characters)"
                    rows={3}
                    minLength={10}
                    maxLength={1000}
                    required
                  />
                  <small className="char-count">{formData.description.length}/1000</small>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="edit-category">Category *</label>
                    <select
                      id="edit-category"
                      value={formData.category}
                      onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value as 'digital' | 'physical' | 'service' | 'rare' }))}
                      required
                    >
                      <option value="digital">Digital Assets</option>
                      <option value="physical">Physical Items</option>
                      <option value="service">Services</option>
                      <option value="rare">Rare Finds</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="edit-rarity">Rarity</label>
                    <select
                      id="edit-rarity"
                      value={formData.rarity}
                      onChange={(e) => setFormData(prev => ({ ...prev, rarity: e.target.value as 'common' | 'uncommon' | 'rare' | 'legendary' | 'mythic' }))}
                    >
                      <option value="common">Common</option>
                      <option value="uncommon">Uncommon</option>
                      <option value="rare">Rare</option>
                      <option value="legendary">Legendary</option>
                      <option value="mythic">Mythic</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="edit-tags">Tags (comma separated)</label>
                  <input
                    type="text"
                    id="edit-tags"
                    value={formData.tags}
                    onChange={(e) => setFormData(prev => ({ ...prev, tags: e.target.value }))}
                    placeholder="e.g. code, quantum, reality"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="edit-image">Image URL</label>
                  <input
                    type="url"
                    id="edit-image"
                    value={formData.image}
                    onChange={(e) => setFormData(prev => ({ ...prev, image: e.target.value }))}
                    placeholder="https://example.com/image.jpg"
                  />
                </div>

                {error && <div className="error-message">{error}</div>}

                <div className="form-actions">
                  <button
                    type="button"
                    className="cancel-button"
                    onClick={() => setShowEditModal(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="submit-button"
                    disabled={submitLoading}
                  >
                    {submitLoading ? 'Updating...' : 'Update Item'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteModal && (
          <div className="modal-overlay" onClick={() => setShowDeleteModal(false)}>
            <div className="delete-modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="delete-modal-icon">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
                  <path d="M12 8v4M12 16h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </div>
              <h3 className="delete-modal-title">⚠️ TERMINATE ARTIFACT</h3>
              <p className="delete-modal-desc">
                This action will permanently erase this digital artifact from the Nexus.
                All data will be irreversibly destroyed and cannot be recovered.
              </p>
              <div className="delete-modal-warning">
                <span className="warning-icon">⬡</span>
                <span>This operation cannot be undone</span>
              </div>
              <div className="delete-modal-actions">
                <button
                  className="delete-modal-btn cancel"
                  onClick={() => {
                    setShowDeleteModal(false);
                    setItemToDelete(null);
                  }}
                  disabled={deleteLoading !== null}
                >
                  <span>← ABORT</span>
                </button>
                <button
                  className="delete-modal-btn confirm"
                  onClick={confirmDelete}
                  disabled={deleteLoading !== null}
                >
                  <span>{deleteLoading !== null ? 'DELETING...' : '🗑️ TERMINATE'}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Cyberpunk Notification System */}
        {notification && (
          <div
            className={`cyberpunk-notification ${notification.show ? 'show' : 'hide'}`}
            style={{
              position: 'fixed',
              top: '100px',
              right: '20px',
              zIndex: 9999,
              maxWidth: '400px',
              minWidth: '300px',
              padding: '1rem 1.5rem',
              borderRadius: '0.5rem',
              border: '2px solid',
              borderColor: notification.type === 'success' ? '#00ff88' : notification.type === 'error' ? '#ff3366' : '#00ccff',
              background: notification.type === 'success'
                ? 'linear-gradient(135deg, rgba(0, 255, 136, 0.1), rgba(0, 200, 100, 0.2))'
                : notification.type === 'error'
                  ? 'linear-gradient(135deg, rgba(255, 51, 102, 0.1), rgba(200, 0, 50, 0.2))'
                  : 'linear-gradient(135deg, rgba(0, 204, 255, 0.1), rgba(0, 150, 200, 0.2))',
              backdropFilter: 'blur(15px)',
              WebkitBackdropFilter: 'blur(15px)',
              boxShadow: notification.type === 'success'
                ? '0 0 30px rgba(0, 255, 136, 0.4), inset 0 0 20px rgba(0, 255, 136, 0.1)'
                : notification.type === 'error'
                  ? '0 0 30px rgba(255, 51, 102, 0.4), inset 0 0 20px rgba(255, 51, 102, 0.1)'
                  : '0 0 30px rgba(0, 204, 255, 0.4), inset 0 0 20px rgba(0, 204, 255, 0.1)',
              color: '#fff',
              fontFamily: 'monospace',
              fontSize: '0.95rem',
              fontWeight: '600',
              letterSpacing: '0.05em',
              textShadow: '0 0 10px currentColor',
              transform: notification.show ? 'translateX(0) scale(1)' : 'translateX(100%) scale(0.8)',
              opacity: notification.show ? 1 : 0,
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              cursor: 'pointer'
            }}
            onClick={() => setNotification(prev => prev ? { ...prev, show: false } : null)}
          >
            <div style={{
              fontSize: '1.5rem',
              filter: 'drop-shadow(0 0 5px currentColor)',
              animation: notification.type === 'success' ? 'pulse 2s infinite' : 'none'
            }}>
              {notification.type === 'success' ? '⬡' : notification.type === 'error' ? '⚠' : 'ℹ'}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{
                fontSize: '0.8rem',
                opacity: 0.8,
                marginBottom: '0.2rem',
                textTransform: 'uppercase'
              }}>
                {notification.type === 'success' ? 'NEXUS SUCCESS' : notification.type === 'error' ? 'NEXUS ERROR' : 'NEXUS INFO'}
              </div>
              <div>{notification.message}</div>
            </div>
            <div style={{
              fontSize: '1.2rem',
              opacity: 0.6,
              cursor: 'pointer'
            }}>
              ×
            </div>
          </div>
        )}
      </div>
    </>
  );
}