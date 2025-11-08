import axios from "axios";
import { useState, useEffect } from "react";
import '../Styles/MPCollection.css';

type MPItem = {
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

type OwnedItem = {
 ownershipId: number;
 purchasePrice: number;
 purchaseDate: string;
 item: MPItem;
};

export default function MPCollection() {
 const [collection, setCollection] = useState<OwnedItem[]>([]);
 const [loading, setLoading] = useState(true);
 const [error, setError] = useState<string | null>(null);

 useEffect(() => {
  const fetchOwnedItems = async () => {
   try {
    setLoading(true);
    setError(null);

    const response = await axios.get('http://localhost:3001/marketplace/owned', {
     headers: {
      accessToken: localStorage.getItem('accessToken') || ''
     }
    });

    setCollection(response.data.ownedItems || []);
   } catch (error) {
    console.error('Error fetching owned items:', error);
    setError('Failed to load your collection');
   } finally {
    setLoading(false);
   }
  };

  fetchOwnedItems();
 }, []);

 if (loading) {
  return (
   <div className="loading-container">
    <p className="loading-text">SCANNING NEXUS ARCHIVES...</p>
   </div>
  );
 }

 if (error) {
  return (
   <div className="error-container">
    <p className="error-text">⚠ CONNECTION ERROR</p>
    <p className="error-text">{error}</p>
   </div>
  );
 }

 return (
  <div className="collection-container">
   {collection.length === 0 ? (
    <div className="empty-container">
     <p className="empty-text">YOUR NEXUS IS EMPTY</p>
     <p className="empty-subtitle">Acquire digital assets from the marketplace to build your collection</p>
    </div>
   ) : (
    <div className="collection-grid">
     {collection.map(ownedItem => (
      <div key={ownedItem.ownershipId} className="collection-item">
       <div className="collection-item-header">
        <h2 className="collection-item-title">{ownedItem.item.title}</h2>
        <span className={`collection-rarity rarity-${ownedItem.item.rarity || 'common'}`}>
         {ownedItem.item.rarity || 'common'}
        </span>
       </div>

       {ownedItem.item.image && (
        <img
         src={ownedItem.item.image}
         alt={ownedItem.item.title}
         className="collection-image"
        />
       )}

       <p className="collection-description">{ownedItem.item.description}</p>

       <div className="collection-meta">
        <div className="meta-item">
         <span className="meta-label">Purchase Price</span>
         <span className="meta-value meta-price">{ownedItem.purchasePrice} NEX</span>
        </div>
        <div className="meta-item">
         <span className="meta-label">Acquired</span>
         <span className="meta-value">{new Date(ownedItem.purchaseDate).toLocaleDateString()}</span>
        </div>
        <div className="meta-item">
         <span className="meta-label">Category</span>
         <span className="meta-value">{ownedItem.item.category}</span>
        </div>
        <div className="meta-item">
         <span className="meta-label">Owner ID</span>
         <span className="meta-value">#{ownedItem.ownershipId}</span>
        </div>
       </div>

       {ownedItem.item.tags && ownedItem.item.tags.length > 0 && (
        <div className="collection-tags">
         {ownedItem.item.tags.map((tag, index) => (
          <span key={index} className="collection-tag">{tag}</span>
         ))}
        </div>
       )}
      </div>
     ))}
    </div>
   )}
  </div>
 );
}

