

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function AddFunds() {
 const navigate = useNavigate();
 const [balance, setBalance] = useState(0);
 const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
 const [customAmount, setCustomAmount] = useState('');
 const [loading, setLoading] = useState(false);
 const [error, setError] = useState<string | null>(null);
 const [success, setSuccess] = useState<string | null>(null);
 const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string | null>(null);
 const [showAddPaymentMethod, setShowAddPaymentMethod] = useState(false);

 // Mock payment methods (experimental - no real payment processing)
 const [paymentMethods, setPaymentMethods] = useState([
  {
   id: 'card1',
   type: 'credit',
   last4: '4242',
   brand: 'Visa',
   expiryMonth: 12,
   expiryYear: 2027,
   isDefault: true
  },
  {
   id: 'card2',
   type: 'debit',
   last4: '8888',
   brand: 'Mastercard',
   expiryMonth: 8,
   expiryYear: 2026,
   isDefault: false
  }
 ]);

 // Predefined amount options
 const fundingOptions = [
  { amount: 25, popular: false },
  { amount: 50, popular: false },
  { amount: 100, popular: true },
  { amount: 250, popular: false },
  { amount: 500, popular: false },
  { amount: 1000, popular: false }
 ];

 // Fetch current balance
 useEffect(() => {
  const fetchBalance = async () => {
   try {
    const token = localStorage.getItem('accessToken');
    if (token) {
     const response = await axios.get('http://localhost:3001/users/profile', {
      headers: { accessToken: token }
     });
     if (response.data && !response.data.error) {
      setBalance(parseFloat(response.data.balance) || 0);
     }
    }
   } catch (error) {
    console.error('Error fetching balance:', error);
   }
  };
  fetchBalance();
 }, []);

 // Handle predefined amount selection
 const handleAmountSelect = (amount: number) => {
  setSelectedAmount(amount);
  setCustomAmount('');
  setError(null);
 };

 // Handle custom amount input
 const handleCustomAmountChange = (value: string) => {
  setCustomAmount(value);
  setSelectedAmount(null);
  setError(null);
 };

 // Handle fund addition
 const handleAddFunds = async () => {
  const amount = selectedAmount || parseFloat(customAmount);

  if (!selectedPaymentMethod) {
   setError('Please select a payment method first');
   return;
  }

  if (!amount || amount <= 0) {
   setError('Please select or enter a valid amount');
   return;
  }

  if (amount > 10000) {
   setError('Maximum funding amount is 10,000 NEX');
   return;
  }

  try {
   setLoading(true);
   setError(null);

   const token = localStorage.getItem('accessToken');
   const response = await axios.post('http://localhost:3001/users/balance/update',
    { amount: amount, operation: 'add' },
    { headers: { accessToken: token } }
   );

   if (response.data.error) {
    setError(response.data.error);
   } else {
    setBalance(response.data.newBalance || (balance + amount));
    setSuccess(`Successfully added ${amount.toFixed(2)} NEX to your account!`);
    setSelectedAmount(null);
    setCustomAmount('');

    // Clear success message after 3 seconds
    setTimeout(() => setSuccess(null), 3000);
   }
  } catch {
   setError('Failed to add funds. Please try again.');
  } finally {
   setLoading(false);
  }
 };

 return (
  <div style={{
   minHeight: '100vh',
   background: 'linear-gradient(135deg, #1a0033 0%, #330066 50%, #1a0033 100%)',
   position: 'relative',
   overflow: 'hidden'
  }}>
   {/* Cyberpunk Background Effects */}
   <div style={{
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundImage: `
     radial-gradient(circle at 25% 25%, rgba(138, 43, 226, 0.1) 0%, transparent 50%),
     radial-gradient(circle at 75% 75%, rgba(0, 255, 255, 0.1) 0%, transparent 50%),
     linear-gradient(45deg, transparent 49%, rgba(0, 255, 255, 0.03) 50%, transparent 51%)
    `,
    backgroundSize: '100% 100%, 100% 100%, 20px 20px'
   }} />

   {/* Header */}
   <div style={{
    position: 'relative',
    zIndex: 10,
    padding: '2rem',
    textAlign: 'center'
   }}>
    <button
     onClick={() => navigate('/marketplace')}
     style={{
      position: 'absolute',
      top: '2rem',
      left: '2rem',
      background: 'rgba(138, 43, 226, 0.2)',
      border: '2px solid #00ffff',
      borderRadius: '0.5rem',
      color: '#00ffff',
      padding: '0.75rem 1.5rem',
      fontSize: '1rem',
      fontWeight: 600,
      cursor: 'pointer',
      backdropFilter: 'blur(10px)',
      transition: 'all 0.3s ease',
      fontFamily: 'monospace'
     }}
     onMouseEnter={(e) => {
      e.currentTarget.style.background = 'rgba(138, 43, 226, 0.4)';
      e.currentTarget.style.boxShadow = '0 0 20px rgba(0, 255, 255, 0.5)';
     }}
     onMouseLeave={(e) => {
      e.currentTarget.style.background = 'rgba(138, 43, 226, 0.2)';
      e.currentTarget.style.boxShadow = 'none';
     }}
    >
     ← BACK TO NEXUS
    </button>

    <h1 style={{
     fontSize: '3rem',
     fontWeight: 800,
     color: '#00ffff',
     textShadow: '0 0 20px #00ffff, 0 0 40px #00ffff',
     marginBottom: '0.5rem',
     fontFamily: 'monospace',
     letterSpacing: '0.2em'
    }}>
     ADD FUNDS
    </h1>

    <p style={{
     fontSize: '1.2rem',
     color: '#c084fc',
     textShadow: '0 0 10px #c084fc',
     marginBottom: '2rem',
     fontFamily: 'monospace'
    }}>
     POWER UP YOUR NEXUS WALLET
    </p>

    {/* Current Balance Display */}
    <div style={{
     display: 'inline-block',
     background: 'linear-gradient(135deg, rgba(138, 43, 226, 0.3), rgba(75, 0, 130, 0.3))',
     border: '2px solid #ff00ff',
     borderRadius: '1rem',
     padding: '1rem 2rem',
     marginBottom: '3rem',
     backdropFilter: 'blur(15px)'
    }}>
     <div style={{
      fontSize: '1rem',
      color: '#ff00ff',
      marginBottom: '0.5rem',
      fontFamily: 'monospace',
      textTransform: 'uppercase',
      letterSpacing: '0.1em'
     }}>
      CURRENT BALANCE
     </div>
     <div style={{
      fontSize: '2.5rem',
      fontWeight: 800,
      color: '#00ffff',
      textShadow: '0 0 15px #00ffff',
      fontFamily: 'monospace'
     }}>
      {balance.toFixed(2)} NEX
     </div>
    </div>
   </div>

   {/* Main Content */}
   <div style={{
    position: 'relative',
    zIndex: 10,
    maxWidth: '800px',
    margin: '0 auto',
    padding: '0 2rem'
   }}>
    {/* Payment Method Selection */}
    <div style={{
     background: 'rgba(0, 0, 0, 0.3)',
     border: '2px solid rgba(255, 0, 255, 0.3)',
     borderRadius: '1rem',
     padding: '2rem',
     backdropFilter: 'blur(20px)',
     marginBottom: '2rem'
    }}>
     <h2 style={{
      fontSize: '1.5rem',
      color: '#ff00ff',
      textAlign: 'center',
      marginBottom: '2rem',
      fontFamily: 'monospace',
      letterSpacing: '0.1em',
      textTransform: 'uppercase'
     }}>
      SELECT PAYMENT METHOD
     </h2>

     <div style={{
      display: 'grid',
      gap: '1rem',
      marginBottom: '1.5rem'
     }}>
      {paymentMethods.map((method) => (
       <button
        key={method.id}
        onClick={() => setSelectedPaymentMethod(method.id)}
        style={{
         background: selectedPaymentMethod === method.id
          ? 'linear-gradient(135deg, rgba(255, 0, 255, 0.2), rgba(138, 43, 226, 0.2))'
          : 'rgba(0, 0, 0, 0.3)',
         border: selectedPaymentMethod === method.id
          ? '2px solid #ff00ff'
          : '2px solid rgba(255, 255, 255, 0.2)',
         borderRadius: '0.75rem',
         padding: '1.5rem',
         color: '#ffffff',
         cursor: 'pointer',
         transition: 'all 0.3s ease',
         fontFamily: 'monospace',
         backdropFilter: 'blur(10px)',
         display: 'flex',
         alignItems: 'center',
         justifyContent: 'space-between'
        }}
        onMouseEnter={(e) => {
         if (selectedPaymentMethod !== method.id) {
          e.currentTarget.style.border = '2px solid rgba(255, 0, 255, 0.5)';
          e.currentTarget.style.background = 'rgba(255, 0, 255, 0.1)';
         }
        }}
        onMouseLeave={(e) => {
         if (selectedPaymentMethod !== method.id) {
          e.currentTarget.style.border = '2px solid rgba(255, 255, 255, 0.2)';
          e.currentTarget.style.background = 'rgba(0, 0, 0, 0.3)';
         }
        }}
       >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
         <div style={{
          width: '3rem',
          height: '2rem',
          background: method.brand === 'Visa'
           ? 'linear-gradient(135deg, #1a1f71, #0f4c75)'
           : 'linear-gradient(135deg, #eb001b, #ff5f00)',
          borderRadius: '0.25rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#ffffff',
          fontSize: '0.7rem',
          fontWeight: 'bold'
         }}>
          {method.brand}
         </div>
         <div style={{ textAlign: 'left' }}>
          <div style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '0.25rem' }}>
           {method.brand} •••• {method.last4}
          </div>
          <div style={{ fontSize: '0.9rem', opacity: 0.8 }}>
           {method.type.toUpperCase()} • Expires {method.expiryMonth.toString().padStart(2, '0')}/{method.expiryYear}
          </div>
         </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
         {method.isDefault && (
          <span style={{
           background: '#00ffff',
           color: '#000',
           padding: '0.25rem 0.5rem',
           borderRadius: '0.25rem',
           fontSize: '0.7rem',
           fontWeight: 'bold'
          }}>
           DEFAULT
          </span>
         )}
         <div style={{
          width: '1.5rem',
          height: '1.5rem',
          border: selectedPaymentMethod === method.id ? '2px solid #ff00ff' : '2px solid rgba(255, 255, 255, 0.3)',
          borderRadius: '50%',
          background: selectedPaymentMethod === method.id ? '#ff00ff' : 'transparent',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
         }}>
          {selectedPaymentMethod === method.id && (
           <div style={{
            width: '0.5rem',
            height: '0.5rem',
            background: '#000',
            borderRadius: '50%'
           }} />
          )}
         </div>
        </div>
       </button>
      ))}
     </div>

     {/* Add New Payment Method Button */}
     <button
      onClick={() => setShowAddPaymentMethod(true)}
      style={{
       width: '100%',
       background: 'rgba(0, 255, 255, 0.1)',
       border: '2px dashed rgba(0, 255, 255, 0.5)',
       borderRadius: '0.75rem',
       padding: '1.5rem',
       color: '#00ffff',
       fontSize: '1.1rem',
       fontWeight: 600,
       cursor: 'pointer',
       transition: 'all 0.3s ease',
       fontFamily: 'monospace',
       textTransform: 'uppercase',
       letterSpacing: '0.05em'
      }}
      onMouseEnter={(e) => {
       e.currentTarget.style.background = 'rgba(0, 255, 255, 0.2)';
       e.currentTarget.style.border = '2px dashed #00ffff';
      }}
      onMouseLeave={(e) => {
       e.currentTarget.style.background = 'rgba(0, 255, 255, 0.1)';
       e.currentTarget.style.border = '2px dashed rgba(0, 255, 255, 0.5)';
      }}
     >
      + ADD NEW PAYMENT METHOD
     </button>
    </div>
    {/* Funding Options */}
    <div style={{
     background: 'rgba(0, 0, 0, 0.3)',
     border: '2px solid rgba(0, 255, 255, 0.3)',
     borderRadius: '1rem',
     padding: '2rem',
     backdropFilter: 'blur(20px)',
     marginBottom: '2rem'
    }}>
     <h2 style={{
      fontSize: '1.5rem',
      color: '#00ffff',
      textAlign: 'center',
      marginBottom: '2rem',
      fontFamily: 'monospace',
      letterSpacing: '0.1em',
      textTransform: 'uppercase'
     }}>
      SELECT FUNDING AMOUNT
     </h2>

     <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '1rem',
      marginBottom: '2rem'
     }}>
      {fundingOptions.map((option) => (
       <button
        key={option.amount}
        onClick={() => handleAmountSelect(option.amount)}
        style={{
         position: 'relative',
         background: selectedAmount === option.amount
          ? 'linear-gradient(135deg, rgba(0, 255, 255, 0.2), rgba(138, 43, 226, 0.2))'
          : 'rgba(0, 0, 0, 0.3)',
         border: selectedAmount === option.amount
          ? '2px solid #00ffff'
          : '2px solid rgba(255, 255, 255, 0.2)',
         borderRadius: '0.75rem',
         padding: '1.5rem',
         color: selectedAmount === option.amount ? '#00ffff' : '#ffffff',
         fontSize: '1.2rem',
         fontWeight: 600,
         cursor: 'pointer',
         transition: 'all 0.3s ease',
         fontFamily: 'monospace',
         backdropFilter: 'blur(10px)'
        }}
        onMouseEnter={(e) => {
         if (selectedAmount !== option.amount) {
          e.currentTarget.style.border = '2px solid rgba(0, 255, 255, 0.5)';
          e.currentTarget.style.background = 'rgba(0, 255, 255, 0.1)';
         }
        }}
        onMouseLeave={(e) => {
         if (selectedAmount !== option.amount) {
          e.currentTarget.style.border = '2px solid rgba(255, 255, 255, 0.2)';
          e.currentTarget.style.background = 'rgba(0, 0, 0, 0.3)';
         }
        }}
       >
        {option.popular && (
         <div style={{
          position: 'absolute',
          top: '-10px',
          right: '10px',
          background: '#ff00ff',
          color: '#000',
          padding: '0.25rem 0.75rem',
          borderRadius: '1rem',
          fontSize: '0.75rem',
          fontWeight: 800
         }}>
          POPULAR
         </div>
        )}
        <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
         {option.amount} NEX
        </div>
        <div style={{ fontSize: '0.9rem', opacity: 0.8 }}>
         ${(option.amount * 0.01).toFixed(2)} USD
        </div>
       </button>
      ))}
     </div>

     {/* Custom Amount Input */}
     <div style={{ marginBottom: '2rem' }}>
      <label style={{
       display: 'block',
       color: '#c084fc',
       fontSize: '1.1rem',
       marginBottom: '0.75rem',
       fontFamily: 'monospace',
       textTransform: 'uppercase',
       letterSpacing: '0.05em'
      }}>
       OR ENTER CUSTOM AMOUNT
      </label>
      <input
       type="number"
       value={customAmount}
       onChange={(e) => handleCustomAmountChange(e.target.value)}
       placeholder="Enter amount in NEX..."
       min="1"
       max="10000"
       style={{
        width: '100%',
        background: 'rgba(0, 0, 0, 0.5)',
        border: '2px solid rgba(0, 255, 255, 0.3)',
        borderRadius: '0.5rem',
        padding: '1rem',
        color: '#00ffff',
        fontSize: '1.2rem',
        fontFamily: 'monospace',
        backdropFilter: 'blur(10px)',
        outline: 'none'
       }}
       onFocus={(e) => {
        e.currentTarget.style.border = '2px solid #00ffff';
        e.currentTarget.style.boxShadow = '0 0 20px rgba(0, 255, 255, 0.3)';
       }}
       onBlur={(e) => {
        e.currentTarget.style.border = '2px solid rgba(0, 255, 255, 0.3)';
        e.currentTarget.style.boxShadow = 'none';
       }}
      />
     </div>

     {/* Error Message */}
     {error && (
      <div style={{
       background: 'rgba(239, 68, 68, 0.2)',
       border: '2px solid #ef4444',
       borderRadius: '0.5rem',
       padding: '1rem',
       color: '#ef4444',
       textAlign: 'center',
       marginBottom: '1rem',
       fontFamily: 'monospace'
      }}>
       {error}
      </div>
     )}

     {/* Success Message */}
     {success && (
      <div style={{
       background: 'rgba(34, 197, 94, 0.2)',
       border: '2px solid #22c55e',
       borderRadius: '0.5rem',
       padding: '1rem',
       color: '#22c55e',
       textAlign: 'center',
       marginBottom: '1rem',
       fontFamily: 'monospace'
      }}>
       {success}
      </div>
     )}

     {/* Add Funds Button */}
     <button
      onClick={handleAddFunds}
      disabled={loading || (!selectedAmount && !customAmount) || !selectedPaymentMethod}
      style={{
       width: '100%',
       background: loading || (!selectedAmount && !customAmount) || !selectedPaymentMethod
        ? 'rgba(100, 100, 100, 0.3)'
        : 'linear-gradient(135deg, #8b5cf6, #06b6d4)',
       border: '2px solid #00ffff',
       borderRadius: '0.75rem',
       padding: '1.5rem',
       color: '#ffffff',
       fontSize: '1.4rem',
       fontWeight: 800,
       cursor: loading || (!selectedAmount && !customAmount) || !selectedPaymentMethod ? 'not-allowed' : 'pointer',
       transition: 'all 0.3s ease',
       fontFamily: 'monospace',
       letterSpacing: '0.1em',
       textTransform: 'uppercase',
       boxShadow: loading || (!selectedAmount && !customAmount) || !selectedPaymentMethod
        ? 'none'
        : '0 0 30px rgba(0, 255, 255, 0.3)'
      }}
      onMouseEnter={(e) => {
       if (!loading && (selectedAmount || customAmount) && selectedPaymentMethod) {
        e.currentTarget.style.boxShadow = '0 0 40px rgba(0, 255, 255, 0.6)';
        e.currentTarget.style.transform = 'translateY(-2px)';
       }
      }}
      onMouseLeave={(e) => {
       if (!loading && (selectedAmount || customAmount) && selectedPaymentMethod) {
        e.currentTarget.style.boxShadow = '0 0 30px rgba(0, 255, 255, 0.3)';
        e.currentTarget.style.transform = 'translateY(0)';
       }
      }}
     >
      {loading ? 'PROCESSING...' : `ADD ${(selectedAmount || parseFloat(customAmount) || 0).toFixed(2)} NEX`}
     </button>
    </div>

    {/* Security Notice */}
    <div style={{
     background: 'rgba(0, 0, 0, 0.2)',
     border: '1px solid rgba(255, 255, 255, 0.2)',
     borderRadius: '0.5rem',
     padding: '1.5rem',
     textAlign: 'center',
     color: '#c084fc',
     fontSize: '0.9rem',
     fontFamily: 'monospace',
     marginBottom: '2rem'
    }}>
     🔒 SECURE NEXUS TRANSACTION • ALL FUNDS ARE INSTANTLY CREDITED • NO REAL MONEY INVOLVED
    </div>

    {/* Add Payment Method Modal */}
    {showAddPaymentMethod && (
     <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.8)',
      zIndex: 2000,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backdropFilter: 'blur(10px)'
     }} onClick={() => setShowAddPaymentMethod(false)}>
      <div style={{
       background: 'linear-gradient(135deg, rgba(138, 43, 226, 0.9), rgba(75, 0, 130, 0.9))',
       border: '2px solid #00ffff',
       borderRadius: '1rem',
       padding: '2.5rem',
       maxWidth: '500px',
       width: '90%',
       backdropFilter: 'blur(20px)',
       fontFamily: 'monospace'
      }} onClick={(e) => e.stopPropagation()}>
       <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '2rem'
       }}>
        <h2 style={{
         fontSize: '1.5rem',
         color: '#00ffff',
         textShadow: '0 0 10px #00ffff',
         margin: 0,
         letterSpacing: '0.1em',
         textTransform: 'uppercase'
        }}>
         ADD PAYMENT METHOD
        </h2>
        <button
         onClick={() => setShowAddPaymentMethod(false)}
         style={{
          background: 'transparent',
          border: 'none',
          color: '#ff00ff',
          fontSize: '2rem',
          cursor: 'pointer',
          padding: 0,
          lineHeight: 1
         }}
        >
         ×
        </button>
       </div>

       <div style={{
        background: 'rgba(0, 0, 0, 0.3)',
        border: '1px solid rgba(0, 255, 255, 0.3)',
        borderRadius: '0.5rem',
        padding: '2rem',
        marginBottom: '2rem'
       }}>
        <div style={{
         textAlign: 'center',
         color: '#c084fc',
         fontSize: '1.1rem',
         marginBottom: '1.5rem'
        }}>
         🎮 EXPERIMENTAL MODE
        </div>
        <div style={{
         color: '#ffffff',
         fontSize: '1rem',
         lineHeight: 1.6,
         textAlign: 'center'
        }}>
         This is a demonstration interface.<br />
         No real payment methods will be processed.<br />
         Click below to add a mock payment method.
        </div>
       </div>

       <button
        onClick={() => {
         const newMethod = {
          id: `card${Date.now()}`,
          type: Math.random() > 0.5 ? 'credit' : 'debit',
          last4: Math.floor(1000 + Math.random() * 9000).toString(),
          brand: Math.random() > 0.5 ? 'Visa' : 'Mastercard',
          expiryMonth: Math.floor(1 + Math.random() * 12),
          expiryYear: 2025 + Math.floor(Math.random() * 5),
          isDefault: false
         };
         setPaymentMethods(prev => [...prev, newMethod]);
         setSelectedPaymentMethod(newMethod.id);
         setShowAddPaymentMethod(false);
        }}
        style={{
         width: '100%',
         background: 'linear-gradient(135deg, #8b5cf6, #06b6d4)',
         border: '2px solid #00ffff',
         borderRadius: '0.75rem',
         padding: '1.5rem',
         color: '#ffffff',
         fontSize: '1.2rem',
         fontWeight: 700,
         cursor: 'pointer',
         transition: 'all 0.3s ease',
         fontFamily: 'monospace',
         letterSpacing: '0.1em',
         textTransform: 'uppercase',
         marginBottom: '1rem'
        }}
        onMouseEnter={(e) => {
         e.currentTarget.style.boxShadow = '0 0 30px rgba(0, 255, 255, 0.5)';
         e.currentTarget.style.transform = 'translateY(-2px)';
        }}
        onMouseLeave={(e) => {
         e.currentTarget.style.boxShadow = 'none';
         e.currentTarget.style.transform = 'translateY(0)';
        }}
       >
        ADD MOCK PAYMENT METHOD
       </button>

       <button
        onClick={() => setShowAddPaymentMethod(false)}
        style={{
         width: '100%',
         background: 'transparent',
         border: '2px solid rgba(255, 255, 255, 0.3)',
         borderRadius: '0.75rem',
         padding: '1rem',
         color: '#ffffff',
         fontSize: '1rem',
         cursor: 'pointer',
         transition: 'all 0.3s ease',
         fontFamily: 'monospace'
        }}
       >
        CANCEL
       </button>
      </div>
     </div>
    )}
   </div>
  </div>
 );
}