import React, { useState } from 'react';
import { 
  User, Truck, Users, Building, ShieldCheck, Mail, Phone, Lock, Eye, EyeOff,
  Briefcase, FileText, Check, ArrowRight, ArrowLeft, Shield, CheckSquare, X, AlertCircle
} from 'lucide-react';

export default function Login({ onLoginSuccess, onClose, users, onRegisterUser }) {
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  
  // Login form state
  const [loginRole, setLoginRole] = useState('customer');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Signup Wizard State
  const [signupStep, setSignupStep] = useState(1); // 1, 2, 3
  const [signupRole, setSignupRole] = useState('customer');
  
  // Step 1: Credentials
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPhone, setSignupPhone] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirmPassword, setSignupConfirmPassword] = useState('');
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  
  // Step 2: Context Profile
  // Customer
  const [custName, setCustName] = useState('');
  const [custRegion, setCustRegion] = useState('Central District');
  const [custPayment, setCustPayment] = useState('Wallet');
  
  // Driver
  const [driverName, setDriverName] = useState('');
  const [driverVehicle, setDriverVehicle] = useState('van'); // bike, car, van, truck
  const [driverPlate, setDriverPlate] = useState('');
  const [driverLicense, setDriverLicense] = useState('');
  const [driverNIN, setDriverNIN] = useState('');

  // Group Admin
  const [orgName, setOrgName] = useState('');
  const [cacNumber, setCacNumber] = useState('');
  const [taxId, setTaxId] = useState('');
  const [fleetSize, setFleetSize] = useState('5-10');

  // Corporate Dispatcher
  const [dispEnterprise, setDispEnterprise] = useState('');
  const [dispCode, setDispCode] = useState('');
  const [dispEmployeeId, setDispEmployeeId] = useState('');

  // Step 3: Consent
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [agreeVerification, setAgreeVerification] = useState(false);
  
  const [signupError, setSignupError] = useState('');
  
  // Real-time Validation Errors State
  const [errors, setErrors] = useState({
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    custName: '',
    driverName: '',
    driverPlate: '',
    driverLicense: '',
    driverNIN: '',
    orgName: '',
    cacNumber: '',
    taxId: '',
    dispEnterprise: '',
    dispCode: '',
    dispEmployeeId: '',
  });

  // Password strength meter state
  const [passwordStrength, setPasswordStrength] = useState(0); // 0 (None), 1 (Weak), 2 (Medium), 3 (Strong)

  // Real-time input validation logic
  const validateField = (name, val) => {
    let msg = '';
    
    if (name === 'email') {
      if (!val) {
        msg = 'Email address is required';
      } else {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(val)) {
          msg = 'Please enter a valid email address';
        } else if (users.some(u => u.email.toLowerCase() === val.toLowerCase())) {
          msg = 'An account with this email already exists';
        }
      }
    } else if (name === 'phone') {
      if (!val) {
        msg = 'Phone number is required for SMS OTP authentication';
      } else {
        const cleaned = val.replace(/[\s\-\(\)]/g, '');
        if (cleaned.length < 8) {
          msg = 'Please enter a valid phone number';
        }
      }
    } else if (name === 'password') {
      if (!val) {
        msg = 'Password is required';
      } else if (val.length < 6) {
        msg = 'Password must be at least 6 characters long';
      }
      
      // Calculate password strength
      let strength = 0;
      if (val.length >= 6) {
        strength = 1;
        if (/[a-zA-Z]/.test(val) && /[0-9]/.test(val)) strength = 2;
        if (/[^a-zA-Z0-9]/.test(val)) strength = 3;
      }
      setPasswordStrength(strength);

      // Re-validate password matching
      if (signupConfirmPassword && val !== signupConfirmPassword) {
        setErrors(prev => ({ ...prev, confirmPassword: 'Passwords do not match' }));
      } else if (val === signupConfirmPassword) {
        setErrors(prev => ({ ...prev, confirmPassword: '' }));
      }
    } else if (name === 'confirmPassword') {
      if (val !== signupPassword) {
        msg = 'Passwords do not match';
      }
    } else if (name === 'custName') {
      if (!val) msg = 'Full name is required';
    } else if (name === 'driverName') {
      if (!val) msg = 'Legal name is required for identity validation';
    } else if (name === 'driverPlate') {
      if (!val) msg = 'Vehicle license plate is required';
    } else if (name === 'driverLicense') {
      if (!val) msg = 'Driving license permit code is required';
    } else if (name === 'driverNIN') {
      if (!val) msg = 'National Identification Number (NIN) is required';
    } else if (name === 'orgName') {
      if (!val) msg = 'Organization or Group name is required';
    } else if (name === 'cacNumber') {
      if (!val) msg = 'CAC corporate registry RC number is required';
    } else if (name === 'taxId') {
      if (!val) msg = 'Tax Identification Number (TIN) is required';
    } else if (name === 'dispEnterprise') {
      if (!val) msg = 'Enterprise name assignment is required';
    } else if (name === 'dispCode') {
      if (!val) msg = 'Enterprise registry verification token is required';
    } else if (name === 'dispEmployeeId') {
      if (!val) msg = 'Dispatcher employee code is required';
    }

    setErrors(prev => ({ ...prev, [name]: msg }));
    return msg === '';
  };

  // Quick login helper
  const handleQuickLogin = (role, email) => {
    setLoginRole(role);
    setLoginEmail(email);
    setLoginPassword('password');
    setLoginError('');
    
    // Find user in db
    const user = users.find(u => u.email === email && u.role === role);
    if (user) {
      setTimeout(() => {
        onLoginSuccess(user);
      }, 400);
    } else {
      setLoginError('Quick Login user not found in mock database.');
    }
  };

  // Handle Login submission
  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setLoginError('');

    if (!loginEmail || !loginPassword) {
      setLoginError('Please fill in all fields.');
      return;
    }

    const user = users.find(u => u.email.toLowerCase() === loginEmail.toLowerCase() && u.role === loginRole);
    if (!user) {
      setLoginError(`No active ${loginRole.replace('_', ' ')} account found with this email.`);
      return;
    }

    if (loginPassword !== 'password' && user.password !== loginPassword) {
      setLoginError('Invalid password. (Hint: Use "password" for mock accounts)');
      return;
    }

    // Success
    onLoginSuccess(user);
  };

  // Wizard validation helpers
  const validateStep1 = () => {
    const isEmailValid = validateField('email', signupEmail);
    const isPhoneValid = validateField('phone', signupPhone);
    const isPassValid = validateField('password', signupPassword);
    const isConfirmValid = validateField('confirmPassword', signupConfirmPassword);
    
    if (!isEmailValid || !isPhoneValid || !isPassValid || !isConfirmValid) {
      setSignupError('Please resolve all validation errors before proceeding.');
      return false;
    }
    return true;
  };

  const validateStep2 = () => {
    let isValid = true;
    if (signupRole === 'customer') {
      isValid = validateField('custName', custName);
    } else if (signupRole === 'driver') {
      const vName = validateField('driverName', driverName);
      const vPlate = validateField('driverPlate', driverPlate);
      const vLicense = validateField('driverLicense', driverLicense);
      const vNIN = validateField('driverNIN', driverNIN);
      isValid = vName && vPlate && vLicense && vNIN;
    } else if (signupRole === 'group_admin') {
      const vOrg = validateField('orgName', orgName);
      const vCac = validateField('cacNumber', cacNumber);
      const vTax = validateField('taxId', taxId);
      isValid = vOrg && vCac && vTax;
    } else if (signupRole === 'dispatcher') {
      const vEnt = validateField('dispEnterprise', dispEnterprise);
      const vCode = validateField('dispCode', dispCode);
      const vEmp = validateField('dispEmployeeId', dispEmployeeId);
      isValid = vEnt && vCode && vEmp;
    }

    if (!isValid) {
      setSignupError('Please fill in all context profile details correctly.');
    }
    return isValid;
  };

  // Navigation handlers for Signup steps
  const handleNextStep = () => {
    if (signupStep === 1) {
      if (validateStep1()) {
        setSignupStep(2);
        setSignupError('');
      }
    } else if (signupStep === 2) {
      if (validateStep2()) {
        setSignupStep(3);
        setSignupError('');
      }
    }
  };

  const handlePrevStep = () => {
    if (signupStep > 1) {
      setSignupStep(prev => prev - 1);
      setSignupError('');
    }
  };

  // Handle Signup Final Submit
  const handleSignupSubmit = (e) => {
    e.preventDefault();
    setSignupError('');

    if (!agreeTerms) {
      setSignupError('You must agree to the Terms of Service to proceed.');
      return;
    }
    if (signupRole !== 'customer' && !agreeVerification) {
      setSignupError('You must consent to background credentials checks.');
      return;
    }

    // Create a new user object based on role
    const newUser = {
      id: Math.random().toString(36).substr(2, 9),
      email: signupEmail,
      phone: signupPhone,
      password: signupPassword,
      role: signupRole,
      created_at: new Date().toISOString(),
      is_active: true
    };

    // Include context profiles
    if (signupRole === 'customer') {
      newUser.profile = {
        name: custName,
        region: custRegion,
        payment_pref: custPayment
      };
    } else if (signupRole === 'driver') {
      newUser.profile = {
        name: driverName,
        vehicle_type: driverVehicle,
        license_plate: driverPlate,
        license_number: driverLicense,
        national_id: driverNIN,
        kyc_status: 'Pending Approval',
        current_status: 'offline'
      };
    } else if (signupRole === 'group_admin') {
      newUser.profile = {
        org_name: orgName,
        org_type: 'group',
        cac_number: cacNumber,
        tax_id: taxId,
        fleet_size: fleetSize,
        verification_status: 'pending'
      };
    } else if (signupRole === 'dispatcher') {
      newUser.profile = {
        enterprise_name: dispEnterprise,
        org_type: 'enterprise',
        dispatch_code: dispCode,
        employee_id: dispEmployeeId,
        verification_status: 'approved' // Dispatchers are pre-approved by the enterprise
      };
    }

    // Register user
    onRegisterUser(newUser);

    // Auto log-in new user
    onLoginSuccess(newUser);
  };

  // Render role selector icons
  const getRoleIcon = (role, size = 18) => {
    switch (role) {
      case 'customer': return <User size={size} />;
      case 'driver': return <Truck size={size} />;
      case 'group_admin': return <Users size={size} />;
      case 'dispatcher': return <Building size={size} />;
      case 'admin': return <ShieldCheck size={size} />;
      default: return <User size={size} />;
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        {/* Cancel Button */}
        <button 
          onClick={onClose}
          style={{ 
            position: 'absolute', 
            top: '24px', 
            right: '24px', 
            background: 'none', 
            border: 'none', 
            color: 'var(--text-dim)', 
            cursor: 'pointer',
            padding: '4px',
            borderRadius: '50%',
            transition: 'var(--transition-smooth)'
          }}
          onMouseEnter={(e) => e.currentTarget.style.color = '#fff'}
          onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-dim)'}
          title="Back to Landing Page"
        >
          <X size={20} />
        </button>

        <div className="auth-header">
          <div className="logo-container" style={{ justifyContent: 'center', marginBottom: '16px' }}>
            <span className="logo-glow">⚡</span> LogiSync
          </div>
          <h2 className="auth-title">
            {mode === 'login' ? 'Welcome Back' : 'Create Account'}
          </h2>
          <p className="auth-subtitle">
            {mode === 'login' 
              ? 'Sign in to access your logistics command console.' 
              : 'Register your multi-tier fleet workspace.'}
          </p>
        </div>

        {/* Login / Signup Selector Tabs */}
        <div className="auth-tabs-wrapper">
          <button 
            className={`auth-tab-btn ${mode === 'login' ? 'active' : ''}`}
            onClick={() => { setMode('login'); setSignupStep(1); setLoginError(''); setSignupError(''); }}
          >
            Sign In
          </button>
          <button 
            className={`auth-tab-btn ${mode === 'signup' ? 'active' : ''}`}
            onClick={() => { setMode('signup'); setLoginError(''); setSignupError(''); }}
          >
            Register Workspace
          </button>
        </div>

        {/* SIGN IN MODE */}
        {mode === 'login' && (
          <form className="auth-form" onSubmit={handleLoginSubmit}>
            {loginError && (
              <div style={{ color: 'var(--color-danger)', fontSize: '13px', background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '12px', borderRadius: '8px', display: 'flex', gap: '8px', alignItems: 'center' }}>
                <Shield size={16} /> {loginError}
              </div>
            )}

            {/* Role Select Grid */}
            <div className="form-field">
              <label>Select User Console Role</label>
              <div className="role-cards-grid">
                {['customer', 'driver', 'group_admin', 'dispatcher', 'admin'].map((role) => (
                  <div 
                    key={role}
                    className={`role-select-card ${loginRole === role ? `active ${role}` : ''}`}
                    onClick={() => setLoginRole(role)}
                  >
                    <div className="role-icon-box">
                      {getRoleIcon(role, 20)}
                    </div>
                    <h4>{role.replace('_', ' ')}</h4>
                  </div>
                ))}
              </div>
            </div>

            {/* Email Field */}
            <div className="form-field">
              <label>Email Address</label>
              <div className="input-wrapper">
                <Mail size={16} className="input-icon" />
                <input 
                  type="email" 
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="form-input-element" 
                  placeholder="name@logisync.io"
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="form-field">
              <label>Password</label>
              <div className="input-wrapper">
                <Lock size={16} className="input-icon" />
                <input 
                  type={showLoginPassword ? 'text' : 'password'}
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="form-input-element password-field" 
                  placeholder="••••••••"
                  required
                />
                <button 
                  type="button" 
                  className="password-toggle-btn"
                  onClick={() => setShowLoginPassword(!showLoginPassword)}
                >
                  {showLoginPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ padding: '14px', width: '100%', marginTop: '8px' }}>
              Access Console
            </button>

            {/* Quick Login Section */}
            <div className="quick-login-section">
              <div className="quick-login-title">Quick-Fill Simulated Accounts</div>
              <div className="quick-login-grid">
                <button 
                  type="button" 
                  className="quick-login-btn customer"
                  onClick={() => handleQuickLogin('customer', 'customer@logisync.io')}
                >
                  Customer
                </button>
                <button 
                  type="button" 
                  className="quick-login-btn driver"
                  onClick={() => handleQuickLogin('driver', 'driver@logisync.io')}
                >
                  Driver
                </button>
                <button 
                  type="button" 
                  className="quick-login-btn group_admin"
                  onClick={() => handleQuickLogin('group_admin', 'group_admin@logisync.io')}
                >
                  Group Admin
                </button>
                <button 
                  type="button" 
                  className="quick-login-btn dispatcher"
                  onClick={() => handleQuickLogin('dispatcher', 'dispatcher@logisync.io')}
                >
                  Dispatcher
                </button>
                <button 
                  type="button" 
                  className="quick-login-btn admin"
                  onClick={() => handleQuickLogin('admin', 'admin@logisync.io')}
                >
                  Platform Admin
                </button>
              </div>
            </div>
          </form>
        )}

        {/* SIGN UP WIZARD MODE */}
        {mode === 'signup' && (
          <div>
            {signupError && (
              <div style={{ color: 'var(--color-danger)', fontSize: '13px', background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '12px', borderRadius: '8px', display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '24px' }}>
                <Shield size={16} /> {signupError}
              </div>
            )}

            {/* Wizard progress steps bar */}
            <div className="wizard-progress">
              <div 
                className="wizard-progress-bar" 
                style={{ width: `${(signupStep - 1) * 50}%` }}
              />
              <div className={`wizard-step-node ${signupStep >= 1 ? 'active' : ''} ${signupStep > 1 ? 'completed' : ''}`}>
                <div className="wizard-step-circle">
                  {signupStep > 1 ? <Check size={14} /> : '1'}
                </div>
                <span className="wizard-step-label">Account</span>
              </div>
              <div className={`wizard-step-node ${signupStep >= 2 ? 'active' : ''} ${signupStep > 2 ? 'completed' : ''}`}>
                <div className="wizard-step-circle">
                  {signupStep > 2 ? <Check size={14} /> : '2'}
                </div>
                <span className="wizard-step-label">Profile Info</span>
              </div>
              <div className={`wizard-step-node ${signupStep >= 3 ? 'active' : ''}`}>
                <div className="wizard-step-circle">3</div>
                <span className="wizard-step-label">Verification</span>
              </div>
            </div>

            {/* STEP 1: Account Setup */}
            {signupStep === 1 && (
              <div className="auth-form animate-fade-in">
                <div className="form-field">
                  <label>Select Workspace Role Type</label>
                  <div className="role-cards-grid">
                    {['customer', 'driver', 'group_admin', 'dispatcher'].map((role) => (
                      <div 
                        key={role}
                        className={`role-select-card ${signupRole === role ? `active ${role}` : ''}`}
                        onClick={() => {
                          setSignupRole(role);
                          setSignupError('');
                        }}
                      >
                        <div className="role-icon-box">
                          {getRoleIcon(role, 20)}
                        </div>
                        <h4>{role.replace('_', ' ')}</h4>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="form-field">
                  <label>Email Address</label>
                  <div className="input-wrapper">
                    <Mail size={16} className="input-icon" />
                    <input 
                      type="email" 
                      value={signupEmail}
                      onChange={(e) => {
                        setSignupEmail(e.target.value);
                        validateField('email', e.target.value);
                      }}
                      onBlur={(e) => validateField('email', e.target.value)}
                      className={`form-input-element ${errors.email ? 'invalid' : (signupEmail ? 'valid' : '')}`}
                      placeholder="you@domain.com"
                      required
                    />
                  </div>
                  {errors.email && (
                    <span className="field-error-message">
                      <AlertCircle size={12} style={{ marginRight: '4px' }} />
                      {errors.email}
                    </span>
                  )}
                </div>

                <div className="form-field">
                  <label>Phone Number (for secure SMS OTPs)</label>
                  <div className="input-wrapper">
                    <Phone size={16} className="input-icon" />
                    <input 
                      type="tel" 
                      value={signupPhone}
                      onChange={(e) => {
                        setSignupPhone(e.target.value);
                        validateField('phone', e.target.value);
                      }}
                      onBlur={(e) => validateField('phone', e.target.value)}
                      className={`form-input-element ${errors.phone ? 'invalid' : (signupPhone ? 'valid' : '')}`}
                      placeholder="+234 80 1234 5678"
                      required
                    />
                  </div>
                  {errors.phone && (
                    <span className="field-error-message">
                      <AlertCircle size={12} style={{ marginRight: '4px' }} />
                      {errors.phone}
                    </span>
                  )}
                </div>

                <div className="form-grid">
                  <div className="form-field">
                    <label>Password</label>
                    <div className="input-wrapper">
                      <Lock size={16} className="input-icon" />
                      <input 
                        type={showSignupPassword ? 'text' : 'password'}
                        value={signupPassword}
                        onChange={(e) => {
                          setSignupPassword(e.target.value);
                          validateField('password', e.target.value);
                        }}
                        onBlur={(e) => validateField('password', e.target.value)}
                        className={`form-input-element password-field ${errors.password ? 'invalid' : (signupPassword ? 'valid' : '')}`}
                        placeholder="••••••••"
                        required
                      />
                    </div>
                    {errors.password && (
                      <span className="field-error-message">
                        <AlertCircle size={12} style={{ marginRight: '4px' }} />
                        {errors.password}
                      </span>
                    )}
                  </div>
                  <div className="form-field">
                    <label>Confirm Password</label>
                    <div className="input-wrapper">
                      <Lock size={16} className="input-icon" />
                      <input 
                        type={showSignupPassword ? 'text' : 'password'}
                        value={signupConfirmPassword}
                        onChange={(e) => {
                          setSignupConfirmPassword(e.target.value);
                          validateField('confirmPassword', e.target.value);
                        }}
                        onBlur={(e) => validateField('confirmPassword', e.target.value)}
                        className={`form-input-element password-field ${errors.confirmPassword ? 'invalid' : (signupConfirmPassword && !errors.confirmPassword ? 'valid' : '')}`}
                        placeholder="••••••••"
                        required
                      />
                    </div>
                    {errors.confirmPassword && (
                      <span className="field-error-message">
                        <AlertCircle size={12} style={{ marginRight: '4px' }} />
                        {errors.confirmPassword}
                      </span>
                    )}
                  </div>
                </div>
                
                {/* Password strength indicator */}
                {signupPassword && (
                  <div className="password-strength-container" style={{ background: 'rgba(0,0,0,0.15)', padding: '12px', borderRadius: '10px', border: '1px solid var(--border-light)', marginTop: '4px' }}>
                    <div className="password-strength-label" style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>Password Security:</span>
                      <strong style={{
                        fontSize: '11px',
                        color: passwordStrength === 1 ? 'var(--color-danger)' : passwordStrength === 2 ? 'var(--color-warning)' : 'var(--color-success)'
                      }}>
                        {passwordStrength === 1 ? 'Weak (Min 6 chars)' : passwordStrength === 2 ? 'Medium (Alpha+Numeric)' : 'Strong (Complex)'}
                      </strong>
                    </div>
                    <div className="password-strength-bar" style={{ height: '4px', width: '100%', background: 'rgba(255,255,255,0.05)', borderRadius: '2px', overflow: 'hidden' }}>
                      <div style={{
                        height: '100%',
                        width: `${(passwordStrength / 3) * 100}%`,
                        background: passwordStrength === 1 ? 'var(--color-danger)' : passwordStrength === 2 ? 'var(--color-warning)' : 'var(--color-success)',
                        transition: 'width 0.3s ease'
                      }} />
                    </div>
                  </div>
                )}
                
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '4px' }}>
                  <button 
                    type="button" 
                    className="password-toggle-btn"
                    style={{ position: 'static', gap: '6px', color: 'var(--text-muted)', fontSize: '13px', background: 'none', border: 'none', cursor: 'pointer' }}
                    onClick={() => setShowSignupPassword(!showSignupPassword)}
                  >
                    {showSignupPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                    {showSignupPassword ? 'Hide Passwords' : 'Show Passwords'}
                  </button>
                </div>

                <div className="wizard-controls">
                  <div />
                  <button 
                    type="button" 
                    className="btn btn-primary" 
                    onClick={handleNextStep}
                    disabled={!!errors.email || !!errors.phone || !!errors.password || !!errors.confirmPassword || !signupEmail || !signupPhone || !signupPassword || !signupConfirmPassword}
                  >
                    Next: Context Profile <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: Context Specific Profiles */}
            {signupStep === 2 && (
              <div className="auth-form animate-fade-in">
                
                {/* CUSTOMER CUSTOM FIELDS */}
                {signupRole === 'customer' && (
                  <>
                    <h3 style={{ fontSize: '16px', color: 'var(--color-primary)' }}>Customer Profile Details</h3>
                    <div className="form-field">
                      <label>Full Name</label>
                      <div className="input-wrapper">
                        <User size={16} className="input-icon" />
                        <input 
                          type="text" 
                          value={custName}
                          onChange={(e) => {
                            setCustName(e.target.value);
                            validateField('custName', e.target.value);
                          }}
                          onBlur={(e) => validateField('custName', e.target.value)}
                          className={`form-input-element ${errors.custName ? 'invalid' : (custName ? 'valid' : '')}`}
                          placeholder="John Doe"
                          required
                        />
                      </div>
                      {errors.custName && (
                        <span className="field-error-message">
                          <AlertCircle size={12} style={{ marginRight: '4px' }} />
                          {errors.custName}
                        </span>
                      )}
                    </div>

                    <div className="form-field">
                      <label>Primary Service Area Hub</label>
                      <div className="input-wrapper">
                        <Briefcase size={16} className="input-icon" />
                        <select 
                          value={custRegion}
                          onChange={(e) => setCustRegion(e.target.value)}
                          className="form-select-element"
                        >
                          <option value="Central District">Central District Hub</option>
                          <option value="North Industrial">North Industrial Park</option>
                          <option value="West Logistics Hub">West Logistics Hub</option>
                          <option value="Port Terminal Area">Port Terminal Area</option>
                        </select>
                        <span className="form-select-arrow">▼</span>
                      </div>
                    </div>

                    <div className="form-field">
                      <label>Default Payment Method</label>
                      <div className="input-wrapper">
                        <FileText size={16} className="input-icon" />
                        <select 
                          value={custPayment}
                          onChange={(e) => setCustPayment(e.target.value)}
                          className="form-select-element"
                        >
                          <option value="Wallet">Native Wallet Escrow</option>
                          <option value="Card">Paystack / Flutterwave Gateway</option>
                          <option value="Cash">Cash on Delivery (COD)</option>
                        </select>
                        <span className="form-select-arrow">▼</span>
                      </div>
                    </div>
                  </>
                )}

                {/* DRIVER CUSTOM FIELDS */}
                {signupRole === 'driver' && (
                  <>
                    <h3 style={{ fontSize: '16px', color: 'var(--color-success)' }}>Driver KYC Registry & Vehicle Details</h3>
                    
                    <div className="form-field">
                      <label>Full Legal Name</label>
                      <div className="input-wrapper">
                        <User size={16} className="input-icon" />
                        <input 
                          type="text" 
                          value={driverName}
                          onChange={(e) => {
                            setDriverName(e.target.value);
                            validateField('driverName', e.target.value);
                          }}
                          onBlur={(e) => validateField('driverName', e.target.value)}
                          className={`form-input-element ${errors.driverName ? 'invalid' : (driverName ? 'valid' : '')}`}
                          placeholder="Timothy Driver"
                          required
                        />
                      </div>
                      {errors.driverName && (
                        <span className="field-error-message">
                          <AlertCircle size={12} style={{ marginRight: '4px' }} />
                          {errors.driverName}
                        </span>
                      )}
                    </div>

                    <div className="form-grid">
                      <div className="form-field">
                        <label>Vehicle Type</label>
                        <div className="input-wrapper">
                          <Truck size={16} className="input-icon" />
                          <select 
                            value={driverVehicle}
                            onChange={(e) => setDriverVehicle(e.target.value)}
                            className="form-select-element"
                          >
                            <option value="bike">Motorcycle (Fast Courier)</option>
                            <option value="car">Sedan (Light Hauls)</option>
                            <option value="van">Cargo Van (Medium Cargo)</option>
                            <option value="truck">Semi-Truck (Heavy Corporate)</option>
                          </select>
                          <span className="form-select-arrow">▼</span>
                        </div>
                      </div>

                      <div className="form-field">
                        <label>Vehicle License Plate</label>
                        <div className="input-wrapper">
                          <Briefcase size={16} className="input-icon" />
                          <input 
                            type="text" 
                            value={driverPlate}
                            onChange={(e) => {
                              setDriverPlate(e.target.value);
                              validateField('driverPlate', e.target.value);
                            }}
                            onBlur={(e) => validateField('driverPlate', e.target.value)}
                            className={`form-input-element ${errors.driverPlate ? 'invalid' : (driverPlate ? 'valid' : '')}`}
                            placeholder="LND-192-YY"
                            required
                          />
                        </div>
                        {errors.driverPlate && (
                          <span className="field-error-message">
                            <AlertCircle size={12} style={{ marginRight: '4px' }} />
                            {errors.driverPlate}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="form-field">
                      <label>Driving License Permit Number</label>
                      <div className="input-wrapper">
                        <FileText size={16} className="input-icon" />
                        <input 
                          type="text" 
                          value={driverLicense}
                          onChange={(e) => {
                            setDriverLicense(e.target.value);
                            validateField('driverLicense', e.target.value);
                          }}
                          onBlur={(e) => validateField('driverLicense', e.target.value)}
                          className={`form-input-element ${errors.driverLicense ? 'invalid' : (driverLicense ? 'valid' : '')}`}
                          placeholder="DL-92049182390"
                          required
                        />
                      </div>
                      {errors.driverLicense && (
                        <span className="field-error-message">
                          <AlertCircle size={12} style={{ marginRight: '4px' }} />
                          {errors.driverLicense}
                        </span>
                      )}
                    </div>

                    <div className="form-field">
                      <label>National ID / NIN Identification</label>
                      <div className="input-wrapper">
                        <ShieldCheck size={16} className="input-icon" />
                        <input 
                          type="text" 
                          value={driverNIN}
                          onChange={(e) => {
                            setDriverNIN(e.target.value);
                            validateField('driverNIN', e.target.value);
                          }}
                          onBlur={(e) => validateField('driverNIN', e.target.value)}
                          className={`form-input-element ${errors.driverNIN ? 'invalid' : (driverNIN ? 'valid' : '')}`}
                          placeholder="NIN-840192839401"
                          required
                        />
                      </div>
                      {errors.driverNIN && (
                        <span className="field-error-message">
                          <AlertCircle size={12} style={{ marginRight: '4px' }} />
                          {errors.driverNIN}
                        </span>
                      )}
                    </div>
                  </>
                )}

                {/* GROUP ADMIN CUSTOM FIELDS */}
                {signupRole === 'group_admin' && (
                  <>
                    <h3 style={{ fontSize: '16px', color: 'var(--color-secondary)' }}>Group Fleet Registry</h3>
                    
                    <div className="form-field">
                      <label>Organization / Group Name</label>
                      <div className="input-wrapper">
                        <Users size={16} className="input-icon" />
                        <input 
                          type="text" 
                          value={orgName}
                          onChange={(e) => {
                            setOrgName(e.target.value);
                            validateField('orgName', e.target.value);
                          }}
                          onBlur={(e) => validateField('orgName', e.target.value)}
                          className={`form-input-element ${errors.orgName ? 'invalid' : (orgName ? 'valid' : '')}`}
                          placeholder="Apex Deliveries Alliance"
                          required
                        />
                      </div>
                      {errors.orgName && (
                        <span className="field-error-message">
                          <AlertCircle size={12} style={{ marginRight: '4px' }} />
                          {errors.orgName}
                        </span>
                      )}
                    </div>

                    <div className="form-field">
                      <label>CAC Corporate Registry Number</label>
                      <div className="input-wrapper">
                        <Briefcase size={16} className="input-icon" />
                        <input 
                          type="text" 
                          value={cacNumber}
                          onChange={(e) => {
                            setCacNumber(e.target.value);
                            validateField('cacNumber', e.target.value);
                          }}
                          onBlur={(e) => validateField('cacNumber', e.target.value)}
                          className={`form-input-element ${errors.cacNumber ? 'invalid' : (cacNumber ? 'valid' : '')}`}
                          placeholder="RC-1092834"
                          required
                        />
                      </div>
                      {errors.cacNumber && (
                        <span className="field-error-message">
                          <AlertCircle size={12} style={{ marginRight: '4px' }} />
                          {errors.cacNumber}
                        </span>
                      )}
                    </div>

                    <div className="form-grid">
                      <div className="form-field">
                        <label>Business Tax ID / TIN</label>
                        <div className="input-wrapper">
                          <FileText size={16} className="input-icon" />
                          <input 
                            type="text" 
                            value={taxId}
                            onChange={(e) => {
                              setTaxId(e.target.value);
                              validateField('taxId', e.target.value);
                            }}
                            onBlur={(e) => validateField('taxId', e.target.value)}
                            className={`form-input-element ${errors.taxId ? 'invalid' : (taxId ? 'valid' : '')}`}
                            placeholder="TIN-9283910"
                            required
                          />
                        </div>
                        {errors.taxId && (
                          <span className="field-error-message">
                            <AlertCircle size={12} style={{ marginRight: '4px' }} />
                            {errors.taxId}
                          </span>
                        )}
                      </div>

                      <div className="form-field">
                        <label>Initial Fleet Size</label>
                        <div className="input-wrapper">
                          <Truck size={16} className="input-icon" />
                          <select 
                            value={fleetSize}
                            onChange={(e) => setFleetSize(e.target.value)}
                            className="form-select-element"
                          >
                            <option value="1-5">1 - 5 Operators</option>
                            <option value="5-10">5 - 10 Operators</option>
                            <option value="10-50">10 - 50 Operators</option>
                            <option value="50+">50+ Large Enterprise</option>
                          </select>
                          <span className="form-select-arrow">▼</span>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {/* CORPORATE DISPATCHER CUSTOM FIELDS */}
                {signupRole === 'dispatcher' && (
                  <>
                    <h3 style={{ fontSize: '16px', color: 'var(--color-warning)' }}>Enterprise Dispatcher Credentials</h3>
                    
                    <div className="form-field">
                      <label>Affiliated Enterprise Entity</label>
                      <div className="input-wrapper">
                        <Building size={16} className="input-icon" />
                        <input 
                          type="text" 
                          value={dispEnterprise}
                          onChange={(e) => {
                            setDispEnterprise(e.target.value);
                            validateField('dispEnterprise', e.target.value);
                          }}
                          onBlur={(e) => validateField('dispEnterprise', e.target.value)}
                          className={`form-input-element ${errors.dispEnterprise ? 'invalid' : (dispEnterprise ? 'valid' : '')}`}
                          placeholder="Global LogiCorp SA"
                          required
                        />
                      </div>
                      {errors.dispEnterprise && (
                        <span className="field-error-message">
                          <AlertCircle size={12} style={{ marginRight: '4px' }} />
                          {errors.dispEnterprise}
                        </span>
                      )}
                    </div>

                    <div className="form-field">
                      <label>Corporate Registry Code (Auth Token)</label>
                      <div className="input-wrapper">
                        <Lock size={16} className="input-icon" />
                        <input 
                          type="text" 
                          value={dispCode}
                          onChange={(e) => {
                            setDispCode(e.target.value);
                            validateField('dispCode', e.target.value);
                          }}
                          onBlur={(e) => validateField('dispCode', e.target.value)}
                          className={`form-input-element ${errors.dispCode ? 'invalid' : (dispCode ? 'valid' : '')}`}
                          placeholder="ent_token_90219"
                          required
                        />
                      </div>
                      {errors.dispCode && (
                        <span className="field-error-message">
                          <AlertCircle size={12} style={{ marginRight: '4px' }} />
                          {errors.dispCode}
                        </span>
                      )}
                    </div>

                    <div className="form-field">
                      <label>Employee / Dispatcher Identification Number</label>
                      <div className="input-wrapper">
                        <Briefcase size={16} className="input-icon" />
                        <input 
                          type="text" 
                          value={dispEmployeeId}
                          onChange={(e) => {
                            setDispEmployeeId(e.target.value);
                            validateField('dispEmployeeId', e.target.value);
                          }}
                          onBlur={(e) => validateField('dispEmployeeId', e.target.value)}
                          className={`form-input-element ${errors.dispEmployeeId ? 'invalid' : (dispEmployeeId ? 'valid' : '')}`}
                          placeholder="EMP-DISP-992A"
                          required
                        />
                      </div>
                      {errors.dispEmployeeId && (
                        <span className="field-error-message">
                          <AlertCircle size={12} style={{ marginRight: '4px' }} />
                          {errors.dispEmployeeId}
                        </span>
                      )}
                    </div>
                  </>
                )}

                <div className="wizard-controls">
                  <button type="button" className="btn btn-secondary" onClick={handlePrevStep}>
                    <ArrowLeft size={16} /> Back: Account
                  </button>
                  <button 
                    type="button" 
                    className="btn btn-primary" 
                    onClick={handleNextStep}
                    disabled={
                      signupRole === 'customer' ? !custName || !!errors.custName :
                      signupRole === 'driver' ? !driverName || !driverPlate || !driverLicense || !driverNIN || !!errors.driverName || !!errors.driverPlate || !!errors.driverLicense || !!errors.driverNIN :
                      signupRole === 'group_admin' ? !orgName || !cacNumber || !taxId || !!errors.orgName || !!errors.cacNumber || !!errors.taxId :
                      signupRole === 'dispatcher' ? !dispEnterprise || !dispCode || !dispEmployeeId || !!errors.dispEnterprise || !!errors.dispCode || !!errors.dispEmployeeId :
                      true
                    }
                  >
                    Next: Verification <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: Review, Consent & Submit */}
            {signupStep === 3 && (
              <form className="auth-form" onSubmit={handleSignupSubmit}>
                <h3 style={{ fontSize: '16px', color: 'var(--color-secondary)' }}>Review Workspace Information</h3>
                
                {/* Summary Box */}
                <div className="review-summary-box">
                  <div className="review-item">
                    <span className="review-label">Selected Role</span>
                    <span className="review-value" style={{ textTransform: 'uppercase', color: 'var(--color-primary)' }}>{signupRole.replace('_', ' ')}</span>
                  </div>
                  <div className="review-item">
                    <span className="review-label">Account Email</span>
                    <span className="review-value">{signupEmail}</span>
                  </div>
                  <div className="review-item">
                    <span className="review-label">SMS Contact Vector</span>
                    <span className="review-value">{signupPhone}</span>
                  </div>

                  {signupRole === 'customer' && (
                    <>
                      <div className="review-item">
                        <span className="review-label">Full Name</span>
                        <span className="review-value">{custName}</span>
                      </div>
                      <div className="review-item">
                        <span className="review-label">Default Region</span>
                        <span className="review-value">{custRegion}</span>
                      </div>
                      <div className="review-item">
                        <span className="review-label">Payment Preference</span>
                        <span className="review-value">{custPayment}</span>
                      </div>
                    </>
                  )}

                  {signupRole === 'driver' && (
                    <>
                      <div className="review-item">
                        <span className="review-label">Full Name</span>
                        <span className="review-value">{driverName}</span>
                      </div>
                      <div className="review-item">
                        <span className="review-label">Vehicle Context</span>
                        <span className="review-value">{driverVehicle.toUpperCase()} ({driverPlate})</span>
                      </div>
                      <div className="review-item">
                        <span className="review-label">License Permit</span>
                        <span className="review-value">{driverLicense.slice(0, 8)}...</span>
                      </div>
                      <div className="review-item">
                        <span className="review-label">NIN National ID</span>
                        <span className="review-value">{driverNIN.slice(0, 8)}...</span>
                      </div>
                    </>
                  )}

                  {signupRole === 'group_admin' && (
                    <>
                      <div className="review-item">
                        <span className="review-label">Organization</span>
                        <span className="review-value">{orgName}</span>
                      </div>
                      <div className="review-item">
                        <span className="review-label">CAC Corporate Registry</span>
                        <span className="review-value">{cacNumber}</span>
                      </div>
                      <div className="review-item">
                        <span className="review-label">Tax ID TIN</span>
                        <span className="review-value">{taxId}</span>
                      </div>
                    </>
                  )}

                  {signupRole === 'dispatcher' && (
                    <>
                      <div className="review-item">
                        <span className="review-label">Corporate Enterprise</span>
                        <span className="review-value">{dispEnterprise}</span>
                      </div>
                      <div className="review-item">
                        <span className="review-label">Dispatcher Employee ID</span>
                        <span className="review-value">{dispEmployeeId}</span>
                      </div>
                    </>
                  )}
                </div>

                {/* Consent Checkboxes */}
                <div className="consent-container">
                  <label className="checkbox-label">
                    <input 
                      type="checkbox" 
                      checked={agreeTerms}
                      onChange={(e) => setAgreeTerms(e.target.checked)}
                      required
                    />
                    <span>I understand and agree to the <strong>LogiSync Double-Entry Escrow Terms</strong> and authorize electronic settlement holds upon ordering.</span>
                  </label>

                  {signupRole !== 'customer' && (
                    <label className="checkbox-label">
                      <input 
                        type="checkbox" 
                        checked={agreeVerification}
                        onChange={(e) => setAgreeVerification(e.target.checked)}
                        required
                      />
                      <span>I authorize the verification of license credentials, national IDs, and CAC tax records via the <strong>Platform Super-Admin approval gates</strong>.</span>
                    </label>
                  )}
                </div>

                {signupRole !== 'customer' && (
                  <div className="glass-card" style={{ border: '1px solid rgba(245,158,11,0.2)', background: 'rgba(245,158,11,0.02)', padding: '14px', borderRadius: '10px', fontSize: '12px', display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <ShieldCheck size={28} style={{ color: 'var(--color-warning)', flexShrink: 0 }} />
                    <span style={{ color: 'var(--text-muted)' }}>
                      <strong>KYC Verification Gate:</strong> Drivers, Group Admins, and Dispatchers must clear verification. Your dashboard status will remain <strong>PENDING</strong> until approved by a Platform Super-Admin.
                    </span>
                  </div>
                )}

                <div className="wizard-controls">
                  <button type="button" className="btn btn-secondary" onClick={handlePrevStep}>
                    <ArrowLeft size={16} /> Back: Profile
                  </button>
                  <button type="submit" className="btn btn-success">
                    <CheckSquare size={16} /> Initialize Workspace
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
