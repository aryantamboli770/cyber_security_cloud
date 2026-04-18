import React from 'react';

const statusColor = code => {
  if (code >= 200 && code < 300) return 'success';
  if (code >= 400 && code < 500) return 'warning';
  if (code >= 500) return 'danger';
  return 'secondary';
};

const AuditLogTable = ({ logs }) => {
  if (!logs || logs.length === 0) {
    return (
      <div className="text-center text-muted py-5">
        <span style={{ fontSize: '2rem' }}>📋</span>
        <p className="mt-2">No audit logs yet.</p>
      </div>
    );
  }

  return (
    <div className="table-responsive">
      <table className="table table-dark table-hover table-sm align-middle mb-0" style={{ fontSize: '0.82rem' }}>
        <thead className="table-dark border-bottom border-secondary">
          <tr>
            <th>Time</th>
            <th>User</th>
            <th>IP</th>
            <th>Action</th>
            <th>Resource</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log, i) => (
            <tr key={log._id || i}>
              <td className="text-muted font-monospace">
                {new Date(log.timestamp).toLocaleTimeString()}
              </td>
              <td className="text-info">{log.userEmail || '—'}</td>
              <td className="font-monospace text-muted">{log.ipAddress || '—'}</td>
              <td>
                <span className="badge bg-secondary bg-opacity-50 text-white font-monospace">
                  {log.action}
                </span>
              </td>
              <td className="text-muted font-monospace">{log.resource}</td>
              <td>
                <span className={`badge bg-${statusColor(log.statusCode)} bg-opacity-75`}>
                  {log.statusCode}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AuditLogTable;
