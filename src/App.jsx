import React, { useState } from 'react';
import { 
  Zap, Shield, Navigation, Users, DollarSign, 
  MapPin, CheckCircle, Smartphone, Database, Server, Cpu
} from 'lucide-react';
import Simulator from './components/Simulator';
import RoleDashboard from './components/RoleDashboard';
import DatabaseExplorer from './components/DatabaseExplorer';
import Login from './components/Login';

export default function App() {
  const [isAuthView, setIsAuthView] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  
  // Simulated PostgreSQL tables state with wallet balances
  const [mockUsers, setMockUsers] = useState([
    { id: 'usr_001', email: 'customer@logisync.io', phone: '+234 80 1234 5678', password: 'password', role: 'customer', created_at: '2026-01-10T08:00:00Z', is_active: true, profile: { name: 'Alice Customer', region: 'Central District Hub', payment_pref: 'Wallet', wallet_balance: 500.00 } },
    { id: 'usr_002', email: 'driver@logisync.io', phone: '+234 80 8765 4321', password: 'password', role: 'driver', created_at: '2026-01-11T09:30:00Z', is_active: true, profile: { name: 'John Doe', vehicle_type: 'van', license_plate: 'LND-551-ZZ', license_number: 'DL-92019', national_id: 'NIN-840192', kyc_status: 'Approved', current_status: 'online', wallet_balance: 120.00 } },
    { id: 'usr_003', email: 'group_admin@logisync.io', phone: '+234 80 9999 8888', password: 'password', role: 'group_admin', created_at: '2026-01-12T10:15:00Z', is_active: true, profile: { org_name: 'Express Fleet LLC', org_type: 'group', cac_number: 'CAC-30192', tax_id: 'TAX-00129', fleet_size: '5-10', verification_status: 'approved', wallet_balance: 2450.80 } },
    { id: 'usr_004', email: 'dispatcher@logisync.io', phone: '+234 80 7777 6666', password: 'password', role: 'dispatcher', created_at: '2026-01-13T11:45:00Z', is_active: true, profile: { enterprise_name: 'Global LogiCorp', org_type: 'enterprise', dispatch_code: 'ent_token_90219', employee_id: 'EMP-DISP-992A', verification_status: 'approved', wallet_balance: 0.00 } },
    { id: 'usr_005', email: 'admin@logisync.io', phone: '+234 80 5555 4444', password: 'password', role: 'admin', created_at: '2026-01-14T12:00:00Z', is_active: true, profile: { name: 'Super Administrator', wallet_balance: 245.90 } }
  ]);

  // Shared state for active delivery/simulations
  const [activeDelivery, setActiveDelivery] = useState(null);

  // Update user profile status or fields in mock database
  const handleUpdateUserStatus = (userId, field, value) => {
    setMockUsers(prev => prev.map(user => {
      if (user.id === userId) {
        const updatedUser = { ...user };
        // If field exists on top-level
        if (field in updatedUser) {
          updatedUser[field] = value;
        } else if (updatedUser.profile) {
          // If updating profile nested values
          updatedUser.profile = {
            ...updatedUser.profile,
            [field]: value
          };
        }
        
        // Synced update for active logged in user session
        if (currentUser && currentUser.id === userId) {
          setCurrentUser(updatedUser);
        }
        return updatedUser;
      }
      return user;
    }));
  };

  const scrollToPlayground = () => {
    const el = document.querySelector('.simulator-section');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  // If Auth screen is active
  if (isAuthView) {
    return (
      <div>
        {/* Navigation */}
        <nav className="navbar">
          <div className="container nav-flex">
            <a 
              href="#" 
              className="logo-container"
              onClick={(e) => {
                e.preventDefault();
                setIsAuthView(false);
              }}
            >
              <span className="logo-glow">⚡</span> LogiSync
            </a>
            
            <div className="system-status">
              <span className="pulse-dot anim" />
              <span>FastAPI WebSockets: Connected</span>
            </div>
          </div>
        </nav>

        <Login 
          users={mockUsers}
          onLoginSuccess={(user) => {
            setCurrentUser(user);
            setIsAuthView(false);
            // Scroll to role dashboard view
            setTimeout(() => {
              const el = document.querySelector('.roles-section');
              el?.scrollIntoView({ behavior: 'smooth' });
            }, 200);
          }}
          onClose={() => setIsAuthView(false)}
          onRegisterUser={(newUser) => {
            setMockUsers(prev => [newUser, ...prev]);
          }}
        />

        {/* Footer */}
        <footer>
          <div className="container">
            <p>© 2026 LogiSync Clearinghouse Technologies. Built for Next.js, FastAPI, and PostgreSQL with PostGIS.</p>
          </div>
        </footer>
      </div>
    );
  }

  return (
    <div>
      {/* Navigation */}
      <nav className="navbar">
        <div className="container nav-flex">
          <a href="#" className="logo-container">
            <span className="logo-glow">⚡</span> LogiSync
          </a>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div className="system-status" style={{ display: 'flex', alignItems: 'center' }}>
              <span className="pulse-dot anim" />
              <span style={{ marginLeft: '8px' }}>FastAPI WebSockets: Connected</span>
            </div>

            {currentUser ? (
              <div className="session-info">
                <div className={`user-badge ${currentUser.role}`}>
                  {currentUser.role === 'customer' && <span style={{ marginRight: '6px' }}>👤</span>}
                  {currentUser.role === 'driver' && <span style={{ marginRight: '6px' }}>🚚</span>}
                  {currentUser.role === 'group_admin' && <span style={{ marginRight: '6px' }}>👥</span>}
                  {currentUser.role === 'dispatcher' && <span style={{ marginRight: '6px' }}>🏢</span>}
                  {currentUser.role === 'admin' && <span style={{ marginRight: '6px' }}>🛡️</span>}
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginRight: '8px', fontFamily: 'monospace' }}>
                    {currentUser.email.length > 20 ? currentUser.email.slice(0, 18) + '...' : currentUser.email}
                  </span>
                  <strong>{currentUser.role.replace('_', ' ').toUpperCase()}</strong>
                </div>
                <button 
                  className="sign-out-btn"
                  onClick={() => {
                    setCurrentUser(null);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  Logout
                </button>
              </div>
            ) : (
              <button 
                className="btn btn-secondary" 
                style={{ padding: '6px 16px', fontSize: '13px' }}
                onClick={() => setIsAuthView(true)}
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="hero container">
        <span className="hero-tag">Production-Grade Logistics Clearinghouse</span>
        <h1 className="hero-title">
          Scale Your Fleet Operations. <br/>
          From Independent Drivers to Corporate Enterprises.
        </h1>
        <p className="hero-desc">
          Abstract organizational complexity. Customers set prices and negotiate terms; our automated PostGIS routing engine dispatches orders seamlessly across multi-tier fleets with frictionless escrow protection.
        </p>
        
        <div className="hero-actions">
          <button className="btn btn-primary" onClick={scrollToPlayground}>
            <Zap size={16} /> Launch Interactive Simulator
          </button>
          <a 
            href="#schemas" 
            className="btn btn-secondary"
            onClick={(e) => {
              e.preventDefault();
              document.getElementById('schemas')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            <Database size={16} /> View Database Schema
          </a>
        </div>
      </header>

      {/* Key Stats Bar */}
      <div className="container" style={{ marginBottom: '80px' }}>
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
          gap: '24px',
          background: 'rgba(255, 255, 255, 0.02)',
          border: '1px solid var(--border-light)',
          borderRadius: '16px',
          padding: '32px',
          textAlign: 'center'
        }}>
          <div>
            <div style={{ fontSize: '36px', fontWeight: '800', fontFamily: 'var(--font-title)', color: 'var(--color-primary)' }}>95%</div>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px', textTransform: 'uppercase', fontWeight: '600' }}>Driver Revenue Share</div>
          </div>
          <div>
            <div style={{ fontSize: '36px', fontWeight: '800', fontFamily: 'var(--font-title)', color: 'var(--color-success)' }}>&lt; 5s</div>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px', textTransform: 'uppercase', fontWeight: '600' }}>WebSocket Telemetry</div>
          </div>
          <div>
            <div style={{ fontSize: '36px', fontWeight: '800', fontFamily: 'var(--font-title)', color: 'var(--color-warning)' }}>4 Min</div>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px', textTransform: 'uppercase', fontWeight: '600' }}>Bidding Cascade Window</div>
          </div>
          <div>
            <div style={{ fontSize: '36px', fontWeight: '800', fontFamily: 'var(--font-title)', color: 'var(--color-secondary)' }}>100%</div>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px', textTransform: 'uppercase', fontWeight: '600' }}>Double-Entry Ledger Verified</div>
          </div>
        </div>
      </div>

      {/* Core Value Propositions Grid */}
      <section className="container" style={{ marginBottom: '80px' }}>
        <div className="section-title-wrap">
          <span className="section-tag">Key Features</span>
          <h2 className="section-title">Built for Scalability, Styled for Frictionless Flow</h2>
          <p className="section-subtitle">
            Engineered with a modern event-driven stack to support dynamic business logic and secure payment aggregation.
          </p>
        </div>

        <div className="feature-grid">
          {/* Card 1 */}
          <div className="feature-card glass-card glow-primary">
            <div className="feature-icon-wrapper icon-primary">
              <Zap size={24} />
            </div>
            <h3>Dynamic Negotiated Marketplace</h3>
            <p>
              Allow customers to establish baseline offers. Drivers can instant-accept or propose counter-offers via in-app real-time chat depending on route complexity and special cargo requirements (Fragile, Perishable, High-Value).
            </p>
          </div>

          {/* Card 2 */}
          <div className="feature-card glass-card glow-primary">
            <div className="feature-icon-wrapper icon-success">
              <Users size={24} />
            </div>
            <h3>Multi-Tier Organization Model</h3>
            <p>
              Seamlessly unify independent owner-operators, loose group fleets, and fully registered corporate logistics enterprises under a single unified driver portal. Verification safeguards (CAC/Tax check) protect corporate pipelines.
            </p>
          </div>

          {/* Card 3 */}
          <div className="feature-card glass-card glow-primary">
            <div className="feature-icon-wrapper icon-secondary">
              <Shield size={24} />
            </div>
            <h3>Frictionless Escrow Ecosystem</h3>
            <p>
              Integrate local payment aggregation (Paystack/Flutterwave API wrappers) with a native double-entry ledger. Funds are locked instantly in escrow on order creation and only released upon recipient OTP confirmation.
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Booking & Bidding Simulator */}
      <div className="container">
        <Simulator 
          currentUser={currentUser}
          mockUsers={mockUsers}
          onUpdateUserStatus={handleUpdateUserStatus}
          activeDelivery={activeDelivery}
          setActiveDelivery={setActiveDelivery}
        />
      </div>

      {/* Role-based Dashboard Views */}
      <div className="container">
        <RoleDashboard 
          currentUser={currentUser}
          users={mockUsers}
          onUpdateUserStatus={handleUpdateUserStatus}
          activeDelivery={activeDelivery}
          setActiveDelivery={setActiveDelivery}
        />
      </div>

      {/* Database Schema Section */}
      <div id="schemas" className="container">
        <DatabaseExplorer mockUsers={mockUsers} />
      </div>

      {/* High-Level Architecture section */}
      <section className="container" style={{ marginBottom: '100px' }}>
        <div className="section-title-wrap">
          <span className="section-tag">System Blueprints</span>
          <h2 className="section-title">Event-Driven Architecture</h2>
          <p className="section-subtitle">
            A decoupled frontend and backend pipeline built for real-time location mapping and immediate data consistency.
          </p>
        </div>

        <div className="glass-card" style={{ padding: '32px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '32px', textAlign: 'center' }}>
            
            <div className="flex-col gap-2">
              <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(59, 130, 246, 0.1)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justify: 'center', margin: '0 auto 16px auto' }}>
                <Smartphone size={24} />
              </div>
              <h4 style={{ fontSize: '16px', color: '#fff', marginBottom: '8px' }}>Frontend App Layer</h4>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: '1.5' }}>
                Next.js React Client built with responsive grids. Uses WebSockets for active turn-by-turn map coordinate streams and real-time chat interfaces.
              </p>
            </div>

            <div className="flex-col gap-2">
              <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(139, 92, 246, 0.1)', color: 'var(--color-secondary)', display: 'flex', alignItems: 'center', justify: 'center', margin: '0 auto 16px auto' }}>
                <Cpu size={24} />
              </div>
              <h4 style={{ fontSize: '16px', color: '#fff', marginBottom: '8px' }}>Core API Engine</h4>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: '1.5' }}>
                Python FastAPI server handling routing, transactional checkouts, and dispatch matching. Highly concurrent async loop. Ephemeral cache managed via Redis Pub/Sub.
              </p>
            </div>

            <div className="flex-col gap-2">
              <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--color-success)', display: 'flex', alignItems: 'center', justify: 'center', margin: '0 auto 16px auto' }}>
                <Server size={24} />
              </div>
              <h4 style={{ fontSize: '16px', color: '#fff', marginBottom: '8px' }}>Transactional Database</h4>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: '1.5' }}>
                PostgreSQL equipped with PostGIS extensions. Calculates radial distances inside spatial queries. Native wallet and double-entry transaction ledgers.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* Footer */}
      <footer>
        <div className="container">
          <p>© 2026 LogiSync Clearinghouse Technologies. Built for Next.js, FastAPI, and PostgreSQL with PostGIS.</p>
        </div>
      </footer>
    </div>
  );
}

