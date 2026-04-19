import React, { useState } from 'react';
import axios from 'axios';
import { 
  Shield, 
  ShieldAlert, 
  Terminal, 
  Code, 
  Zap, 
  AlertCircle,
  Database,
  Lock,
  Activity,
  History,
  ShieldCheck,
  UserCheck
} from 'lucide-react';

const BASE = 'http://localhost:5000/api';

const THREATS = [
  {
    id: 'spoofing',
    letter: 'S',
    icon: <UserCheck size={20}/>,
    color: 'var(--accent-danger)',
    name: 'Spoofing',
    subtitle: 'Credential Stuffing / Weak Auth',
    description: 'Vulnerable endpoint stores passwords in plain text and uses a weak JWT secret with no expiry.',
    vulnEndpoint: 'POST /api/vulnerable/login',
    secureEndpoint: 'POST /api/secure/login',
    fix: 'bcryptjs (rounds=12) + JWT expiry (15min) + MFA simulation',
    attackFn: () => axios.post(`${BASE}/vulnerable/login`, { email: 'victim@olms.com', password: 'Password@123' }),
    defenseFn: () => axios.post(`${BASE}/secure/login`, { email: 'victim@olms.com', password: 'Password@123' }),
  },
  {
    id: 'tampering',
    letter: 'T',
    icon: <History size={20}/>,
    color: 'var(--accent-warning)',
    name: 'Tampering',
    subtitle: 'Data Manipulation / No Validation',
    description: 'Vulnerable borrow endpoint accepts any due date including dates far in the future with no validation.',
    vulnEndpoint: 'PUT /api/vulnerable/borrow/:id',
    secureEndpoint: 'PUT /api/secure/borrow/:id',
    fix: 'express-validator, date range check (max 30 days), integrity hash',
    attackFn: () => axios.put(`${BASE}/vulnerable/borrow/000000000000000000000001`, { dueDate: '2099-12-31' }),
    defenseFn: () => axios.put(`${BASE}/secure/borrow/000000000000000000000001`, { dueDate: '2099-12-31' }, { headers: { Authorization: `Bearer ${localStorage.getItem('token') || 'invalid'}` } }),
  },
  {
    id: 'repudiation',
    letter: 'R',
    icon: <Shield size={20}/>,
    color: 'var(--text-muted)',
    name: 'Repudiation',
    subtitle: 'No Audit Trail',
    description: 'Vulnerable routes have zero logging. An attacker can perform actions and deny them — no forensic trace.',
    vulnEndpoint: 'POST /api/vulnerable/login (no logs)',
    secureEndpoint: 'POST /api/secure/login (Winston + MongoDB)',
    fix: 'Winston audit logger + AuditLog MongoDB collection on every secure action',
    attackFn: () => axios.post(`${BASE}/vulnerable/login`, { email: 'victim@olms.com', password: 'Password@123' }),
    defenseFn: () => axios.post(`${BASE}/secure/login`, { email: 'student@olms.com', password: 'Stu@789' }),
  },
  {
    id: 'info-disclosure',
    letter: 'I',
    icon: <Database size={20}/>,
    color: 'var(--accent-secondary)',
    name: 'Info Disclosure',
    subtitle: 'NoSQL Injection / Verbose Errors',
    description: 'Vulnerable search passes raw body to MongoDB. Injecting {"$gt":""} dumps all user hashes.',
    vulnEndpoint: 'POST /api/vulnerable/search',
    secureEndpoint: 'POST /api/secure/search',
    fix: 'express-mongo-sanitize strips $ and . keys, xss-clean, generic error messages',
    attackFn: () => axios.post(`${BASE}/vulnerable/search`, { query: { email: { $gt: '' } } }),
    defenseFn: () => axios.post(`${BASE}/secure/search`, { query: { email: { $gt: '' } } }, { headers: { Authorization: `Bearer ${localStorage.getItem('token') || 'invalid'}` } }),
  },
  {
    id: 'dos',
    letter: 'D',
    icon: <Activity size={20}/>,
    color: 'var(--accent-primary)',
    name: 'Denial of Service',
    subtitle: 'Rate-Limit Flood',
    description: 'Vulnerable endpoint has no rate limiting. An attacker can flood it causing resource exhaustion.',
    vulnEndpoint: 'POST /api/vulnerable/login (no rate limit)',
    secureEndpoint: 'POST /api/secure/login (100 req/15min)',
    fix: 'express-rate-limit (100 req / 15 min), 10 KB body limit, 429 response',
    attackFn: async () => {
      const results = await Promise.allSettled(Array.from({ length: 5 }, () => axios.post(`${BASE}/vulnerable/login`, { email: 'x', password: 'y' })));
      const statuses = results.map(r => r.status === 'fulfilled' ? r.value.status : r.reason?.response?.status || 0);
      return { data: { message: `5 requests sent. Statuses: ${statuses.join(', ')}` } };
    },
    defenseFn: async () => {
      const results = await Promise.allSettled(Array.from({ length: 5 }, () => axios.post(`${BASE}/secure/login`, { email: 'x', password: 'y' })));
      const statuses = results.map(r => r.status === 'fulfilled' ? r.value.status : r.reason?.response?.status || 0);
      const blocked = statuses.filter(s => s === 429).length;
      return { data: { message: `5 requests sent. ${blocked} blocked with 429 Too Many Requests.`, statuses } };
    },
  },
  {
    id: 'elevation',
    letter: 'E',
    icon: <ShieldCheck size={20}/>,
    color: 'var(--accent-success)',
    name: 'Privilege Elevation',
    subtitle: 'RBAC Bypass',
    description: 'Vulnerable admin route has NO role-verification. Any unauthenticated request can access admin data.',
    vulnEndpoint: 'GET /api/vulnerable/admin/users',
    secureEndpoint: 'GET /api/secure/admin/users',
    fix: 'protect() JWT middleware + verifyRole(["admin"]) RBAC on every admin route',
    attackFn: () => axios.get(`${BASE}/vulnerable/admin/users`),
    defenseFn: () => axios.get(`${BASE}/secure/admin/users`, { headers: { Authorization: `Bearer ${localStorage.getItem('token') || 'invalid'}` } }),
  },
];

