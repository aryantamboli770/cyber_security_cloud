import React, { useState, useContext, useRef, useEffect } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Terminal, Shield, ShieldAlert, Play, RefreshCw, Bug } from 'lucide-react';

const HackerTerminal = () => {
  const { isSecureMode, toggleSecurityMode } = useContext(AuthContext);
  const [logs, setLogs] = useState([
    '> INIT_HACKER_CONSOLE v1.0',
    '> TARGET: http://localhost:5000/api',
    '> STATUS: ' + (isSecureMode ? 'SECURE_MODE_ACTIVE' : 'VULNERABLE_MODE_ACTIVE'),
    '> READY...'
  ]);
  const [isAttacking, setIsAttacking] = useState(false);
  const logEndRef = useRef(null);

  const scrollToBottom = () => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [logs]);

  const addLog = (msg) => {
    setLogs(prev => [...prev, msg]);
  };

  const launchAttack = async (type) => {
    setIsAttacking(true);
    addLog(`\n> EXECUTING PAYLOAD: ${type}`);
    
    let endpoint = '';
    let payload = {};
    let method = 'POST';

    switch (type) {
      case 'SQL_INJECTION':
        endpoint = isSecureMode ? '/api/secure/login' : '/api/vulnerable/login';
        payload = { email: "' OR '1'='1", password: "' OR '1'='1" };
        break;
      case 'BRUTE_FORCE':
        endpoint = isSecureMode ? '/api/secure/login' : '/api/vulnerable/login';
        payload = { email: 'admin@olms.com', password: 'wrongpassword' };
        break;
      case 'NOSQL_INJECTION':
        endpoint = isSecureMode ? '/api/secure/search' : '/api/vulnerable/search';
        payload = { query: { $gt: "" } };
        break;
      default:
        return;
    }

    addLog(`> TARGET: ${endpoint}`);
    addLog(`> PAYLOAD: ${JSON.stringify(payload)}`);

    try {
      if (type === 'BRUTE_FORCE') {
        for (let i=0; i<6; i++) {
          addLog(`> ATTEMPT ${i+1}...`);
          try {
            await axios.post(`http://localhost:5000${endpoint}`, payload);
          } catch (e) {
            addLog(`> RES: [${e.response?.status}] ${JSON.stringify(e.response?.data)}`);
          }
          await new Promise(r => setTimeout(r, 200));
        }
      } else {
        const res = await axios({ method, url: `http://localhost:5000${endpoint}`, data: payload });
        addLog(`> SUCCESS [200 OK]`);
        addLog(`> EXFILTRATED DATA: ${JSON.stringify(res.data).substring(0, 100)}...`);
      }
    } catch (err) {
      addLog(`> FAILED [${err.response?.status}]`);
      addLog(`> REASON: ${JSON.stringify(err.response?.data)}`);
    }

    addLog('> ATTACK COMPLETE');
    setIsAttacking(false);
  };

  return (
    <div className="fade-in flex flex-col h-full">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          <Terminal size={28} className="text-danger" />
          <h2 className="text-gradient m-0" style={{ fontSize: '2rem' }}>Hacker Terminal</h2>
        </div>
        
        <button 
          onClick={toggleSecurityMode}
          className={`btn ${isSecureMode ? 'btn-success' : 'btn-danger'}`}
          style={{ fontSize: '0.875rem' }}
        >
          {isSecureMode ? <Shield size={16}/> : <ShieldAlert size={16}/>}
          Toggle Mode: {isSecureMode ? 'Secure' : 'Vulnerable'}
        </button>
      </div>

      <div className="flex gap-6" style={{ height: 'calc(100vh - 150px)' }}>
        {/* Left Column: Attack Panel */}
        <div className="glass-card flex-1 flex flex-col p-6" style={{ borderLeft: '4px solid var(--accent-danger)' }}>
          <h4 className="text-white mb-4 flex items-center gap-2"><Bug size={18}/> Attack Vectors</h4>
          
          <div className="flex flex-col gap-4">
            <div className="p-4 rounded bg-dark border border-secondary" style={{ background: 'rgba(0,0,0,0.3)', borderColor: 'var(--border-subtle)' }}>
              <h5 className="text-white mb-2">1. SQL Injection (Authentication Bypass)</h5>
              <p className="text-muted text-sm mb-3">Attempts to bypass login using tautology `1=1` payload.</p>
              <button 
                className="btn w-full flex items-center justify-center gap-2"
                style={{ background: 'rgba(239, 68, 68, 0.2)', color: '#fca5a5', border: '1px solid rgba(239, 68, 68, 0.5)' }}
                onClick={() => launchAttack('SQL_INJECTION')}
                disabled={isAttacking}
              >
                <Play size={16} /> Execute Payload
              </button>
            </div>

            <div className="p-4 rounded bg-dark border border-secondary" style={{ background: 'rgba(0,0,0,0.3)', borderColor: 'var(--border-subtle)' }}>
              <h5 className="text-white mb-2">2. Brute Force (Rate Limit Test)</h5>
              <p className="text-muted text-sm mb-3">Sends rapid successive login attempts to test WAF/Rate Limiting.</p>
              <button 
                className="btn w-full flex items-center justify-center gap-2"
                style={{ background: 'rgba(245, 158, 11, 0.2)', color: '#fcd34d', border: '1px solid rgba(245, 158, 11, 0.5)' }}
                onClick={() => launchAttack('BRUTE_FORCE')}
                disabled={isAttacking}
              >
                <Play size={16} /> Execute Payload
              </button>
            </div>

            <div className="p-4 rounded bg-dark border border-secondary" style={{ background: 'rgba(0,0,0,0.3)', borderColor: 'var(--border-subtle)' }}>
              <h5 className="text-white mb-2">3. NoSQL Injection (Data Exfiltration)</h5>
              <p className="text-muted text-sm mb-3">Uses MongoDB operator `$gt: ""` to dump all users.</p>
              <button 
                className="btn w-full flex items-center justify-center gap-2"
                style={{ background: 'rgba(139, 92, 246, 0.2)', color: '#d8b4fe', border: '1px solid rgba(139, 92, 246, 0.5)' }}
                onClick={() => launchAttack('NOSQL_INJECTION')}
                disabled={isAttacking}
              >
                <Play size={16} /> Execute Payload
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Terminal Console */}
        <div className="flex-1 flex flex-col">
          <div className="rounded-t flex items-center justify-between p-2" style={{ background: '#333', borderBottom: '1px solid #111' }}>
            <div className="flex gap-2 px-2">
              <div className="w-3 h-3 rounded-full bg-danger"></div>
              <div className="w-3 h-3 rounded-full bg-warning"></div>
              <div className="w-3 h-3 rounded-full bg-success"></div>
            </div>
            <div className="text-xs text-muted font-mono">root@hacker-machine:~</div>
            <button className="text-muted mr-2" onClick={() => setLogs(['> CONSOLE CLEARED'])}><RefreshCw size={14}/></button>
          </div>
          <div className="flex-1 p-4" style={{ 
            background: '#000', 
            color: '#0f0', 
            fontFamily: 'var(--font-mono)', 
            fontSize: '0.875rem',
            overflowY: 'auto',
            borderRadius: '0 0 8px 8px'
          }}>
            {logs.map((log, i) => (
              <div key={i} style={{ 
                color: log.includes('FAILED') || log.includes('429') ? '#f00' : 
                       log.includes('SUCCESS') ? '#0f0' : 
                       log.includes('PAYLOAD') ? '#ff0' : '#0f0',
                wordBreak: 'break-all'
              }}>
                {log}
              </div>
            ))}
            <div ref={logEndRef} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default HackerTerminal;
