import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Shield, ShieldAlert, LogIn, Lock, Mail } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('admin@olms.com');
  const [password, setPassword] = useState('Password@123');
  const [error, setError] = useState('');
  const { login, isSecureMode, toggleSecurityMode } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--bg-dark)',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Background decoration */}
      <div style={{
        position: 'absolute', top: '-10%', left: '-10%', width: '40%', height: '40%',
        background: 'radial-gradient(circle, rgba(139,92,246,0.1) 0%, transparent 70%)',
        filter: 'blur(40px)', zIndex: 0
      }} />
      <div style={{
        position: 'absolute', bottom: '-10%', right: '-10%', width: '40%', height: '40%',
        background: 'radial-gradient(circle, rgba(6,182,212,0.1) 0%, transparent 70%)',
        filter: 'blur(40px)', zIndex: 0
      }} />

      <div className="glass-card" style={{ width: '100%', maxWidth: '420px', zIndex: 1, padding: '2.5rem' }}>
        <div className="text-center mb-8">
          <h1 className="text-gradient mb-2" style={{ fontSize: '2.5rem', fontWeight: 800 }}>OLMS</h1>
          <p className="text-muted">Security Demonstration Platform</p>
        </div>

        {error && (
          <div className="mb-4 p-4 rounded" style={{ 
            background: 'rgba(239, 68, 68, 0.1)', 
            border: '1px solid rgba(239, 68, 68, 0.3)',
            color: '#fca5a5',
            fontSize: '0.9rem',
            display: 'flex', alignItems: 'center', gap: '0.5rem'
          }}>
            <ShieldAlert size={18} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="form-label">Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="email"
                className="form-input"
                style={{ paddingLeft: '2.5rem' }}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>
          <div>
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="password"
                className="form-input"
                style={{ paddingLeft: '2.5rem' }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="p-4 mt-2 rounded" style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border-subtle)' }}>
            <div className="flex items-center justify-between">
              <span className="text-muted" style={{ fontSize: '0.9rem', fontWeight: 600 }}>Security Mode</span>
              <button 
                type="button" 
                onClick={toggleSecurityMode}
                style={{
                  background: isSecureMode ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                  color: isSecureMode ? '#6ee7b7' : '#fca5a5',
                  border: `1px solid ${isSecureMode ? 'rgba(16, 185, 129, 0.5)' : 'rgba(239, 68, 68, 0.5)'}`,
                  padding: '0.4rem 1rem',
                  borderRadius: '20px',
                  display: 'flex', alignItems: 'center', gap: '0.5rem',
                  cursor: 'pointer',
                  fontWeight: 'bold', fontSize: '0.8rem',
                  transition: 'all 0.3s'
                }}
              >
                {isSecureMode ? <Shield size={14} /> : <ShieldAlert size={14} />}
                {isSecureMode ? 'SECURE' : 'VULNERABLE'}
              </button>
            </div>
            <p style={{ fontSize: '0.75rem', marginTop: '0.75rem', color: 'var(--text-muted)' }}>
              {isSecureMode 
                ? 'JWT Auth + bcrypt + Rate Limiting active. Passwords are securely hashed.' 
                : 'No bcrypt, weak signing, prone to brute force. Hardcoded credentials active.'}
            </p>
          </div>

          <button type="submit" className="btn btn-primary w-full mt-4" style={{ height: '3rem', fontSize: '1rem' }}>
            <LogIn size={20} /> Access System
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-muted" style={{ fontSize: '0.8rem' }}>
            Demo Accounts:<br/>
            admin@olms.com | librarian@olms.com<br/>
            student@olms.com | victim@olms.com<br/>
            Password: Password@123
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
