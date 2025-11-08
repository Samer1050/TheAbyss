import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../Context/AuthContextValue';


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

type MarketplaceItemProps = {
 item: MarketItem;
 currentUser: { id: number; username: string } | null;
 onDelete: (itemId: number) => void;
 onEdit: (item: MarketItem) => void;
 deleteLoading: number | null;
 onAcquire?: (success: boolean, message: string) => void; // Add callback for notifications
};

export default function MarketplaceItem({
 item,
 currentUser,
 onDelete,
 onEdit,
 deleteLoading,
 onAcquire
}: MarketplaceItemProps) {
 const [imageError, setImageError] = useState(false);
 const [imageLoading, setImageLoading] = useState(!!item.image); // Initialize based on item.image
 const [acquiring, setAcquiring] = useState(false);
 const [forceRefresh] = useState(Date.now()); // Force image refresh on component mount

 const authContext = useContext(AuthContext);
 if (!authContext) {
  throw new Error('MarketplaceItem must be used within an AuthProvider');
 }
 const { currentUser: authCurrentUser } = authContext;

 const getCurrentUserToken = () => {
  if (!authCurrentUser) return null;

  const sessionsData = localStorage.getItem('userSessions');
  if (!sessionsData) return null;

  const sessions = JSON.parse(sessionsData);
  const userSession = sessions[authCurrentUser.id.toString()];
  return userSession?.accessToken || null;
 };

 // Reset image states when item changes
 useEffect(() => {
  setImageError(false);
  setImageLoading(!!item.image);
 }, [item.image, item.id]); // Added item.id to ensure reset when item changes

 const getRarityColor = (rarity?: string) => {
  switch (rarity) {
   case 'common': return '#9CA3AF';
   case 'uncommon': return '#10B981';
   case 'rare': return '#3B82F6';
   case 'legendary': return '#F59E0B';
   case 'mythic': return '#EF4444';
   default: return '#6B7280';
  }
 };

 const getRarityGlow = (rarity?: string) => {
  switch (rarity) {
   case 'legendary': return '0 0 20px rgba(245, 158, 11, 0.5)';
   case 'mythic': return '0 0 25px rgba(239, 68, 68, 0.6)';
   case 'rare': return '0 0 15px rgba(59, 130, 246, 0.4)';
   default: return 'none';
  }
 };


 async function handleAquire() {
  if (!currentUser) {
   if (onAcquire) {
    onAcquire(false, '🔒 Access Denied: Neural Link Required');
   }
   return;
  }

  if (currentUser.id === item.sellerId) {
   if (onAcquire) {
    onAcquire(false, '⚠️ Quantum Paradox: Cannot acquire your own digital essence');
   }
   return;
  }

  try {
   setAcquiring(true);

   const token = getCurrentUserToken();
   if (!token) {
    if (onAcquire) {
     onAcquire(false, '🔒 Authentication Error: Please login to acquire items');
    }
    return;
   }

   const response = await axios.post(
    `http://localhost:3001/marketplace/acquire`,
    { itemId: item.id },
    {
     headers: {
      accessToken: token
     }
    }
   );

   if (response.data.message) {
    if (onAcquire) {
     onAcquire(true, `✨ Acquisition Complete: ${item.title} has been integrated into your digital collection!`);
    }
   }
  } catch (error: unknown) {
   console.error('Error acquiring item:', error);
   let errorMessage = '💥 System Malfunction: Acquisition protocol failed';

   if (axios.isAxiosError(error) && error.response?.data?.error) {
    const serverError = error.response.data.error;
    if (serverError.includes('balance') || serverError.includes('funds')) {
     errorMessage = '💳 Insufficient NEX Credits: Please recharge your digital wallet';
    } else if (serverError.includes('not found')) {
     errorMessage = '👻 Item Vanished: This digital artifact has been consumed by the void';
    } else {
     errorMessage = `⚡ Nexus Error: ${serverError}`;
    }
   }

   if (onAcquire) {
    onAcquire(false, errorMessage);
   }
  } finally {
   setAcquiring(false);
  }
 }

 return (
  <div
   className="market-item"
   style={{
    borderColor: getRarityColor(item.rarity),
    boxShadow: getRarityGlow(item.rarity)
   }}
  >
   <div className="item-header">
    <div className="item-rarity" style={{ color: getRarityColor(item.rarity) }}>
     {item.rarity?.toUpperCase()}
    </div>
    <div className="item-category" style={{ marginRight: '8px' }}>{item.category}</div>
   </div>

   <div className="item-image">
    {item.image && !imageError ? (
     <>
      {imageLoading && (
       <div className="placeholder-image">
        <div className="hologram-effect"></div>
        <span className="placeholder-text">Loading...</span>
       </div>
      )}
      <img
       src={`${item.image}?t=${forceRefresh}`}
       alt={item.title}
       onError={() => {
        setImageError(true);
        setImageLoading(false);
       }}
       onLoad={() => {
        setImageError(false);
        setImageLoading(false);
       }}
       style={{ display: imageLoading ? 'none' : 'block' }}
      />
     </>
    ) : (
     <div className="placeholder-image">
      <div className="hologram-effect"></div>
      <span className="placeholder-text">Digital Asset</span>
     </div>
    )}
   </div>

   <div className="item-content">
    <h3 className="item-title">{item.title}</h3>
    <p className="item-description">{item.description}</p>

    <div className="item-tags">
     {item.tags.map((tag, index) => (
      <span key={index} className="item-tag">#{tag}</span>
     ))}
    </div>

    <div className="item-footer">
     <div className="item-seller">by {item.seller}</div>
     <div className="item-price">
      <span className="price-amount">{item.price}</span>
      <span className="price-currency">NEX</span>
     </div>
    </div>

    {currentUser && currentUser.id === item.sellerId ? (
     <div className="item-actions">
      <button
       className="edit-button"
       onClick={() => onEdit(item)}
      >
       <span className="button-text">EDIT</span>
      </button>
      <button
       className="delete-button"
       onClick={() => onDelete(item.id)}
       disabled={deleteLoading === item.id}
      >
       <span className="button-text">
        {deleteLoading === item.id ? 'DELETING...' : 'DELETE'}
       </span>
      </button>
     </div>
    ) : (
     <button
      className="purchase-button"
      onClick={handleAquire}
      disabled={acquiring}
     >
      <span className="button-text">
       {acquiring ? 'ACQUIRING...' : 'ACQUIRE'}
      </span>
      <div className="button-glow"></div>
     </button>
    )}
   </div>
  </div>
 );
}