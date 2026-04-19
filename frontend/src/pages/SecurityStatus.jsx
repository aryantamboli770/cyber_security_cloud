import React from 'react';
import { ShieldCheck, Lock, Activity, Server, Database, Globe } from 'lucide-react';

const SecurityStatus = () => {
  return (
    <div className="fade-in">
      <div className="flex items-center gap-3 mb-6">
        <ShieldCheck size={28} className="text-success" />
        <h2 className="text-gradient m-0" style={{ fontSize: '2rem' }}>Security Posture</h2>
      </div>

      <div className="glass-card p-6 mb-8 border-success" style={{ borderLeft: '4px solid var(--accent-success)' }}>
        <h4 className="text-white mb-2">Overall Status: Secure</h4>
        <p className="text-muted m-0">All systems are operating within normal security parameters. No active threats detected.</p>
      </div>

      <h3 className="text-white mb-4">Active Defenses</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        <div className="glass-card p-5 flex items-start gap-4">
          <div className="p-3 rounded-full" style={{ background: 'rgba(139, 92, 246, 0.2)', color: 'var(--accent-primary)' }}>
            <Globe size={24} />
          </div>
          <div>
            <h5 className="text-white mb-1">AWS WAF (Web Application Firewall)</h5>
            <p className="text-muted text-sm m-0">Filtering malicious web traffic, blocking SQLi and XSS payloads at the edge.</p>
          </div>
        </div>

        <div className="glass-card p-5 flex items-start gap-4">
          <div className="p-3 rounded-full" style={{ background: 'rgba(6, 182, 212, 0.2)', color: 'var(--accent-secondary)' }}>
            <Lock size={24} />
          </div>
          <div>
            <h5 className="text-white mb-1">JWT & Role-Based Access</h5>
            <p className="text-muted text-sm m-0">Cryptographically signed tokens verifying identity and enforcing strict role boundaries.</p>
          </div>
        </div>

        <div className="glass-card p-5 flex items-start gap-4">
          <div className="p-3 rounded-full" style={{ background: 'rgba(245, 158, 11, 0.2)', color: 'var(--accent-warning)' }}>
            <Activity size={24} />
          </div>
          <div>
            <h5 className="text-white mb-1">Rate Limiting</h5>
            <p className="text-muted text-sm m-0">Restricting API calls to prevent Denial of Service (DoS) and Brute Force attacks.</p>
          </div>
        </div>

        <div className="glass-card p-5 flex items-start gap-4">
          <div className="p-3 rounded-full" style={{ background: 'rgba(16, 185, 129, 0.2)', color: 'var(--accent-success)' }}>
            <Database size={24} />
          </div>
          <div>
            <h5 className="text-white mb-1">NoSQL Injection Sanitization</h5>
            <p className="text-muted text-sm m-0">Input validation and query sanitization protecting the MongoDB cluster.</p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default SecurityStatus;