const SecurityDemo = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState({});

  const handleRun = async (threat, isAttack) => {
    const type = isAttack ? 'attack' : 'defense';
    const key = `${threat.id}-${type}`;
    setLoading(prev => ({ ...prev, [key]: true }));

    try {
      const res = isAttack ? await threat.attackFn() : await threat.defenseFn();
      setLogs(prev => [{
        id: Date.now(),
        time: new Date().toLocaleTimeString(),
        threat: threat.name,
        type,
        message: `${res.status || 200} OK`,
        data: JSON.stringify(res.data, null, 2),
      }, ...prev].slice(0, 10));
    } catch (err) {
      const status = err.response?.status;
      setLogs(prev => [{
        id: Date.now(),
        time: new Date().toLocaleTimeString(),
        threat: threat.name,
        type,
        message: `${status || 'ERR'} Blocked`,
        data: JSON.stringify(err.response?.data || err.message, null, 2),
      }, ...prev].slice(0, 10));
    } finally {
      setLoading(prev => ({ ...prev, [key]: false }));
    }
  };

  return (
    <div className="fade-in">
      <div className="text-center mb-10">
        <h1 className="text-gradient" style={{ fontSize: '2.5rem', fontWeight: 800 }}>⚔️ STRIDE Threat Model</h1>
        <p className="text-muted mx-auto" style={{ maxWidth: '700px' }}>
          Interactive demonstration of security categories. Click <span className="text-danger">Attack</span> to exploit vulnerabilities,
          then click <span className="text-success">Defend</span> to see secure implementations block the threat.
        </p>
      </div>

      <div className="dashboard-main-grid">
        {/* Left: Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {THREATS.map(t => (
            <div key={t.id} className="glass-card flex flex-col" style={{ borderColor: t.color + '44' }}>
              <div className="flex items-start gap-3 mb-4">
                <div className="p-2 rounded-lg" style={{ backgroundColor: t.color + '22', color: t.color }}>
                  {t.icon}
                </div>
                <div>
                  <h4 className="text-white m-0" style={{ fontSize: '1.1rem' }}>{t.name}</h4>
                  <div className="text-xs" style={{ color: t.color }}>{t.subtitle}</div>
                </div>
              </div>

              <p className="text-muted text-sm mb-4" style={{ lineHeight: 1.5 }}>{t.description}</p>

              <div className="flex flex-col gap-1 mb-4">
                <div className="flex items-center gap-2 text-[0.7rem]">
                  <span className="badge badge-red" style={{ scale: '0.8', transformOrigin: 'left' }}>VULN</span>
                  <code className="text-danger">{t.vulnEndpoint}</code>
                </div>
                <div className="flex items-center gap-2 text-[0.7rem]">
                  <span className="badge badge-green" style={{ scale: '0.8', transformOrigin: 'left' }}>FIX</span>
                  <code className="text-success">{t.secureEndpoint}</code>
                </div>
              </div>

              <div className="mt-auto flex gap-2 pt-4 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                <button 
                  className="btn flex-1 py-2 text-xs" 
                  style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#fca5a5', border: '1px solid rgba(239, 68, 68, 0.3)' }}
                  onClick={() => handleRun(t, true)}
                  disabled={loading[`${t.id}-attack`]}
                >
                  {loading[`${t.id}-attack`] ? '...' : 'Launch Attack'}
                </button>
                <button 
                  className="btn flex-1 py-2 text-xs" 
                  style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#6ee7b7', border: '1px solid rgba(16, 185, 129, 0.3)' }}
                  onClick={() => handleRun(t, false)}
                  disabled={loading[`${t.id}-defense`]}
                >
                  {loading[`${t.id}-defense`] ? '...' : 'Test Defense'}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Right: Console */}
        <div style={{ position: 'sticky', top: '2rem' }}>
          <div className="glass-card flex-1 flex flex-col p-0">
            <div className="p-4 border-b flex justify-between items-center" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="flex items-center gap-2 text-primary font-bold text-sm">
                <Terminal size={16} /> LIVE RESPONSE CONSOLE
              </div>
              {logs.length > 0 && (
                <button className="text-xs text-muted hover:text-white" onClick={() => setLogs([])}>Clear</button>
              )}
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4" style={{ background: 'rgba(0,0,0,0.2)' }}>
              {logs.length === 0 ? (
                <div className="text-center mt-20 opacity-30">
                  <Terminal size={48} className="mx-auto mb-2" />
                  <p className="text-sm">Waiting for triggers...</p>
                </div>
              ) : (
                logs.map(log => (
                  <div key={log.id} className="fade-in font-mono text-xs">
                    <div className="flex justify-between items-center mb-1">
                      <span className={log.type === 'attack' ? 'text-danger' : 'text-success'}>
                        [{log.type.toUpperCase()}] {log.threat}
                      </span>
                      <span className="text-[10px] text-muted">{log.time}</span>
                    </div>
                    <div className="text-info mb-1">{log.message}</div>
                    <div className="p-2 rounded bg-black text-muted whitespace-pre-wrap border border-white/5 max-h-[150px] overflow-y-auto">
                      {log.data}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SecurityDemo;
