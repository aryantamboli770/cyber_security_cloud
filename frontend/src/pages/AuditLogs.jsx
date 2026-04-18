import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AuditLogTable from '../components/AuditLogTable';

const AuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:5000/api/admin/logs', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setLogs(res.data);
      } catch (err) {
        console.error('Failed to load audit logs');
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
    const interval = setInterval(fetchLogs, 5000); // Auto-refresh every 5s
    return () => clearInterval(interval);
  }, []);

  const filtered = filter
    ? logs.filter(l =>
        l.action?.toLowerCase().includes(filter.toLowerCase()) ||
        l.userEmail?.toLowerCase().includes(filter.toLowerCase())
      )
    : logs;

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <h2 className="text-gradient fw-bold mb-0">🛡️ Audit Logs</h2>
        <div className="d-flex align-items-center gap-2">
          <span className="badge bg-success bg-opacity-25 text-success px-3 py-2">
            ● Live — refreshes every 5s
          </span>
        </div>
      </div>

      <div className="glass-card p-3 mb-4">
        <input
          className="form-control bg-dark text-white border-secondary"
          style={{ maxWidth: 340 }}
          placeholder="Filter by action or email…"
          value={filter}
          onChange={e => setFilter(e.target.value)}
        />
      </div>

      <div className="glass-card p-0 overflow-hidden">
        {loading
          ? <div className="text-center py-5"><div className="spinner-border text-info" /></div>
          : <AuditLogTable logs={filtered} />
        }
      </div>
    </div>
  );
};

export default AuditLogs;
