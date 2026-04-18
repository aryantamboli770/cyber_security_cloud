import React, { useState } from 'react';
import axios from 'axios';

const BASE = 'http://localhost:5000/api';

// ─── STRIDE threat definitions ─────────────────────────────────────────────
const THREATS = [
  {
    id: 'spoofing',
    letter: 'S',
    color: 'danger',
    name: 'Spoofing',
    subtitle: 'Credential Stuffing / Weak Auth',
    description:
      'Vulnerable endpoint stores passwords in plain text and uses a weak JWT secret with no expiry. ' +
      'An attacker can guess or brute-force credentials and receive a never-expiring token.',
    vulnEndpoint: 'POST /api/vulnerable/login',
    secureEndpoint: 'POST /api/secure/login',
    fix: 'bcryptjs (rounds=12) + JWT expiry (15min) + MFA OTP simulation',
    attackFn: () =>
      axios.post(`${BASE}/vulnerable/login`, {
        email: 'victim@olms.com',
        password: 'Password@123',
      }),
    defenseFn: () =>
      axios.post(`${BASE}/secure/login`, {
        email: 'victim@olms.com',
        password: 'Password@123',
      }),
  },
  {
    id: 'tampering',
    letter: 'T',
    color: 'warning',
    name: 'Tampering',
    subtitle: 'Data Manipulation / No Validation',
    description:
      'Vulnerable borrow endpoint accepts any due date including dates far in the future ' +
      'with no validation, no auth and no integrity seal on the record.',
    vulnEndpoint: 'PUT /api/vulnerable/borrow/:id',
    secureEndpoint: 'PUT /api/secure/borrow/:id',
    fix: 'express-validator, date range check (max 30 days), HMAC integrity hash stored in DB',
    attackFn: () =>
      axios.put(`${BASE}/vulnerable/borrow/000000000000000000000001`, {
        dueDate: '2099-12-31',
      }),
    defenseFn: () =>
      axios.put(
        `${BASE}/secure/borrow/000000000000000000000001`,
        { dueDate: '2099-12-31' },
        { headers: { Authorization: `Bearer ${localStorage.getItem('token') || 'invalid'}` } }
      ),
  },
  {
    id: 'repudiation',
    letter: 'R',
    color: 'secondary',
    name: 'Repudiation',
    subtitle: 'No Audit Trail',
    description:
      'Vulnerable routes have zero logging. An attacker can perform actions and deny them — ' +
      'there is no Winston log, no DB record, and no forensic trace.',
    vulnEndpoint: 'POST /api/vulnerable/login (no logging)',
    secureEndpoint: 'POST /api/secure/login (Winston + MongoDB)',
    fix: 'Winston audit logger + AuditLog MongoDB collection on every secure action',
    attackFn: () =>
      axios.post(`${BASE}/vulnerable/login`, {
        email: 'victim@olms.com',
        password: 'Password@123',
      }),
    defenseFn: () =>
      axios.post(`${BASE}/secure/login`, {
        email: 'student@olms.com',
        password: 'Stu@789',
      }),
  },
  {
    id: 'info-disclosure',
    letter: 'I',
    color: 'info',
    name: 'Information Disclosure',
    subtitle: 'NoSQL Injection / Verbose Errors',
    description:
      'Vulnerable search passes the raw request body directly to MongoDB.find(). ' +
      'Injecting {"$gt":""} dumps the entire users collection — including password hashes.',
    vulnEndpoint: 'POST /api/vulnerable/search',
    secureEndpoint: 'POST /api/secure/search',
    fix: 'express-mongo-sanitize strips $ and . keys, xss-clean, generic error messages, password field excluded',
    attackFn: () =>
      axios.post(`${BASE}/vulnerable/search`, {
        query: { email: { $gt: '' } },
      }),
    defenseFn: () =>
      axios.post(
        `${BASE}/secure/search`,
        { query: { email: { $gt: '' } } },
        { headers: { Authorization: `Bearer ${localStorage.getItem('token') || 'invalid'}` } }
      ),
  },
  {
    id: 'dos',
    letter: 'D',
    color: 'primary',
    name: 'Denial of Service',
    subtitle: 'Rate-Limit Flood',
    description:
      'Vulnerable endpoint has no rate limiting. An attacker can flood it with thousands of ' +
      'requests per second — exhausting server resources and causing downtime.',
    vulnEndpoint: 'POST /api/vulnerable/login (no rate limit)',
    secureEndpoint: 'POST /api/secure/login (100 req/15min per IP)',
    fix: 'express-rate-limit (100 req / 15 min), 10 KB body limit, 429 response on breach',
    attackFn: async () => {
      // Fire 15 concurrent requests and return aggregate
      const results = await Promise.allSettled(
        Array.from({ length: 15 }, () =>
          axios.post(`${BASE}/vulnerable/login`, { email: 'x', password: 'y' })
        )
      );
      const statuses = results.map(r =>
        r.status === 'fulfilled' ? r.value.status : r.reason?.response?.status || 0
      );
      return { data: { message: `15 requests sent. Statuses: ${statuses.join(', ')}` } };
    },
    defenseFn: async () => {
      const results = await Promise.allSettled(
        Array.from({ length: 15 }, () =>
          axios.post(`${BASE}/secure/login`, { email: 'x', password: 'y' })
        )
      );
      const statuses = results.map(r =>
        r.status === 'fulfilled' ? r.value.status : r.reason?.response?.status || 0
      );
      const blocked = statuses.filter(s => s === 429).length;
      return {
        data: {
          message: `15 requests sent. ${blocked} blocked with 429 Too Many Requests.`,
          statuses,
        },
      };
    },
  },
  {
    id: 'elevation',
    letter: 'E',
    color: 'success',
    name: 'Elevation of Privilege',
    subtitle: 'RBAC Bypass',
    description:
      'Vulnerable admin route has NO authentication or role-verification middleware. ' +
      'Any unauthenticated request — or a student token — can access the admin user list.',
    vulnEndpoint: 'GET /api/vulnerable/admin/users (no auth)',
    secureEndpoint: 'GET /api/secure/admin/users (verifyRole admin)',
    fix: 'protect() JWT middleware + verifyRole(["admin"]) RBAC on every admin route',
    attackFn: () => axios.get(`${BASE}/vulnerable/admin/users`),
    defenseFn: () =>
      axios.get(`${BASE}/secure/admin/users`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token') || 'invalid'}` },
      }),
  },
];

