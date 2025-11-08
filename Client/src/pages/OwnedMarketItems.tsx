import { useNavigate } from 'react-router-dom';
import MPCollection from "../Components/MPCollection";
import '../Styles/MarketPlace.css';
import '../Styles/OwnedMarketItems.css';

export default function OwnedMarketItems() {
 const navigate = useNavigate();

 return (
  <div className="marketplace-container">
   {/* Animated Background */}
   <div className="marketplace-bg">
    <div className="grid-overlay"></div>
    <div className="floating-particles"></div>
   </div>


   <button
    className="exit-button"
    onClick={() => navigate('/marketplace')}
   >
    <span className="exit-icon">←</span>
    <span className="exit-text">Back to Market</span>
   </button>


   <div className="inventory-content">
    <div className="inventory-header">
     <h1 className="inventory-title">
      <span className="title-glow">MY NEXUS</span>
      <span className="title-subtitle">Digital Collection Archive</span>
     </h1>
     <div className="inventory-stats">
      <div className="stat-badge">
       <span className="stat-label">Status:</span>
       <span className="stat-value">CONNECTED</span>
      </div>
     </div>
    </div>


    <div className="collection-wrapper">
     <MPCollection />
    </div>
   </div>
  </div>
 );
}