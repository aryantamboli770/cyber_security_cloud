import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FileText, Clock, User, Activity, AlertCircle } from 'lucide-react';

const AuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:5000/api/admin/logs', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setLogs(res.data);
      } catch (err) {
        console.error('Failed to fetch logs:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  const getStatusColor = (status) => {
    if (status >= 500) return 'text-danger';
    if (status >= 400) return 'text-warning';
    if (status >= 200 && status < 300) return 'text-success';
    return 'text-muted';
  };

  const getActionBadge = (action) => {
    if (action.includes('LOGIN')) return 'badge-purple';
    if (action.includes('BORROW')) return 'badge-green';
    if (action.includes('ADMIN')) return 'badge-red';
    return 'badge-warning';
  };

  if (loading) return <div className="text-center mt-8 text-muted">Loading audit trail...</div>;

  return (
    <div className="fade-in">
      <div className="flex items-center gap-3 mb-6">
        <FileText size={28} className="text-primary" />
        <h2 className="text-gradient m-0" style={{ fontSize: '2rem' }}>System Audit Logs</h2>
      </div>
      
      <p className="text-muted mb-6">
        Immutable record of all system events. Secured against tampering.
      </p>

      <div className="glass-card p-0 overflow-hidden">
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
            <thead style={{ backgroundColor: 'rgba(0,0,0,0.3)', borderBottom: '1px solid var(--border-subtle)' }}>
              <tr>
                <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: 600, textAlign: 'left' }}><Clock size={14} className="inline mr-1"/> Timestamp</th>
                <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: 600, textAlign: 'left' }}><User size={14} className="inline mr-1"/> User / IP</th>
                <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: 600, textAlign: 'left' }}><Activity size={14} className="inline mr-1"/> Action</th>
                <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: 600, textAlign: 'left' }}>Resource</th>
                <th style={{ padding: '1rem', color: 'var(--text-muted)', fontWeight: 600, textAlign: 'left' }}><AlertCircle size={14} className="inline mr-1"/> Status</th>
              </tr>
            </thead>
            <tbody>
              {logs.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center p-8 text-muted">No audit logs found.</td>
                </tr>
              ) : (
                logs.map(log => (
                  <tr key={log._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', transition: 'background 0.2s' }}>
                    <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <div className="text-white font-mono text-sm">{log.userEmail}</div>
                      <div className="text-muted text-xs font-mono">{log.ipAddress}</div>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <span className={`badge ${getActionBadge(log.action)}`}>
                        {log.action}
                      </span>
                    </td>
                    <td style={{ padding: '1rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                      {log.method} {log.resource}
                    </td>
                    <td style={{ padding: '1rem', fontWeight: 600 }}>
                      <span className={getStatusColor(log.statusCode)}>
                        {log.statusCode || 'N/A'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AuditLogs;
