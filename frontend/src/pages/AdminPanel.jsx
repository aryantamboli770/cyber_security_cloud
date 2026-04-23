import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { AuthContext } from '../context/AuthContext';
import { 
  Settings, 
  Plus, 
  Users, 
  Book as BookIcon, 
  BarChart3, 
  ClipboardList,
  UserCheck,
  ShieldAlert,
  RotateCcw,
  Clock
} from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [books, setBooks] = useState([]);
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [borrowings, setBorrowings] = useState([]);
  const [newBook, setNewBook] = useState({ title: '', author: '', category: 'CS', isbn: '', quantity: 1, available: 1 });
  const [toast, setToast] = useState(null);
  const { user } = useContext(AuthContext);

  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchAll = async () => {
    try {
      const bRes = await axios.get('http://localhost:5000/api/books', { headers }).catch(() => ({ data: [] }));
      const uRes = await axios.get('http://localhost:5000/api/secure/admin/users', { headers }).catch(() => ({ data: [] }));
      const lRes = await axios.get('http://localhost:5000/api/admin/logs', { headers }).catch(() => ({ data: [] }));
      const brRes = await axios.get('http://localhost:5000/api/secure/admin/borrowings', { headers }).catch(() => ({ data: [] }));
      
      setBooks(bRes.data);
      setUsers(uRes.data);
      setLogs(lRes.data);
      setBorrowings(brRes.data);
    } catch (err) {
      console.error('Admin fetch error:', err);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  const handleAddBook = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/books', newBook, { headers });
      showToast('Book added successfully!');
      setNewBook({ title: '', author: '', category: 'CS', isbn: '', quantity: 1, available: 1 });
      fetchAll();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add book', 'danger');
    }
  };

  const handleForceReturn = async (borrowingId) => {
    try {
      await axios.put(`http://localhost:5000/api/secure/return/${borrowingId}`, {}, { headers });
      showToast('Book returned successfully!');
      fetchAll();
    } catch (err) {
      showToast('Return failed', 'danger');
    }
  };

  // Chart data
  const categoryStats = books.reduce((acc, b) => {
    acc[b.category] = (acc[b.category] || 0) + 1;
    return acc;
  }, {});

  const chartData = {
    labels: Object.keys(categoryStats),
    datasets: [
      {
        label: 'Books by Category',
        data: Object.values(categoryStats),
        backgroundColor: ['rgba(139, 92, 246, 0.6)', 'rgba(6, 182, 212, 0.6)', 'rgba(16, 185, 129, 0.6)', 'rgba(245, 158, 11, 0.6)', 'rgba(239, 68, 68, 0.6)'],
        borderColor: ['#8b5cf6','#06b6d4','#10b981','#f59e0b','#ef4444'],
        borderWidth: 2,
        borderRadius: 6,
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { labels: { color: '#94a3b8' } },
      title: { display: false }
    },
    scales: {
      x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } },
      y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' }, beginAtZero: true }
    }
  };

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: <BarChart3 size={18}/> },
    { id: 'books', label: 'Books', icon: <BookIcon size={18}/> },
    { id: 'loans', label: 'Returns & Loans', icon: <RotateCcw size={18}/> },
    { id: 'users', label: 'Users', icon: <Users size={18}/> },
  ];

  if (user?.role !== 'admin') {
    return (
      <div className="flex flex-col items-center justify-center mt-8 text-center">
        <ShieldAlert size={64} className="text-danger mb-4" />
        <h2 className="text-danger">Access Denied</h2>
        <p className="text-muted">Administrator privileges are required to access this panel.</p>
      </div>
    );
  }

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

      <div className="flex items-center gap-3 mb-8">
        <Settings size={28} className="text-primary" />
        <h2 className="text-gradient m-0" style={{ fontSize: '2rem' }}>Admin Control Panel</h2>
      </div>

      <div className="flex gap-2 mb-8 p-1 rounded-lg" style={{ background: 'rgba(0,0,0,0.2)', width: 'fit-content' }}>
        {tabs.map(t => (
          <button
            key={t.id}
            className={`btn flex items-center gap-2 px-6 py-2 rounded-md transition-all ${activeTab === t.id ? 'btn-primary' : 'text-muted'}`}
            style={{ background: activeTab === t.id ? 'var(--accent-primary)' : 'transparent' }}
            onClick={() => setActiveTab(t.id)}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {activeTab === 'dashboard' && (
        <div className="fade-in">
          <div className="stats-grid">
            <div className="glass-card text-center p-6" style={{ borderBottom: '4px solid var(--accent-primary)' }}>
              <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--accent-primary)' }}>{books.length}</div>
              <div className="text-muted font-bold text-sm uppercase tracking-wider">Total Books</div>
            </div>
            <div className="glass-card text-center p-6" style={{ borderBottom: '4px solid var(--accent-warning)' }}>
              <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--accent-warning)' }}>{users.length}</div>
              <div className="text-muted font-bold text-sm uppercase tracking-wider">Registered Users</div>
            </div>
            <div className="glass-card text-center p-6" style={{ borderBottom: '4px solid var(--accent-secondary)' }}>
              <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--accent-secondary)' }}>{borrowings.filter(b => b.status === 'borrowed').length}</div>
              <div className="text-muted font-bold text-sm uppercase tracking-wider">Active Loans</div>
            </div>
          </div>
          
          <div className="glass-card p-6">
            <h4 className="text-white mb-6 flex items-center gap-2"><BarChart3 size={20} className="text-primary"/> Inventory Analytics</h4>
            <div style={{ maxHeight: '400px' }}>
              <Bar data={chartData} options={chartOptions} />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'books' && (
        <div className="dashboard-main-grid fade-in">
          <div>
            <div className="glass-card p-6">
              <h4 className="text-white mb-6 flex items-center gap-2"><Plus size={20} className="text-primary"/> Add New Book</h4>
              <form onSubmit={handleAddBook} className="flex flex-col gap-4">
                {[
                  { label: 'Title', key: 'title', type: 'text' },
                  { label: 'Author', key: 'author', type: 'text' },
                  { label: 'ISBN', key: 'isbn', type: 'text' },
                  { label: 'Total Quantity', key: 'quantity', type: 'number' },
                  { label: 'Available Now', key: 'available', type: 'number' },
                ].map(f => (
                  <div key={f.key}>
                    <label className="form-label">{f.label}</label>
                    <input
                      type={f.type}
                      className="form-input"
                      style={{ marginTop: '0.25rem' }}
                      value={newBook[f.key]}
                      onChange={e => setNewBook({ ...newBook, [f.key]: e.target.value })}
                      required
                    />
                  </div>
                ))}
                <div>
                  <label className="form-label">Category</label>
                  <select
                    className="form-input"
                    style={{ marginTop: '0.25rem' }}
                    value={newBook.category}
                    onChange={e => setNewBook({ ...newBook, category: e.target.value })}
                  >
                    {['CS','Math','Science','Literature','History'].map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <button type="submit" className="btn btn-primary w-full mt-2 font-bold">
                  <Plus size={18} /> Register Book
                </button>
              </form>
            </div>
          </div>

          <div>
            <div className="glass-card p-0 overflow-hidden">
              <div className="p-4 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                <h4 className="text-white m-0">Library Inventory</h4>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table className="w-full">
                  <thead>
                    <tr>
                      <th className="p-4">Book Title</th>
                      <th className="p-4">Author</th>
                      <th className="p-4">Category</th>
                      <th className="p-4">Stock Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {books.map(b => (
                      <tr key={b._id}>
                        <td className="p-4 text-white font-bold">{b.title}</td>
                        <td className="p-4 text-muted">{b.author}</td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <div className="w-2.5 h-2.5 rounded-full" style={{ 
                              backgroundColor: 
                                b.category === 'CS' ? 'var(--accent-primary)' : 
                                b.category === 'Math' ? 'var(--accent-secondary)' : 
                                b.category === 'Science' ? 'var(--accent-success)' : 
                                b.category === 'Literature' ? 'var(--accent-warning)' : 
                                'var(--text-muted)' 
                            }}></div>
                            <span className="text-white text-xs font-semibold">{b.category}</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className={`badge ${b.available > 0 ? 'badge-green' : 'badge-red'}`}>
                            {b.available} / {b.quantity}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'loans' && (
        <div className="glass-card p-0 overflow-hidden fade-in">
          <div className="p-4 border-b flex justify-between items-center" style={{ borderColor: 'var(--border-subtle)' }}>
            <h4 className="text-white m-0 flex items-center gap-2"><RotateCcw size={20} className="text-secondary"/> Active Loans & Returns</h4>
            <span className="text-xs text-muted">Showing all system-wide borrowing activity</span>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-muted">
                  <th className="p-4 text-left">User</th>
                  <th className="p-4 text-left">Book</th>
                  <th className="p-4 text-left">Due Date</th>
                  <th className="p-4 text-left">Status</th>
                  <th className="p-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {borrowings.map(b => (
                  <tr key={b._id} className="border-t" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
                    <td className="p-4">
                      <div className="text-white font-bold">{b.userId?.name || 'Unknown'}</div>
                      <div className="text-[10px] text-muted">{b.userId?.email}</div>
                    </td>
                    <td className="p-4">
                      <div className="text-secondary font-medium">{b.bookId?.title}</div>
                      <div className="text-[10px] text-muted font-mono">{b._id}</div>
                    </td>
                    <td className="p-4 text-muted">
                      <div className="flex items-center gap-1">
                        <Clock size={12}/> {new Date(b.dueDate).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`badge ${b.status === 'borrowed' ? 'badge-warning' : 'badge-green'}`}>
                        {b.status}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      {b.status === 'borrowed' && (
                        <button 
                          className="btn btn-primary py-1 px-3 text-[10px]"
                          onClick={() => handleForceReturn(b._id)}
                        >
                          Force Return
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="glass-card p-0 overflow-hidden fade-in">
          <div className="p-4 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
            <h4 className="text-white m-0 flex items-center gap-2"><Users size={20} className="text-warning"/> Registered Members</h4>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="w-full">
              <thead>
                <tr>
                  <th className="p-4">Name</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Joined Date</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u._id}>
                    <td className="p-4 text-white font-bold">{u.name}</td>
                    <td className="p-4 text-secondary font-mono text-sm">{u.email}</td>
                    <td className="p-4">
                      <span className={`badge ${u.role === 'admin' ? 'badge-red' : u.role === 'librarian' ? 'badge-warning' : 'badge-purple'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${u.isActive ? 'bg-success' : 'bg-muted'}`}></div>
                        <span className={u.isActive ? 'text-success' : 'text-muted'}>{u.isActive ? 'Active' : 'Inactive'}</span>
                      </div>
                    </td>
                    <td className="p-4 text-muted text-sm">{new Date(u.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
