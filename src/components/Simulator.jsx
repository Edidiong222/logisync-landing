import React, { useState, useEffect, useRef } from 'react';
import { 
  Truck, ShieldCheck, DollarSign, MapPin, 
  MessageSquare, Timer, Check, RotateCcw, 
  Upload, FileText, AlertTriangle 
} from 'lucide-react';
import InteractiveMap from './InteractiveMap';

export default function Simulator({ currentUser, mockUsers = [], onUpdateUserStatus, activeDelivery, setActiveDelivery }) {
  // Simulator state: 'idle' | 'searching' | 'negotiating' | 'accepted' | 'in_transit' | 'completed'
  const [simState, setSimState] = useState('idle');
  const [activeStep, setActiveStep] = useState(1);
  const [cascadeTimeLeft, setCascadeTimeLeft] = useState(240); // 4 minutes in seconds
  
  // Wallets
  const [customerWallet, setCustomerWallet] = useState(500.00);
  const [driverWallet, setDriverWallet] = useState(120.00);
  const [platformWallet, setPlatformWallet] = useState(45.50);
  const [escrowVault, setEscrowVault] = useState(0.00);

  // Sync state helpers
  const customerUser = mockUsers.find(u => u.role === 'customer') || { id: 'usr_001', profile: { wallet_balance: 500.00 } };
  const driverUser = mockUsers.find(u => u.role === 'driver') || { id: 'usr_002', profile: { wallet_balance: 120.00 } };
  const adminUser = mockUsers.find(u => u.role === 'admin') || { id: 'usr_005', profile: { wallet_balance: 245.90 } };

  // Sync wallet balances reactively with the global mock database
  useEffect(() => {
    if (customerUser) setCustomerWallet(customerUser.profile?.wallet_balance ?? 500.00);
    if (driverUser) setDriverWallet(driverUser.profile?.wallet_balance ?? 120.00);
    if (adminUser) setPlatformWallet(adminUser.profile?.wallet_balance ?? 245.90);
  }, [mockUsers]);

  // Form Inputs
  const [pickup, setPickup] = useState('Central District Hub');
  const [dropoff, setDropoff] = useState('North Industrial Park');
  const [packageType, setPackageType] = useState('Standard');
  const [isFragile, setIsFragile] = useState(false);
  const [isPerishable, setIsPerishable] = useState(false);
  const [isHighValue, setIsHighValue] = useState(false);
  const [price, setPrice] = useState(40);
  const [negotiatedPrice, setNegotiatedPrice] = useState(40);

  // Transit Animation Progress
  const [transitProgress, setTransitProgress] = useState(0);

  // OTP inputs
  const [pickupOTP, setPickupOTP] = useState('');
  const [dropoffOTP, setDropoffOTP] = useState('');
  const [otpError, setOtpError] = useState('');

  // Proof of Delivery
  const [podUploaded, setPodUploaded] = useState(false);

  // Chat message simulation
  const [chatMessages, setChatMessages] = useState([]);
  const [hasCounterOffer, setHasCounterOffer] = useState(false);
  const chatEndRef = useRef(null);

  // Target values for OTP validation
  const targetPickupOTP = '4912';
  const targetDropoffOTP = '7832';

  // Scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  // Cascade Timer countdown
  useEffect(() => {
    let timer;
    if (simState === 'negotiating' && cascadeTimeLeft > 0) {
      timer = setInterval(() => {
        setCascadeTimeLeft(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [simState, cascadeTimeLeft]);

  // Format countdown time
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // Automated search process
  const triggerSearch = () => {
    // Validate driver status if current user is driver
    if (currentUser && currentUser.role === 'driver') {
      if (currentUser.profile?.kyc_status !== 'Approved') {
        alert("Your Driver KYC status is PENDING. You cannot accept delivery jobs until verified by a Platform Admin.");
        return;
      }
      if (currentUser.profile?.current_status !== 'online') {
        alert("You are OFFLINE. Toggle your duty status to ONLINE to accept incoming cascade offers.");
        return;
      }
    }

    const customerBalance = customerUser.profile?.wallet_balance ?? 500.00;
    if (customerBalance < price) {
      alert("Insufficient customer wallet balance to authorize escrow hold!");
      return;
    }
    
    // Hold customer funds in parent state
    onUpdateUserStatus(customerUser.id, 'wallet_balance', customerBalance - price);
    setEscrowVault(price);
    setSimState('searching');
    setActiveStep(2);

    const deliveryId = 'del_' + Math.floor(Math.random() * 9000 + 1000);
    const initialDel = {
      id: deliveryId,
      status: 'searching',
      pickup,
      dropoff,
      packageType,
      isFragile,
      isPerishable,
      isHighValue,
      initialPrice: price,
      finalPrice: price,
      escrowAmount: price,
      pickupOTP: targetPickupOTP,
      dropoffOTP: targetDropoffOTP,
      progress: 0,
      chatMessages: [{ sender: 'system', text: 'Geospatial proximity query matching closest driver...' }]
    };
    setActiveDelivery(initialDel);

    // After 2.5 seconds, find a driver and start negotiations
    setTimeout(() => {
      setSimState('negotiating');
      const firstChat = [
        { sender: 'system', text: `Geospatial proximity query successful. Driver ID ${driverUser.profile?.name || 'drv_901a'} selected within 3.4km radius.` },
        { sender: 'driver', text: 'Hello! I noticed you flagged special package conditions. Because of the route traffic and fragile nature, I would like to propose a final rate of $55 instead of your $40 baseline offer.' }
      ];
      setChatMessages(firstChat);
      setHasCounterOffer(true);
      setActiveDelivery(prev => ({
        ...prev,
        status: 'negotiating',
        chatMessages: firstChat
      }));
    }, 2500);
  };

  // Driver counter offer interactions
  const handleAcceptCounter = () => {
    const diff = 55 - price;
    const customerBalance = customerUser.profile?.wallet_balance ?? 500.00;
    if (customerBalance < diff) {
      alert("Insufficient customer wallet balance for the additional fare difference!");
      return;
    }
    
    onUpdateUserStatus(customerUser.id, 'wallet_balance', customerBalance - diff);
    setEscrowVault(55);
    setNegotiatedPrice(55);
    setHasCounterOffer(false);
    
    const chats = [
      ...chatMessages,
      { sender: 'customer', text: 'That sounds fair given the route difficulty. I accept the $55 rate.' },
      { sender: 'driver', text: 'Great! I am locked in. Traveling to pickup point. Please provide the 4-digit pickup OTP when I arrive.' }
    ];
    setChatMessages(chats);
    setActiveDelivery(prev => ({
      ...prev,
      status: 'negotiating',
      finalPrice: 55,
      escrowAmount: 55,
      chatMessages: chats
    }));

    setTimeout(() => {
      setSimState('accepted');
      setActiveStep(3);
      setActiveDelivery(prev => ({ ...prev, status: 'accepted' }));
      // Mark driver status as engaged in DB
      onUpdateUserStatus(driverUser.id, 'current_status', 'engaged');
    }, 1500);
  };

  const handleProposeCounter = () => {
    const diff = 48 - price;
    const customerBalance = customerUser.profile?.wallet_balance ?? 500.00;
    if (customerBalance < diff) {
      alert("Insufficient customer wallet balance!");
      return;
    }
    
    const chats = [
      ...chatMessages,
      { sender: 'customer', text: 'How about a middle-ground of $48?' }
    ];
    setChatMessages(chats);
    setActiveDelivery(prev => ({
      ...prev,
      chatMessages: chats
    }));

    setTimeout(() => {
      onUpdateUserStatus(customerUser.id, 'wallet_balance', customerBalance - diff);
      setEscrowVault(48);
      setNegotiatedPrice(48);
      setHasCounterOffer(false);
      
      const nextChats = [
        ...chats,
        { sender: 'driver', text: 'Deal. $48 works for me. Heading your way now.' }
      ];
      setChatMessages(nextChats);
      setActiveDelivery(prev => ({
        ...prev,
        status: 'negotiating',
        finalPrice: 48,
        escrowAmount: 48,
        chatMessages: nextChats
      }));
      
      setTimeout(() => {
        setSimState('accepted');
        setActiveStep(3);
        setActiveDelivery(prev => ({ ...prev, status: 'accepted' }));
        // Mark driver status as engaged in DB
        onUpdateUserStatus(driverUser.id, 'current_status', 'engaged');
      }, 1500);
    }, 1200);
  };

  const handleCascadeNext = () => {
    // Return funds to customer wallet in database
    const customerBalance = customerUser.profile?.wallet_balance ?? 500.00;
    onUpdateUserStatus(customerUser.id, 'wallet_balance', customerBalance + price);
    setEscrowVault(0);
    setSimState('searching');
    
    const cascadeChats = [
      { sender: 'system', text: 'Cascade triggered. Finding next closest driver...' }
    ];
    setChatMessages(cascadeChats);
    setActiveDelivery(prev => ({
      ...prev,
      status: 'searching',
      escrowAmount: 0,
      chatMessages: cascadeChats
    }));

    setTimeout(() => {
      // Re-hold funds for new match
      const currentBalance = customerUser.profile?.wallet_balance ?? 500.00;
      onUpdateUserStatus(customerUser.id, 'wallet_balance', currentBalance - price);
      setEscrowVault(price);
      setSimState('negotiating');
      setNegotiatedPrice(price);
      setHasCounterOffer(false);
      
      const nextChats = [
        { sender: 'system', text: 'Driver ID drv_224b accepted the original $40 offer instantly.' },
        { sender: 'driver', text: 'Order accepted! On my way to pick up the package. See you soon.' }
      ];
      setChatMessages(nextChats);
      setActiveDelivery(prev => ({
        ...prev,
        status: 'negotiating',
        finalPrice: price,
        escrowAmount: price,
        chatMessages: nextChats
      }));
      
      setTimeout(() => {
        setSimState('accepted');
        setActiveStep(3);
        setActiveDelivery(prev => ({ ...prev, status: 'accepted' }));
        // Mark driver status as engaged in DB
        onUpdateUserStatus(driverUser.id, 'current_status', 'engaged');
      }, 1500);
    }, 2000);
  };

  // OTP pickup validation & transit start
  const handleVerifyPickup = (e) => {
    e.preventDefault();
    if (pickupOTP === targetPickupOTP) {
      setOtpError('');
      setSimState('in_transit');
      setActiveDelivery(prev => ({ ...prev, status: 'in_transit' }));
      startTransitSimulation();
    } else {
      setOtpError('Invalid OTP code. Customer must check portal for secure code.');
    }
  };

  // Simulate WebSocket real-time updates
  const startTransitSimulation = () => {
    let current = 0;
    const interval = setInterval(() => {
      current += 5;
      setTransitProgress(current);
      setActiveDelivery(prev => ({
        ...prev,
        progress: current
      }));
      if (current >= 100) {
        clearInterval(interval);
        setSimState('completed');
        setActiveStep(4);
        setActiveDelivery(prev => ({ ...prev, status: 'completed' }));
      }
    }, 200);
  };

  // Verify dropoff OTP and release escrow
  const handleVerifyDropoff = (e) => {
    e.preventDefault();
    if (dropoffOTP === targetDropoffOTP) {
      setOtpError('');
      
      // Release Escrow Wallet
      const finalAmt = negotiatedPrice;
      const driverShare = finalAmt * 0.95;
      const platformFee = finalAmt * 0.05;

      setEscrowVault(0);
      
      // Update database wallets
      const dBal = driverUser.profile?.wallet_balance ?? 120.00;
      const aBal = adminUser.profile?.wallet_balance ?? 245.90;
      
      onUpdateUserStatus(driverUser.id, 'wallet_balance', dBal + driverShare);
      onUpdateUserStatus(adminUser.id, 'wallet_balance', aBal + platformFee);

      // Reset driver status back to online in DB (completed transit)
      onUpdateUserStatus(driverUser.id, 'current_status', 'online');

      // Update group admin if driver is affiliated with a group
      const affiliation = driverUser.profile?.organization ?? driverUser.profile?.org_name;
      if (affiliation) {
        const fleetAdmin = mockUsers.find(u => u.role === 'group_admin' && (u.profile?.org_name === affiliation || u.profile?.organization === affiliation));
        if (fleetAdmin) {
          const gBal = fleetAdmin.profile?.wallet_balance ?? 2450.80;
          onUpdateUserStatus(fleetAdmin.id, 'wallet_balance', gBal + driverShare);
        }
      }

      setActiveDelivery(prev => ({
        ...prev,
        status: 'completed',
        escrowAmount: 0
      }));
    } else {
      setOtpError('Invalid recipient verification OTP.');
    }
  };

  const handleReset = () => {
    setSimState('idle');
    setActiveStep(1);
    setCascadeTimeLeft(240);
    setTransitProgress(0);
    setPickupOTP('');
    setDropoffOTP('');
    setOtpError('');
    setPodUploaded(false);
    setChatMessages([]);
    setPrice(40);
    setNegotiatedPrice(40);
    setActiveDelivery(null);
  };

  return (
    <section className="simulator-section">
      <div className="section-title-wrap">
        <span className="section-tag">Interactive Playground</span>
        <h2 className="section-title">Order Booking & Bidding Simulator</h2>
        <p className="section-subtitle">
          Test the end-to-end clearinghouse lifecycle in real-time. Experience the automated PostGIS proximity matching, WebSocket telemetry, and escrow settlement.
        </p>
      </div>

      <div className="simulator-grid">
        {/* Step Guide / Actions Panel */}
        <div className="sim-controls flex-col gap-2">
          
          {/* Progress Indicators */}
          <div className="sim-steps">
            <button 
              className={`sim-step-tab ${activeStep === 1 ? 'active' : ''} ${activeStep > 1 ? 'completed' : ''}`}
              onClick={() => activeStep > 1 && setSimState('idle') || handleReset()}
              disabled={simState !== 'idle' && activeStep === 1}
            >
              <div className="sim-step-num">{activeStep > 1 ? <Check size={14} /> : '1'}</div>
              <div>
                <div className="sim-step-title">Order Creation</div>
                <div className="sim-step-desc">Establish pick-up vectors & price</div>
              </div>
            </button>

            <button 
              className={`sim-step-tab ${activeStep === 2 ? 'active' : ''} ${activeStep > 2 ? 'completed' : ''}`}
              disabled={activeStep < 2}
            >
              <div className="sim-step-num">{activeStep > 2 ? <Check size={14} /> : '2'}</div>
              <div>
                <div className="sim-step-title">Cascade & Negotiation</div>
                <div className="sim-step-desc">4-Min driver bidding window</div>
              </div>
            </button>

            <button 
              className={`sim-step-tab ${activeStep === 3 ? 'active' : ''} ${activeStep > 3 ? 'completed' : ''}`}
              disabled={activeStep < 3}
            >
              <div className="sim-step-num">{activeStep > 3 ? <Check size={14} /> : '3'}</div>
              <div>
                <div className="sim-step-title">Secure Transit</div>
                <div className="sim-step-desc">OTP verification & live GPS stream</div>
              </div>
            </button>

            <button 
              className={`sim-step-tab ${activeStep === 4 ? 'active' : ''} ${simState === 'completed' && escrowVault === 0 ? 'completed' : ''}`}
              disabled={activeStep < 4}
            >
              <div className="sim-step-num">{simState === 'completed' && escrowVault === 0 ? <Check size={14} /> : '4'}</div>
              <div>
                <div className="sim-step-title">Settlement & Wallet</div>
                <div className="sim-step-desc">Escrow payout & PoD archive</div>
              </div>
            </button>
          </div>

          {/* Wallets Display Widget */}
          <div className="glass-card" style={{ marginTop: '24px', padding: '16px' }}>
            <h4 style={{ fontSize: '14px', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShieldCheck size={16} className="logo-glow" /> Native Wallets (Double-Entry Ledger)
            </h4>
            
            <div className="wallet-box">
              <span className="wallet-label">Customer Wallet:</span>
              <span className="wallet-value">${customerWallet.toFixed(2)}</span>
            </div>

            <div className="wallet-box">
              <span className="wallet-label">Driver Wallet:</span>
              <span className="wallet-value">${driverWallet.toFixed(2)}</span>
            </div>

            <div className="wallet-box">
              <span className="wallet-label">Platform Revenue (5% Fee):</span>
              <span className="wallet-value platform">${platformWallet.toFixed(2)}</span>
            </div>

            <div className="wallet-box" style={{ background: 'rgba(59, 130, 246, 0.05)', borderColor: 'var(--color-primary)' }}>
              <span className="wallet-label">Platform Escrow Vault:</span>
              <span className="wallet-value" style={{ color: 'var(--color-primary)' }}>${escrowVault.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Interactive Workspace Panel */}
        <div className="flex-col gap-2">
          {/* Main Simulator Card */}
          <div className="glass-card glow-primary" style={{ padding: '24px', minHeight: '380px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            
            {/* STEP 1 UI */}
            {simState === 'idle' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <h3 style={{ fontSize: '20px' }}>New Delivery Request</h3>
                  <span style={{ fontSize: '11px', background: 'rgba(59,130,246,0.1)', color: 'var(--color-primary)', padding: '2px 8px', borderRadius: '4px', fontWeight: 'bold' }}>CLIENT PORTAL</span>
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div className="form-group">
                    <label className="form-label">Pickup Location Vector</label>
                    <select className="form-select" value={pickup} onChange={e => setPickup(e.target.value)}>
                      <option>Central District Hub (Pickup A)</option>
                      <option>Southwest Port Terminals</option>
                      <option>Eastside Cargo Depot</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Dropoff Location Vector</label>
                    <select className="form-select" value={dropoff} onChange={e => setDropoff(e.target.value)}>
                      <option>North Industrial Park (Dropoff B)</option>
                      <option>Corporate Towers (Downtown)</option>
                      <option>Residential Estate Area</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Vehicle Profile Needed</label>
                  <select className="form-select" value={packageType} onChange={e => setPackageType(e.target.value)}>
                    <option value="Standard">Motorcycle (Standard Delivery)</option>
                    <option value="Car">Sedan (Fragile / High-Value)</option>
                    <option value="Van">Cargo Van (Bulk/Heavy Goods)</option>
                    <option value="Truck">Refrigerated Truck (Cold-chain Perishables)</option>
                  </select>
                </div>

                <label className="form-label">Special Package Declarations (Triggers higher driver payouts)</label>
                <div className="flags-grid">
                  <button className={`flag-button ${isFragile ? 'active' : ''}`} onClick={() => setIsFragile(!isFragile)}>
                    <AlertTriangle size={16} />
                    <span>Fragile Goods</span>
                  </button>
                  <button className={`flag-button ${isPerishable ? 'active' : ''}`} onClick={() => setIsPerishable(!isPerishable)}>
                    <Timer size={16} />
                    <span>Perishable</span>
                  </button>
                  <button className={`flag-button ${isHighValue ? 'active' : ''}`} onClick={() => setIsHighValue(!isHighValue)}>
                    <ShieldCheck size={16} />
                    <span>High-Value</span>
                  </button>
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Baseline Target Price Offer</span>
                    <span style={{ fontWeight: 'bold', color: 'var(--color-primary)' }}>${price} USD</span>
                  </label>
                  <input 
                    type="range" 
                    min="25" 
                    max="150" 
                    value={price} 
                    className="form-input" 
                    style={{ padding: 0 }}
                    onChange={e => {
                      const v = parseInt(e.target.value);
                      setPrice(v);
                      setNegotiatedPrice(v);
                    }}
                  />
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Estimated dynamic average: $35 - $60 based on traffic.</span>
                </div>

                <button className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }} onClick={triggerSearch}>
                  <Truck size={18} /> Submit Request & Hold Escrow
                </button>
              </div>
            )}

            {/* STEP 2 UI */}
            {simState === 'searching' && (
              <div style={{ textAlign: 'center', padding: '40px 0' }}>
                <div className="pulse-dot anim" style={{ width: '40px', height: '40px', marginBottom: '20px' }} />
                <h3 style={{ fontSize: '22px', marginBottom: '8px' }}>Geospatial Routing Active</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '14px', maxWidth: '380px', margin: '0 auto' }}>
                  Querying PostGIS geometry indexes to locate available drivers matching vehicle criteria within 5km radius...
                </p>
              </div>
            )}

            {simState === 'negotiating' && (
              <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-light)', paddingBottom: '12px', marginBottom: '12px' }}>
                  <div>
                    <h3 style={{ fontSize: '16px' }}>Dynamic Negotiation Portal</h3>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Matched: drv_901a (Toyota Hilux Van)</span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '11px', background: 'rgba(239,68,68,0.1)', color: 'var(--color-danger)', padding: '2px 8px', borderRadius: '4px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Timer size={12} /> {formatTime(cascadeTimeLeft)}
                    </span>
                    <span style={{ fontSize: '10px', color: 'var(--text-dim)' }}>Cascade Window</span>
                  </div>
                </div>

                {/* Chat window simulator */}
                <div style={{ flexGrow: 1, minHeight: '180px', background: 'rgba(0,0,0,0.2)', borderRadius: '8px', padding: '12px', display: 'flex', flexDirection: 'column', gap: '10px', overflowY: 'auto' }}>
                  {chatMessages.map((msg, i) => (
                    <div key={i} style={{ 
                      alignSelf: msg.sender === 'driver' ? 'flex-start' : msg.sender === 'customer' ? 'flex-end' : 'center',
                      background: msg.sender === 'driver' ? 'rgba(255,255,255,0.06)' : msg.sender === 'customer' ? 'var(--color-primary)' : 'rgba(245,158,11,0.08)',
                      border: msg.sender === 'system' ? '1px solid rgba(245,158,11,0.2)' : 'none',
                      color: msg.sender === 'system' ? 'var(--color-warning)' : '#fff',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      maxWidth: '85%',
                      fontSize: '12px',
                      lineHeight: '1.4'
                    }}>
                      {msg.text}
                    </div>
                  ))}
                  <div ref={chatEndRef} />
                </div>

                {/* Negotiation Controls */}
                {hasCounterOffer && (
                  <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                      <button className="btn btn-success" onClick={handleAcceptCounter} style={{ padding: '8px 12px', fontSize: '13px' }}>
                        Accept Counter-Offer ($55)
                      </button>
                      <button className="btn btn-secondary" onClick={handleProposeCounter} style={{ padding: '8px 12px', fontSize: '13px' }}>
                        Counter with $48
                      </button>
                    </div>
                    <button className="btn btn-secondary" onClick={handleCascadeNext} style={{ width: '100%', borderColor: 'rgba(239,68,68,0.3)', color: 'var(--color-danger)' }}>
                      Decline & Cascade Next Candidate
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* STEP 3 UI */}
            {simState === 'accepted' && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                  <ShieldCheck size={20} className="logo-glow" />
                  <h3 style={{ fontSize: '18px' }}>Pickup Authorization Code</h3>
                </div>
                
                <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '20px' }}>
                  Terms Locked. The driver has arrived at the origin coordinate <strong>A</strong>. To verify cargo custody and update the system status to <span style={{ color: 'var(--color-primary)' }}>IN-TRANSIT</span>, retrieve your 4-digit code and enter it below:
                </p>

                <div className="glass-card" style={{ background: 'rgba(59,130,246,0.03)', border: '1px dashed var(--color-primary)', textAlign: 'center', padding: '16px', marginBottom: '24px' }}>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>CUSTOMER PICKUP PASSCODE</span>
                  <span style={{ fontSize: '32px', fontWeight: 'bold', letterSpacing: '8px', color: '#fff' }}>{targetPickupOTP}</span>
                </div>

                <form onSubmit={handleVerifyPickup} className="flex-col gap-2">
                  <div className="form-group" style={{ marginBottom: '8px' }}>
                    <label className="form-label">Enter OTP to start delivery</label>
                    <input 
                      type="text" 
                      maxLength="4" 
                      placeholder="Enter 4-digit OTP" 
                      className="form-input" 
                      value={pickupOTP}
                      onChange={e => setPickupOTP(e.target.value)}
                      style={{ fontSize: '18px', textAlign: 'center', letterSpacing: '4px' }}
                    />
                  </div>
                  {otpError && <p style={{ color: 'var(--color-danger)', fontSize: '12px' }}>{otpError}</p>}
                  <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '8px' }}>
                    Verify Cargo & Start Transit
                  </button>
                </form>
              </div>
            )}

            {simState === 'in_transit' && (
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: 'var(--text-muted)', marginBottom: '8px' }}>
                  <span>Simulating GPS Telemetry...</span>
                  <span>{transitProgress}% Complete</span>
                </div>
                
                {/* Progress bar */}
                <div style={{ height: '8px', width: '100%', background: 'rgba(255,255,255,0.05)', borderRadius: '99px', overflow: 'hidden', marginBottom: '24px' }}>
                  <div style={{ height: '100%', width: `${transitProgress}%`, background: 'linear-gradient(90deg, var(--color-primary), var(--color-success))', transition: 'width 0.2s ease' }} />
                </div>

                <div className="glass-card" style={{ display: 'flex', gap: '16px', alignItems: 'center', textAlign: 'left' }}>
                  <div className="pulse-dot anim" style={{ flexShrink: 0 }} />
                  <div>
                    <span style={{ fontSize: '11px', color: 'var(--text-dim)', fontFamily: 'monospace', display: 'block' }}>WEBSOCKET_STREAM: ONLINE</span>
                    <p style={{ fontSize: '13px', color: 'var(--text-main)' }}>
                      Latitude: {(6.4530 + (transitProgress * 0.0003)).toFixed(5)} | Longitude: {(3.3958 + (transitProgress * 0.0002)).toFixed(5)}
                    </p>
                  </div>
                </div>

                <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '24px' }}>
                  FastAPI backend is broadcasting geographic state shifts to the Redis Pub/Sub memory queue at 5s intervals.
                </p>
              </div>
            )}

            {/* STEP 4 UI */}
            {simState === 'completed' && (
              <div>
                {escrowVault > 0 ? (
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                      <ShieldCheck size={20} className="logo-glow" />
                      <h3 style={{ fontSize: '18px' }}>Drop-off OTP & Settlement</h3>
                    </div>

                    <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '16px' }}>
                      Package arrived at drop-off vector <strong>B</strong>. Recipient must verify passcode to unlock escrow vault.
                    </p>

                    <div className="glass-card" style={{ background: 'rgba(16,185,129,0.03)', border: '1px dashed var(--color-success)', textAlign: 'center', padding: '12px', marginBottom: '16px' }}>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>RECIPIENT PASSCODE</span>
                      <span style={{ fontSize: '24px', fontWeight: 'bold', letterSpacing: '6px', color: '#fff' }}>{targetDropoffOTP}</span>
                    </div>

                    <form onSubmit={handleVerifyDropoff} className="flex-col gap-2">
                      <div className="form-group" style={{ marginBottom: '8px' }}>
                        <input 
                          type="text" 
                          maxLength="4" 
                          placeholder="Enter Recipient OTP" 
                          className="form-input" 
                          value={dropoffOTP}
                          onChange={e => setDropoffOTP(e.target.value)}
                          style={{ fontSize: '16px', textAlign: 'center', letterSpacing: '4px' }}
                        />
                      </div>
                      
                      {/* Optional Photo Proof Upload */}
                      <div className="form-group" style={{ marginBottom: '8px' }}>
                        <div 
                          onClick={() => setPodUploaded(true)}
                          style={{ 
                            border: '1px dashed var(--border-light)', 
                            borderRadius: '8px', 
                            padding: '10px', 
                            textAlign: 'center', 
                            cursor: 'pointer',
                            background: podUploaded ? 'rgba(16,185,129,0.05)' : 'none',
                            color: podUploaded ? 'var(--color-success)' : 'var(--text-muted)',
                            fontSize: '12px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '8px'
                          }}
                        >
                          <Upload size={14} />
                          {podUploaded ? 'Proof of Delivery Image Attached' : 'Attach Proof of Delivery Snapshot (Optional)'}
                        </div>
                      </div>

                      {otpError && <p style={{ color: 'var(--color-danger)', fontSize: '12px' }}>{otpError}</p>}
                      <button type="submit" className="btn btn-success" style={{ width: '100%' }}>
                        Release Escrow & Credit Wallets
                      </button>
                    </form>
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: '20px 0' }}>
                    <div style={{ 
                      width: '60px', 
                      height: '60px', 
                      borderRadius: '50%', 
                      background: 'rgba(16,185,129,0.1)', 
                      border: '2px solid var(--color-success)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      margin: '0 auto 16px auto',
                      color: 'var(--color-success)'
                    }}>
                      <Check size={32} />
                    </div>
                    <h3 style={{ fontSize: '22px', marginBottom: '8px' }}>Settlement Complete!</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '14px', maxWidth: '320px', margin: '0 auto 24px auto' }}>
                      Escrow released. 95% was credited to the driver, and 5% was retained by the platform registry. Ledger database validated.
                    </p>
                    
                    <button className="btn btn-secondary" onClick={handleReset} style={{ margin: '0 auto' }}>
                      <RotateCcw size={16} /> Run Another Simulation
                    </button>
                  </div>
                )}
              </div>
            )}

          </div>

          {/* Interactive Map Visual */}
          <InteractiveMap simState={simState} progress={transitProgress} />
        </div>
      </div>
    </section>
  );
}