// ─── Log entry ────────────────────────────────────────────────────────────
const LogEntry = ({ log }) => {
  const isAttack = log.type === 'attack';
  return (
    <div className="mb-4 font-monospace" style={{ fontSize: '0.78rem' }}>
      <div className="d-flex justify-content-between align-items-center mb-1">
        <span className={isAttack ? 'text-danger fw-bold' : 'text-success fw-bold'}>
          [{log.type.toUpperCase()}] {log.threat}
        </span>
        <span className="text-muted">{log.time}</span>
      </div>
      <div className={`mb-1 ${isAttack ? 'text-warning' : 'text-info'}`}>
        Status: {log.message}
      </div>
      <pre
        className="text-light bg-black p-2 rounded border mb-0"
        style={{ borderColor: isAttack ? '#ef4444' : '#22c55e', maxHeight: 180, overflow: 'auto' }}
      >
        {log.data}
      </pre>
    </div>
  );
};

// ─── Threat Card ──────────────────────────────────────────────────────────
const ThreatCard = ({ threat, onRun }) => {
  const [loading, setLoading] = useState({ attack: false, defense: false });

  const run = async (isAttack) => {
    const key = isAttack ? 'attack' : 'defense';
    setLoading(l => ({ ...l, [key]: true }));
    await onRun(threat, isAttack);
    setLoading(l => ({ ...l, [key]: false }));
  };

  return (
    <div
      className={`card glass-card border-${threat.color} border-opacity-50 h-100`}
      style={{ transition: 'transform .2s' }}
      onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-4px)')}
      onMouseLeave={e => (e.currentTarget.style.transform = '')}
    >
      <div className="card-body d-flex flex-column p-4">
        {/* Header */}
        <div className="d-flex align-items-start gap-3 mb-3">
          <div
            className={`rounded-circle bg-${threat.color} bg-opacity-20 text-${threat.color} fw-black d-flex align-items-center justify-content-center flex-shrink-0`}
            style={{ width: 46, height: 46, fontSize: '1.3rem', fontWeight: 900 }}
          >
            {threat.letter}
          </div>
          <div>
            <h5 className="text-white fw-bold mb-0">{threat.name}</h5>
            <small className={`text-${threat.color}`}>{threat.subtitle}</small>
          </div>
        </div>

        <p className="text-muted small mb-3" style={{ lineHeight: 1.6 }}>{threat.description}</p>

        {/* Endpoint labels */}
        <div className="mb-3 d-flex flex-column gap-1">
          <div className="d-flex align-items-start gap-2">
            <span className="badge bg-danger bg-opacity-20 text-danger border border-danger border-opacity-25 flex-shrink-0">VULN</span>
            <code className="text-danger small">{threat.vulnEndpoint}</code>
          </div>
          <div className="d-flex align-items-start gap-2">
            <span className="badge bg-success bg-opacity-20 text-success border border-success border-opacity-25 flex-shrink-0">FIX</span>
            <code className="text-success small">{threat.secureEndpoint}</code>
          </div>
        </div>

        {/* Fix description */}
        <div className="rounded p-2 mb-3 small" style={{ background: 'rgba(16,185,129,0.07)', border: '1px solid rgba(16,185,129,0.2)' }}>
          <span className="text-success fw-bold">🛡 Fix: </span>
          <span className="text-muted">{threat.fix}</span>
        </div>

        {/* Buttons */}
        <div className="d-flex gap-2 mt-auto">
          <button
            className="btn btn-outline-danger w-50 fw-bold btn-sm"
            onClick={() => run(true)}
            disabled={loading.attack}
          >
            {loading.attack ? <span className="spinner-border spinner-border-sm" /> : '🔴 Attack'}
          </button>
          <button
            className="btn btn-outline-success w-50 fw-bold btn-sm"
            onClick={() => run(false)}
            disabled={loading.defense}
          >
            {loading.defense ? <span className="spinner-border spinner-border-sm" /> : '🟢 Defend'}
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Main Page ────────────────────────────────────────────────────────────
const SecurityDemo = () => {
  const [logs, setLogs] = useState([]);

  const handleRun = async (threat, isAttack) => {
    const type = isAttack ? 'attack' : 'defense';
    try {
      const res = isAttack ? await threat.attackFn() : await threat.defenseFn();
      setLogs(prev => [{
        id: Date.now(),
        time: new Date().toLocaleTimeString(),
        threat: threat.name,
        type,
        message: `${res.status || 200} OK`,
        data: JSON.stringify(res.data, null, 2),
      }, ...prev].slice(0, 8));
    } catch (err) {
      const status = err.response?.status;
      setLogs(prev => [{
        id: Date.now(),
        time: new Date().toLocaleTimeString(),
        threat: threat.name,
        type,
        message: `${status || 'ERR'} ${isAttack ? '← Blocked (good on defense)' : '← Attack failed'}`,
        data: JSON.stringify(err.response?.data || err.message, null, 2),
      }, ...prev].slice(0, 8));
    }
  };

  return (
    <div className="container-fluid mt-4 px-4">
      {/* Header */}
      <div className="text-center mb-5">
        <h1 className="display-5 fw-bold text-gradient mb-2">⚔️ STRIDE Threat Model</h1>
        <p className="text-muted fs-6 mx-auto" style={{ maxWidth: 620 }}>
          Live interactive demonstration of all 6 STRIDE categories against the OLMS backend.
          Click <strong className="text-danger">Attack</strong> to see the vulnerability in action,
          then <strong className="text-success">Defend</strong> to see it blocked.
        </p>
      </div>

      <div className="row g-4">
        {/* Left: 6 threat cards (2×3 grid) */}
        <div className="col-xl-8">
          <div className="row g-4">
            {THREATS.map(t => (
              <div key={t.id} className="col-md-6">
                <ThreatCard threat={t} onRun={handleRun} />
              </div>
            ))}
          </div>
        </div>

        {/* Right: Live console */}
        <div className="col-xl-4">
          <div
            className="glass-card d-flex flex-column border-info border-opacity-50"
            style={{ position: 'sticky', top: 90, maxHeight: '85vh' }}
          >
            <div className="p-3 border-bottom border-secondary d-flex justify-content-between align-items-center">
              <h6 className="text-info fw-bold m-0 font-monospace">▶ LIVE RESPONSE CONSOLE</h6>
              {logs.length > 0 && (
                <button className="btn btn-sm btn-outline-secondary py-0 px-2" onClick={() => setLogs([])}>
                  Clear
                </button>
              )}
            </div>
            <div
              className="p-3 flex-grow-1 overflow-auto"
              style={{ background: '#050d1a' }}
            >
              {logs.length === 0 ? (
                <div className="text-center text-muted font-monospace mt-5" style={{ fontSize: '0.8rem' }}>
                  <div style={{ fontSize: '2rem' }}>🖥</div>
                  <p className="mt-2">Waiting for actions…</p>
                  <p>Click Attack or Defend on any threat card.</p>
                </div>
              ) : (
                logs.map(log => <LogEntry key={log.id} log={log} />)
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SecurityDemo;
