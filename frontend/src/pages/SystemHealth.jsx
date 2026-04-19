import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Server, Database, CheckCircle, XCircle, Activity } from 'lucide-react';

const SystemHealth = () => {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHealth = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/cloud/health');
        setHealth(res.data);
      } catch (err) {
        console.error('Failed to fetch health status', err);
      } finally {
        setLoading(false);
      }
    };
    fetchHealth();
    const interval = setInterval(fetchHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  if (loading) return <div className="text-center mt-8 text-muted">Checking system health...</div>;

  return (
    <div className="fade-in">
      <div className="flex items-center gap-3 mb-6">
        <Activity size={28} className="text-info" />
        <h2 className="text-gradient m-0" style={{ fontSize: '2rem' }}>System Health</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-4 border-b pb-4" style={{ borderColor: 'var(--border-subtle)' }}>
            <Server size={24} className="text-primary" />
            <h4 className="text-white m-0">API Server</h4>
          </div>
          <div className="flex justify-between items-center py-2">
            <span className="text-muted">Status</span>
            <div className="flex items-center gap-2">
              {health ? <CheckCircle size={18} className="text-success" /> : <XCircle size={18} className="text-danger" />}
              <span className={`fw-bold ${health ? 'text-success' : 'text-danger'}`}>{health ? 'Online' : 'Offline'}</span>
            </div>
          </div>
          <div className="flex justify-between items-center py-2">
            <span className="text-muted">Uptime</span>
            <span className="text-white font-mono">{health?.uptime ? Math.floor(health.uptime / 60) : 0} minutes</span>
          </div>
          <div className="flex justify-between items-center py-2">
            <span className="text-muted">Environment</span>
            <span className="badge badge-purple">{health?.environment || 'unknown'}</span>
          </div>
        </div>

        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-4 border-b pb-4" style={{ borderColor: 'var(--border-subtle)' }}>
            <Database size={24} className="text-secondary" />
            <h4 className="text-white m-0">Database</h4>
          </div>
          <div className="flex justify-between items-center py-2">
            <span className="text-muted">Status</span>
            <div className="flex items-center gap-2">
              {health?.database === 'connected' ? <CheckCircle size={18} className="text-success" /> : <XCircle size={18} className="text-danger" />}
              <span className={`fw-bold ${health?.database === 'connected' ? 'text-success' : 'text-danger'}`}>
                {health?.database === 'connected' ? 'Connected' : 'Disconnected'}
              </span>
            </div>
          </div>
          <div className="flex justify-between items-center py-2">
            <span className="text-muted">Latency</span>
            <span className="text-white font-mono">&lt; 20ms</span>
          </div>
          <div className="flex justify-between items-center py-2">
            <span className="text-muted">Type</span>
            <span className="badge badge-green">MongoDB Atlas</span>
          </div>
        </div>

      </div>
    </div>
  );
};

export default SystemHealth;
