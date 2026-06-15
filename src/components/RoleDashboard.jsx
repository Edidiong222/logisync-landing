import React, { useState, useEffect } from 'react';
import { 
  Users, TrendingUp, ShieldAlert, Award, 
  MapPin, Check, X, ToggleLeft, ToggleRight, 
  Play, RefreshCw, BarChart2, ShieldCheck, User, Building, Landmark
} from 'lucide-react';

export default function RoleDashboard({ currentUser, users = [], onUpdateUserStatus, activeDelivery, setActiveDelivery }) {
  const [selectedRole, setSelectedRole] = useState('customer');
  const [driverOnline, setDriverOnline] = useState(false);
  const [dispatchOverrideTriggered, setDispatchOverrideTriggered] = useState(false);

  // Group Admin fleet list mock
  const [fleetDrivers, setFleetDrivers] = useState([
    { id: 'drv_001', name: 'John Doe', vehicle: 'Cargo Van', status: 'ONLINE', load: '10%' },
    { id: 'drv_002', name: 'Alice Smith', vehicle: 'Motorcycle', status: 'ENGAGED', load: '100%' },
    { id: 'drv_003', name: 'Bob Johnson', vehicle: 'Sedan', status: 'OFFLINE', load: '0%' }
  ]);

  // Sync tab with logged in user role
  useEffect(() => {
    if (currentUser) {
      setSelectedRole(currentUser.role);
      if (currentUser.role === 'driver') {
        setDriverOnline(currentUser.profile?.current_status === 'online');
      }
    }
  }, [currentUser]);

  // Get active driver online status
  const handleDriverDutyToggle = () => {
    const nextStatus = !driverOnline ? 'online' : 'offline';
    setDriverOnline(!driverOnline);
    if (currentUser && currentUser.role === 'driver' && onUpdateUserStatus) {
      onUpdateUserStatus(currentUser.id, 'current_status', nextStatus);
    }
  };

  // Find pending KYC registrations for Admin console
  const pendingKYCUsers = users.filter(u => 
    (u.role === 'driver' || u.role === 'group_admin') && 
    (u.profile?.kyc_status === 'Pending Approval' || u.profile?.verification_status === 'pending')
  );

  return (
    <section className="roles-section">
      <div className="section-title-wrap">
        <span className="section-tag">Role-Based Ecosystem</span>
        <h2 className="section-title">One App. Multiple Permissions.</h2>
        <p className="section-subtitle">
          The platform abstracts organizational complexity, transitioning fluidly between customer views, driver logs, enterprise operations, and admin overrides.
        </p>
      </div>

      {/* Tabs */}
      <div className="role-tabs">
        <button 
          className={`role-tab ${selectedRole === 'customer' ? 'active' : ''}`}
          onClick={() => setSelectedRole('customer')}
        >
          Customer Portal
        </button>
        <button 
          className={`role-tab ${selectedRole === 'driver' ? 'active' : ''}`}
          onClick={() => setSelectedRole('driver')}
        >
          Driver App View
        </button>
        <button 
          className={`role-tab ${selectedRole === 'group_admin' ? 'active' : ''}`}
          onClick={() => setSelectedRole('group_admin')}
        >
          Group Admin Dashboard
        </button>
        <button 
          className={`role-tab ${selectedRole === 'dispatcher' ? 'active' : ''}`}
          onClick={() => setSelectedRole('dispatcher')}
        >
          Corporate Dispatcher
        </button>
        <button 
          className={`role-tab ${selectedRole === 'admin' ? 'active' : ''}`}
          onClick={() => setSelectedRole('admin')}
        >
          Platform Super-Admin
        </button>
      </div>

      {/* Dashboard Screen Mock */}
      <div className="dashboard-mock">
        {/* Header */}
        <div className="dash-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div className="pulse-dot anim" style={{ backgroundColor: 'var(--color-primary)' }} />
            <span style={{ fontSize: '13px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {selectedRole.replace('_', ' ')} Console v2.8.4
            </span>
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            Session ID: <span style={{ fontFamily: 'monospace', color: 'var(--color-secondary)' }}>
              {currentUser && currentUser.role === selectedRole ? `jwt_${currentUser.id.slice(0, 8)}...` : 'guest_jwt_expired'}
            </span>
          </div>
        </div>

        {/* Body Content */}
        <div className="dash-body">
          
          {/* CUSTOMER PORTAL */}
          {selectedRole === 'customer' && (
            <div>
              {currentUser && currentUser.role === 'customer' && (
                <div className="glass-card" style={{ border: '1px solid rgba(59,130,246,0.2)', background: 'rgba(59,130,246,0.03)', padding: '16px', borderRadius: '12px', marginBottom: '20px', display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <div style={{ background: 'rgba(59,130,246,0.15)', color: 'var(--color-primary)', width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justify: 'center' }}>
                    <User size={18} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '14px', color: '#fff' }}>Welcome back, {currentUser.profile?.name || currentUser.email}!</h4>
                    <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      Authorized Region: <strong>{currentUser.profile?.region || 'Central District'}</strong> | 
                      Payment Profile: <strong>{currentUser.profile?.payment_pref || 'Wallet'}</strong>
                    </p>
                  </div>
                </div>
              )}

              <div className="dash-grid">
                <div className="stat-card">
                  <div className="wallet-label">Customer Wallet Balance</div>
                  <div className="stat-val">${(currentUser && currentUser.profile?.wallet_balance) ? currentUser.profile.wallet_balance.toFixed(2) : '500.00'}</div>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Available funds in native wallet</span>
                </div>
                <div className="stat-card">
                  <div className="wallet-label">Outstanding Escrows</div>
                  <div className="stat-val">${(activeDelivery && activeDelivery.status !== 'completed' && activeDelivery.status !== 'idle') ? activeDelivery.escrowAmount.toFixed(2) : '0.00'}</div>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                    {(activeDelivery && activeDelivery.status !== 'completed' && activeDelivery.status !== 'idle') ? '1 active delivery authorization' : '0 active delivery authorizations'}
                  </span>
                </div>
                <div className="stat-card">
                  <div className="wallet-label">Total Completed Orders</div>
                  <div className="stat-val">
                    {(activeDelivery && activeDelivery.status === 'completed' && activeDelivery.escrowAmount === 0) ? '29' : '28'}
                  </div>
                  <span style={{ fontSize: '11px', color: 'var(--color-success)' }}>+14% this month</span>
                </div>
                <div className="stat-card">
                  <div className="wallet-label">Current Referral Credits</div>
                  <div className="stat-val">$15.00</div>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Claimable anytime</span>
                </div>
              </div>

              <h4 style={{ fontSize: '16px', marginBottom: '12px' }}>Active Escrow Transactions</h4>
              {activeDelivery && activeDelivery.status !== 'completed' && activeDelivery.status !== 'idle' ? (
                <div style={{ border: '1px solid var(--border-light)', borderRadius: '8px', padding: '16px', background: 'rgba(59,130,246,0.02)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <div>
                      <strong style={{ fontSize: '14px', color: '#fff' }}>Order #{activeDelivery.id}</strong>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block' }}>
                        {activeDelivery.pickup} ➔ {activeDelivery.dropoff}
                      </span>
                    </div>
                    <span style={{
                      fontSize: '11px',
                      padding: '2px 8px',
                      borderRadius: '4px',
                      background: activeDelivery.status === 'in_transit' ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)',
                      color: activeDelivery.status === 'in_transit' ? 'var(--color-success)' : 'var(--color-warning)',
                      fontWeight: 'bold',
                      textTransform: 'uppercase'
                    }}>
                      {activeDelivery.status.replace('_', ' ')}
                    </span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '12px' }}>
                    <div>
                      <span style={{ color: 'var(--text-muted)' }}>Escrow Funds Locked:</span>
                      <strong style={{ color: 'var(--color-primary)', display: 'block' }}>${activeDelivery.escrowAmount?.toFixed(2)}</strong>
                    </div>
                    <div>
                      <span style={{ color: 'var(--text-muted)' }}>Pickup OTP Passcode:</span>
                      <strong style={{ color: '#fff', display: 'block', letterSpacing: '1px' }}>{activeDelivery.pickupOTP}</strong>
                    </div>
                  </div>
                </div>
              ) : (
                <div style={{ border: '1px solid var(--border-light)', borderRadius: '8px', padding: '16px', color: 'var(--text-muted)', textAlign: 'center', fontSize: '14px' }}>
                  No active orders found. Initiate a simulated request in the Playground above.
                </div>
              )}
            </div>
          )}

          {/* DRIVER APP VIEW */}
          {selectedRole === 'driver' && (
            <div>
              {currentUser && currentUser.role === 'driver' && (
                <div className="glass-card" style={{ border: '1px solid rgba(16,185,129,0.2)', background: 'rgba(16,185,129,0.03)', padding: '16px', borderRadius: '12px', marginBottom: '20px', display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <div style={{ background: 'rgba(16,185,129,0.15)', color: 'var(--color-success)', width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justify: 'center' }}>
                    <Truck size={18} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '14px', color: '#fff' }}>Driver Profile: {currentUser.profile?.name || currentUser.email}</h4>
                    <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      Vehicle Class: <strong>{currentUser.profile?.vehicle_type?.toUpperCase()}</strong> | 
                      License Plate: <strong>{currentUser.profile?.license_plate}</strong> | 
                      Driving Permit: <strong>{currentUser.profile?.license_number}</strong> | 
                      NIN: <strong>{currentUser.profile?.national_id}</strong>
                    </p>
                  </div>
                </div>
              )}

              <div className="dash-grid">
                <div className="stat-card">
                  <div className="wallet-label">Onboarding KYC Status</div>
                  <div 
                    className="stat-val" 
                    style={{ 
                      fontSize: '18px', 
                      color: (currentUser && currentUser.role === 'driver' ? currentUser.profile?.kyc_status : 'Approved') === 'Approved' ? 'var(--color-success)' : 'var(--color-warning)' 
                    }}
                  >
                    {currentUser && currentUser.role === 'driver' ? currentUser.profile?.kyc_status : 'Approved'}
                  </div>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Requires ID & Vehicle License Checks</span>
                </div>
                <div className="stat-card">
                  <div className="wallet-label">Duty Status</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px' }}>
                    <button 
                      style={{ border: 'none', background: 'none', cursor: 'pointer' }}
                      onClick={handleDriverDutyToggle}
                    >
                      {driverOnline ? <ToggleRight size={28} className="logo-glow" style={{ color: 'var(--color-success)' }} /> : <ToggleLeft size={28} style={{ color: 'var(--text-dim)' }} />}
                    </button>
                    <span style={{ fontSize: '14px', fontWeight: 'bold', color: driverOnline ? 'var(--color-success)' : 'var(--text-muted)' }}>
                      {driverOnline ? 'ONLINE (Accepting Offers)' : 'OFFLINE'}
                    </span>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="wallet-label">Today's Payout Cut</div>
                  <div className="stat-val">${(currentUser && currentUser.profile?.wallet_balance) ? currentUser.profile.wallet_balance.toFixed(2) : '120.00'}</div>
                  <span style={{ fontSize: '11px', color: 'var(--color-success)' }}>95% direct driver split retained</span>
                </div>
              </div>

              {currentUser && currentUser.role === 'driver' && currentUser.profile?.kyc_status === 'Pending Approval' && (
                <div className="glass-card" style={{ border: '1px solid rgba(245,158,11,0.2)', background: 'rgba(245,158,11,0.02)', padding: '16px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '13px', color: 'var(--color-warning)' }}>Awaiting Administrator check of ID upload documents. Log in as <strong>Platform Admin</strong> to approve this profile.</span>
                </div>
              )}

              {/* Active job/bidding notifications for Driver */}
              {currentUser && currentUser.role === 'driver' && currentUser.profile?.kyc_status === 'Approved' && activeDelivery && activeDelivery.status !== 'completed' && activeDelivery.status !== 'idle' && (
                <div className="glass-card animate-fade-in" style={{ border: '1px solid rgba(16,185,129,0.3)', background: 'rgba(16,185,129,0.02)', padding: '16px', borderRadius: '12px', marginBottom: '24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <h5 style={{ fontSize: '14px', color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span className="pulse-dot anim" style={{ backgroundColor: 'var(--color-success)' }} />
                      {activeDelivery.status === 'negotiating' ? 'Geospatial Proximity Cascade Offer' : 'Active Assigned Delivery'}
                    </h5>
                    <span style={{ fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase', color: 'var(--color-success)' }}>
                      {activeDelivery.status}
                    </span>
                  </div>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '12px' }}>
                    Route: <strong>{activeDelivery.pickup}</strong> to <strong>{activeDelivery.dropoff}</strong> <br/>
                    Offered Payout: <strong>${activeDelivery.finalPrice?.toFixed(2)}</strong> (95% Split)
                  </p>
                  
                  {activeDelivery.status === 'negotiating' && (
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button 
                        className="btn btn-success" 
                        style={{ padding: '6px 12px', fontSize: '11px' }}
                        onClick={() => {
                          const el = document.querySelector('.simulator-section');
                          el?.scrollIntoView({ behavior: 'smooth' });
                        }}
                      >
                        Respond in Negotiation Portal
                      </button>
                    </div>
                  )}

                  {activeDelivery.status === 'accepted' && (
                    <div style={{ fontSize: '12px', color: 'var(--color-warning)' }}>
                      <strong>Arrived at Origin.</strong> Please ask the customer for the 4-digit Pickup OTP and enter it in the Simulator.
                    </div>
                  )}

                  {activeDelivery.status === 'in_transit' && (
                    <div style={{ fontSize: '12px', color: 'var(--color-primary)' }}>
                      <strong>In Transit.</strong> Live WebSockets coordinate telemetry stream is active. Progress: {activeDelivery.progress}%
                    </div>
                  )}
                </div>
              )}

              {/* Driver Tier Graduation Panel */}
              {currentUser && currentUser.role === 'driver' && currentUser.profile?.kyc_status === 'Approved' && (
                <div style={{ marginTop: '24px' }}>
                  <h4 style={{ fontSize: '15px', color: '#fff', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Award size={16} className="logo-glow" style={{ color: 'var(--color-success)' }} /> Driver Tier Graduation & Fleet Hub
                  </h4>
                  
                  {!currentUser.profile?.org_name && !currentUser.profile?.organization ? (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
                      {/* Join fleet card */}
                      <div className="glass-card" style={{ padding: '16px', background: 'rgba(255,255,255,0.01)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                        <div>
                          <h5 style={{ fontSize: '13px', color: '#fff', marginBottom: '4px' }}>Join an Existing Fleet Group</h5>
                          <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '16px' }}>
                            Become an operator under an established logistics alliance. Fulfill corporate contracts.
                          </p>
                        </div>
                        <div className="flex-col gap-2">
                          <select 
                            id="select-fleet-org" 
                            className="form-select-element" 
                            style={{ padding: '8px 12px 8px 12px', fontSize: '12px', height: '36px' }}
                            defaultValue="Express Fleet LLC"
                          >
                            <option>Express Fleet LLC</option>
                            <option>Apex Deliveries Alliance</option>
                            <option>Global LogiCorp</option>
                          </select>
                          <button 
                            className="btn btn-secondary" 
                            style={{ padding: '8px', fontSize: '12px', width: '100%', marginTop: '8px' }}
                            onClick={() => {
                              const selectEl = document.getElementById('select-fleet-org');
                              const orgName = selectEl.value;
                              onUpdateUserStatus(currentUser.id, 'organization', orgName);
                              alert(`Successfully joined fleet group: ${orgName}`);
                            }}
                          >
                            Request Integration
                          </button>
                        </div>
                      </div>

                      {/* Graduate to Admin card */}
                      <div className="glass-card" style={{ padding: '16px', background: 'rgba(255,255,255,0.01)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                        <div>
                          <h5 style={{ fontSize: '13px', color: 'var(--color-secondary)', marginBottom: '4px' }}>Graduate to Group Admin</h5>
                          <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '16px' }}>
                            Register your own fleet. Manage operators, view aggregated revenues, configure distribution rules.
                          </p>
                        </div>
                        <button 
                          className="btn btn-primary" 
                          style={{ padding: '8px 12px', fontSize: '12px', width: '100%', background: 'linear-gradient(135deg, var(--color-secondary), #6d28d9)' }}
                          onClick={() => {
                            const newOrgName = prompt("Enter your new fleet organization name:");
                            if (!newOrgName) return;
                            const cacNum = prompt("Enter CAC corporate registration RC number:");
                            if (!cacNum) return;
                            const taxNum = prompt("Enter Business Tax ID TIN:");
                            if (!taxNum) return;

                            // Update user status to graduate
                            onUpdateUserStatus(currentUser.id, 'role', 'group_admin');
                            onUpdateUserStatus(currentUser.id, 'org_name', newOrgName);
                            onUpdateUserStatus(currentUser.id, 'org_type', 'group');
                            onUpdateUserStatus(currentUser.id, 'cac_number', cacNum);
                            onUpdateUserStatus(currentUser.id, 'tax_id', taxNum);
                            onUpdateUserStatus(currentUser.id, 'verification_status', 'approved');
                            onUpdateUserStatus(currentUser.id, 'fleet_size', '1-5');

                            alert(`Congratulations! You have graduated to Group Fleet Admin of ${newOrgName}.`);
                          }}
                        >
                          Initialize Fleet Group
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="glass-card" style={{ padding: '16px', background: 'rgba(16,185,129,0.02)', border: '1px solid rgba(16,185,129,0.2)' }}>
                      <span style={{ fontSize: '13px', color: 'var(--color-success)', display: 'block', fontWeight: 'bold', marginBottom: '4px' }}>
                        Fleet Membership Active
                      </span>
                      <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        You are registered as a driver under <strong>{currentUser.profile.organization || currentUser.profile.org_name}</strong>. All revenues are routed to group clearing ledgers.
                      </p>
                      <button 
                        className="btn btn-secondary" 
                        style={{ padding: '4px 10px', fontSize: '10px', border: 'none', background: 'rgba(239,68,68,0.1)', color: 'var(--color-danger)', marginTop: '8px', cursor: 'pointer' }}
                        onClick={() => {
                          onUpdateUserStatus(currentUser.id, 'organization', null);
                          onUpdateUserStatus(currentUser.id, 'org_name', null);
                          alert("Left the fleet group. You are now an independent operator.");
                        }}
                      >
                        Leave Group Fleet
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* GROUP ADMIN DASHBOARD */}
          {selectedRole === 'group_admin' && (
            <div>
              {currentUser && currentUser.role === 'group_admin' && (
                <div className="glass-card" style={{ border: '1px solid rgba(139,92,246,0.2)', background: 'rgba(139,92,246,0.03)', padding: '16px', borderRadius: '12px', marginBottom: '20px', display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <div style={{ background: 'rgba(139,92,246,0.15)', color: 'var(--color-secondary)', width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justify: 'center' }}>
                    <Users size={18} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '14px', color: '#fff' }}>Organization Hub: {currentUser.profile?.org_name}</h4>
                    <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      CAC Number: <strong>{currentUser.profile?.cac_number}</strong> | 
                      Tax Identification: <strong>{currentUser.profile?.tax_id}</strong> | 
                      Verification Status: <strong style={{ color: currentUser.profile?.verification_status === 'approved' ? 'var(--color-success)' : 'var(--color-warning)' }}>{currentUser.profile?.verification_status?.toUpperCase()}</strong>
                    </p>
                  </div>
                </div>
              )}

              <div className="dash-grid">
                <div className="stat-card">
                  <div className="wallet-label">Active Operators (Fleet)</div>
                  <div className="stat-val">{currentUser && currentUser.role === 'group_admin' ? currentUser.profile?.fleet_size : '3'} Drivers</div>
                  <span style={{ fontSize: '11px', color: 'var(--color-success)' }}>2 Online | 1 Offline</span>
                </div>
                <div className="stat-card">
                  <div className="wallet-label">Collective Fleet Revenue</div>
                  <div className="stat-val">${(currentUser && currentUser.profile?.wallet_balance) ? currentUser.profile.wallet_balance.toFixed(2) : '2450.80'}</div>
                  <span style={{ fontSize: '11px', color: 'var(--color-primary)' }}>Commission fee applies</span>
                </div>
                <div className="stat-card">
                  <div className="wallet-label">Auto-Distribution Rule</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px' }}>
                    <span style={{ fontSize: '12px', background: 'rgba(16,185,129,0.1)', color: 'var(--color-success)', padding: '2px 8px', borderRadius: '4px', fontWeight: 'bold' }}>Geospatial Nearest</span>
                  </div>
                </div>
              </div>

              {currentUser && currentUser.role === 'group_admin' && currentUser.profile?.verification_status === 'pending' && (
                <div className="glass-card" style={{ border: '1px solid rgba(245,158,11,0.2)', background: 'rgba(245,158,11,0.02)', padding: '16px', borderRadius: '8px', marginBottom: '24px' }}>
                  <span style={{ fontSize: '13px', color: 'var(--color-warning)' }}>Your organization is awaiting CAC registry verification. Log in as <strong>Platform Admin</strong> to approve it.</span>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px', marginTop: '24px' }}>
                <div>
                  <h4 style={{ fontSize: '16px', marginBottom: '12px' }}>Fleet Driver Manifest</h4>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-muted)' }}>
                        <th style={{ paddingBottom: '8px' }}>Driver</th>
                        <th style={{ paddingBottom: '8px' }}>Vehicle Class</th>
                        <th style={{ paddingBottom: '8px' }}>Status</th>
                        <th style={{ paddingBottom: '8px' }}>Active Load</th>
                      </tr>
                    </thead>
                    <tbody>
                      {fleetDrivers.map(d => (
                        <tr key={d.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                          <td style={{ padding: '8px 0', color: '#fff', fontWeight: '500' }}>{d.name}</td>
                          <td style={{ padding: '8px 0' }}>{d.vehicle}</td>
                          <td style={{ padding: '8px 0' }}>
                            <span style={{ 
                              fontSize: '10px', 
                              padding: '2px 6px', 
                              borderRadius: '4px', 
                              fontWeight: 'bold',
                              background: d.status === 'ONLINE' ? 'rgba(16,185,129,0.1)' : d.status === 'ENGAGED' ? 'rgba(59,130,246,0.1)' : 'rgba(255,255,255,0.05)',
                              color: d.status === 'ONLINE' ? 'var(--color-success)' : d.status === 'ENGAGED' ? 'var(--color-primary)' : 'var(--text-muted)'
                            }}>
                              {d.status}
                            </span>
                          </td>
                          <td style={{ padding: '8px 0' }}>{d.load}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="glass-card" style={{ padding: '16px', background: 'rgba(255,255,255,0.01)' }}>
                  <h5 style={{ fontSize: '13px', marginBottom: '8px', color: '#fff' }}>Add New Fleet Driver</h5>
                  <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '12px' }}>Adds driver profile to organization mapping. Requires tax verification.</p>
                  <button className="btn btn-secondary" style={{ width: '100%', fontSize: '11px', padding: '8px' }}>
                    Register Driver Entity
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* CORPORATE DISPATCHER */}
          {selectedRole === 'dispatcher' && (
            <div>
              {currentUser && currentUser.role === 'dispatcher' && (
                <div className="glass-card" style={{ border: '1px solid rgba(245,158,11,0.2)', background: 'rgba(245,158,11,0.03)', padding: '16px', borderRadius: '12px', marginBottom: '20px', display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <div style={{ background: 'rgba(245,158,11,0.15)', color: 'var(--color-warning)', width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justify: 'center' }}>
                    <Building size={18} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '14px', color: '#fff' }}>Enterprise Dispatch Desk: {currentUser.profile?.enterprise_name}</h4>
                    <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      Dispatcher ID: <strong>{currentUser.profile?.employee_id}</strong> | 
                      Enterprise Code: <strong>{currentUser.profile?.dispatch_code}</strong>
                    </p>
                  </div>
                </div>
              )}

              <div className="dash-grid">
                <div className="stat-card">
                  <div className="wallet-label">Assigned Enterprise Jobs</div>
                  <div className="stat-val">12 Active</div>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Auto-dispatcher active</span>
                </div>
                <div className="stat-card">
                  <div className="wallet-label">Capacity Optimization</div>
                  <div className="stat-val">87.5%</div>
                  <span style={{ fontSize: '11px', color: 'var(--color-success)' }}>Max load utilization</span>
                </div>
                <div className="stat-card">
                  <div className="wallet-label">Manual Dispatch Overrides</div>
                  <div className="stat-val">{dispatchOverrideTriggered ? 'Active' : 'Standby'}</div>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Bypass cascading rules</span>
                </div>
              </div>

              <div className="glass-card" style={{ marginTop: '16px', background: 'rgba(255,255,255,0.01)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h4 style={{ fontSize: '15px', color: '#fff', marginBottom: '4px' }}>Algorithmic Dispatch Override Engine</h4>
                    <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      Manually route high-value corporate payloads directly to designated enterprise drivers.
                    </p>
                  </div>
                  <button 
                    className={`btn ${dispatchOverrideTriggered ? 'btn-success' : 'btn-primary'}`}
                    style={{ padding: '8px 16px', fontSize: '12px' }}
                    onClick={() => setDispatchOverrideTriggered(!dispatchOverrideTriggered)}
                  >
                    <Play size={12} /> {dispatchOverrideTriggered ? 'Override Mode Engaged' : 'Trigger Override Lock'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* PLATFORM SUPER-ADMIN */}
          {selectedRole === 'admin' && (
            <div>
              <div className="dash-grid">
                <div className="stat-card">
                  <div className="wallet-label">KYC Verifications Pending</div>
                  <div className="stat-val">{pendingKYCUsers.length} Action Needed</div>
                  <span style={{ fontSize: '11px', color: 'var(--color-warning)' }}>Review registration files</span>
                </div>
                <div className="stat-card">
                  <div className="wallet-label">Escrow Dispute Requests</div>
                  <div className="stat-val">0</div>
                  <span style={{ fontSize: '11px', color: 'var(--color-success)' }}>All disputes resolved</span>
                </div>
                <div className="stat-card">
                  <div className="wallet-label">System Platform Revenue</div>
                  <div className="stat-val">${(currentUser && currentUser.profile?.wallet_balance) ? currentUser.profile.wallet_balance.toFixed(2) : '245.90'}</div>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Ledger balance matches bank rails</span>
                </div>
              </div>

              <h4 style={{ fontSize: '15px', marginBottom: '12px', marginTop: '20px' }}>Active KYC Approval Pipeline</h4>
              
              {pendingKYCUsers.length === 0 ? (
                <div style={{ border: '1px dashed var(--border-light)', borderRadius: '8px', padding: '24px', textAlign: 'center', color: 'var(--text-dim)', fontSize: '13px' }}>
                  No pending corporate registrations or driver driver KYC profiles.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {pendingKYCUsers.map(user => {
                    const isDriver = user.role === 'driver';
                    const targetField = isDriver ? 'kyc_status' : 'verification_status';
                    
                    return (
                      <div 
                        key={user.id} 
                        style={{ 
                          border: '1px solid var(--border-light)', 
                          borderRadius: '8px', 
                          padding: '16px', 
                          display: 'flex', 
                          justify: 'space-between', 
                          alignItems: 'center', 
                          fontSize: '13px',
                          background: 'rgba(255,255,255,0.01)'
                        }}
                      >
                        <div>
                          <div>
                            <strong style={{ color: isDriver ? 'var(--color-success)' : 'var(--color-secondary)' }}>
                              [{user.role.toUpperCase()}]
                            </strong>{' '}
                            <strong>{user.email}</strong>
                          </div>
                          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                            {isDriver ? (
                              <>
                                Name: {user.profile?.name} | Vehicle: {user.profile?.vehicle_type?.toUpperCase()} | NIN: {user.profile?.national_id}
                              </>
                            ) : (
                              <>
                                Org: {user.profile?.org_name} | CAC: {user.profile?.cac_number} | Tax ID: {user.profile?.tax_id}
                              </>
                            )}
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button 
                            className="btn btn-success" 
                            style={{ padding: '6px 12px', fontSize: '11px' }} 
                            onClick={() => {
                              if (onUpdateUserStatus) {
                                onUpdateUserStatus(user.id, targetField, 'Approved');
                                alert(`KYC Verification for ${user.email} has been approved.`);
                              }
                            }}
                          >
                            Approve
                          </button>
                          <button 
                            className="btn btn-secondary" 
                            style={{ padding: '6px 12px', fontSize: '11px', borderColor: 'var(--color-danger)', color: 'var(--color-danger)' }} 
                            onClick={() => {
                              if (onUpdateUserStatus) {
                                onUpdateUserStatus(user.id, targetField, 'Rejected');
                                alert(`KYC Verification for ${user.email} has been rejected.`);
                              }
                            }}
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </section>
  );
}
