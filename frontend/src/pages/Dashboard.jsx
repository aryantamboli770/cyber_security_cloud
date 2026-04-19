import React, { useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { 
  BookOpen, 
  History, 
  ShieldCheck, 
  AlertTriangle, 
  ArrowUpRight, 
  Clock,
  Shield,
  ShieldAlert,
  FileCheck,
  Search,
  RotateCcw
} from 'lucide-react';

const Dashboard = () => {
  const { user, isSecureMode } = useContext(AuthContext);
  const [borrowings, setBorrowings] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [manualId, setManualId] = useState('');

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      const headers = { Authorization: `Bearer ${token}` };
      
      const bRes = await axios.get('http://localhost:5000/api/student/my-borrowings', { headers });
      const lRes = await axios.get('http://localhost:5000/api/student/my-logs', { headers });
      
      setBorrowings(bRes.data);
      setLogs(lRes.data);
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const handleReturn = async (borrowingId) => {
    try {
      const token = localStorage.getItem('token');
      const endpoint = isSecureMode ? `/api/secure/return/${borrowingId}` : `/api/vulnerable/return/${borrowingId}`;
      
      await axios.put(`http://localhost:5000${endpoint}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      showToast('Book deposited successfully!');
      setManualId('');
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Error depositing book', 'danger');
    }
  };

  if (loading) return <div className="text-center mt-8 text-muted">Synchronizing secure profile...</div>;

  const activeBorrowings = borrowings.filter(b => b.status === 'borrowed');
  const pastBorrowings = borrowings.filter(b => b.status === 'returned');

  return (
    <div className="fade-in">
      {toast && (
        <div style={{
          position: 'fixed', top: '1rem', right: '1rem', zIndex: 9999,
          background: toast.type === 'success' ? 'rgba(16, 185, 129, 0.9)' : 'rgba(239, 68, 68, 0.9)',
          color: '#fff', padding: '1rem 1.5rem', borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
          fontWeight: 600
        }}>
          {toast.msg}
        </div>
      )}

      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-gradient m-0" style={{ fontSize: '2.2rem', fontWeight: 800 }}>
            Welcome, {user?.name.split(' ')[0]}
          </h2>
          <p className="text-muted mt-1">Student Dashboard & Personal Security Vault</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-full" style={{ background: 'rgba(139, 92, 246, 0.1)', border: '1px solid rgba(139, 92, 246, 0.2)' }}>
          <ShieldCheck size={18} className="text-primary" />
          <span className="text-xs font-bold text-primary uppercase">Identity Verified</span>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="glass-card flex items-center gap-5 p-6">
          <div className="p-4 rounded-xl" style={{ background: 'rgba(6, 182, 212, 0.15)', color: 'var(--accent-secondary)' }}>
            <BookOpen size={28} />
          </div>
          <div>
            <div className="text-muted text-xs font-bold uppercase tracking-wider">Active Loans</div>
            <div style={{ fontSize: '2.2rem', fontWeight: 800 }}>{activeBorrowings.length}</div>
          </div>
        </div>
        <div className="glass-card flex items-center gap-5 p-6">
          <div className="p-4 rounded-xl" style={{ background: 'rgba(16, 185, 129, 0.15)', color: 'var(--accent-success)' }}>
            <History size={28} />
          </div>
          <div>
            <div className="text-muted text-xs font-bold uppercase tracking-wider">Total Borrowed</div>
            <div style={{ fontSize: '2.2rem', fontWeight: 800 }}>{borrowings.length}</div>
          </div>
        </div>
        <div className="glass-card flex items-center gap-5 p-6">
          <div className="p-4 rounded-xl" style={{ background: 'rgba(139, 92, 246, 0.15)', color: 'var(--accent-primary)' }}>
            <Shield size={28} />
          </div>
          <div>
            <div className="text-muted text-xs font-bold uppercase tracking-wider">Security Logs</div>
            <div style={{ fontSize: '2.2rem', fontWeight: 800 }}>{logs.length}</div>
          </div>
        </div>
      </div>

      <div className="dashboard-main-grid">
        {/* Main: Borrowed Books */}
        <div>
          {/* Quick Return Action */}
          <div className="glass-card mb-6" style={{ border: '1px solid var(--accent-secondary)44' }}>
            <h5 className="text-white mb-4 flex items-center gap-2">
              <RotateCcw size={18} className="text-secondary" /> Quick Deposit (Name or ID)
            </h5>
            <div className="flex gap-2">
              <input 
                type="text" 
                className="form-input flex-1" 
                placeholder="Enter Book Name (e.g. Sapiens) or Borrowing ID..." 
                value={manualId}
                onChange={(e) => setManualId(e.target.value)}
              />
              <button 
                className="btn btn-secondary px-6 font-bold"
                onClick={() => handleReturn(manualId)}
                disabled={!manualId}
              >
                Deposit
              </button>
            </div>
            <p className="text-[10px] text-muted mt-2">
              <AlertTriangle size={10} className="inline mr-1" />
              <b>IDOR Demo:</b> In Vulnerable Mode, entering an ID lets you return other people's books!
            </p>
          </div>

          <div className="glass-card p-0 overflow-hidden mb-6">
            <div className="p-4 border-b flex justify-between items-center" style={{ borderColor: 'var(--border-subtle)' }}>
              <h4 className="text-white m-0 flex items-center gap-2"><ArrowUpRight size={18} className="text-secondary"/> Active Borrowings</h4>
              <span className="badge badge-purple">{activeBorrowings.length} Total</span>
            </div>
            
            <div className="p-4">
              {activeBorrowings.length === 0 ? (
                <div className="text-center py-8">
                  <BookOpen size={48} className="text-muted opacity-20 mx-auto mb-2" />
                  <p className="text-muted mb-4">No active book loans detected.</p>
                  <Link to="/books" className="btn btn-primary px-6 py-2">
                    <Search size={16} className="inline mr-2" /> Browse & Borrow Books
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {activeBorrowings.map(b => (
                    <div key={b._id} className="p-4 rounded-lg flex items-center justify-between" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-subtle)' }}>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h5 className="text-white m-0">{b.bookId.title}</h5>
                          <span className="text-[9px] font-mono text-muted bg-white/5 px-1 rounded">{b._id}</span>
                        </div>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-muted text-xs">Author: {b.bookId.author}</span>
                          <span className="text-xs flex items-center gap-1" style={{ color: new Date(b.dueDate) < new Date() ? 'var(--accent-danger)' : 'var(--accent-warning)' }}>
                            <Clock size={12} /> Due: {new Date(b.dueDate).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <button className="btn btn-primary px-4 py-2 text-xs" onClick={() => handleReturn(b._id)}>
                        Deposit Book
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="glass-card p-0 overflow-hidden">
            <div className="p-4 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
              <h4 className="text-white m-0 flex items-center gap-2"><History size={18} className="text-success"/> Borrowing History</h4>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-muted">
                    <th className="p-4 text-left">Book</th>
                    <th className="p-4 text-left">Returned On</th>
                    <th className="p-4 text-left">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {pastBorrowings.slice(0, 5).map(b => (
                    <tr key={b._id} className="border-t" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
                      <td className="p-4 text-white font-medium">{b.bookId.title}</td>
                      <td className="p-4 text-muted">{new Date(b.returnDate).toLocaleDateString()}</td>
                      <td className="p-4"><span className="badge badge-green">Returned</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {pastBorrowings.length === 0 && (
                <div className="p-8 text-center text-muted text-xs">No borrowing history available yet.</div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar: Personal Activity Logs */}
        <div>
          <div className="glass-card p-0 flex flex-col h-full overflow-hidden">
            <div className="p-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--border-subtle)' }}>
              <h4 className="text-white m-0 flex items-center gap-2"><Shield size={18} className="text-primary"/> Identity Logs</h4>
              <ShieldAlert size={16} className="text-muted" />
            </div>
            <div className="p-4 flex flex-col gap-4 overflow-y-auto" style={{ maxHeight: '600px' }}>
              {logs.length === 0 ? <p className="text-muted text-center py-10">No security events found.</p> : null}
              {logs.map((log, i) => (
                <div key={i} className="flex gap-3 items-start">
                  <div className="mt-1">
                    {log.action.includes('LOGIN') ? <UserCheck size={16} className="text-success"/> : <FileCheck size={16} className="text-primary"/>}
                  </div>
                  <div className="flex-1">
                    <div className="text-white text-xs font-bold leading-tight">{log.action.replace('SECURE_', '').replace('VULNERABLE_', '')}</div>
                    <div className="text-muted text-[10px] mt-0.5">{new Date(log.timestamp).toLocaleString()}</div>
                    <div className="text-muted text-[10px] font-mono mt-1 opacity-50">{log.ipAddress}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const UserCheck = ({size, className}) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><polyline points="17 11 19 13 23 9"></polyline></svg>;

export default Dashboard;
