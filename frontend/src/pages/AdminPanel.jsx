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
import AuditLogTable from '../components/AuditLogTable';
import { AuthContext } from '../context/AuthContext';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [books, setBooks] = useState([]);
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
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
      const [bRes, uRes, lRes] = await Promise.all([
        axios.get('http://localhost:5000/api/books', { headers }),
        axios.get('http://localhost:5000/api/secure/admin/users', { headers }),
        axios.get('http://localhost:5000/api/admin/logs', { headers }),
      ]);
      setBooks(bRes.data);
      setUsers(uRes.data);
      setLogs(lRes.data);
    } catch (err) {
      console.error('Admin fetch error:', err.response?.data?.message);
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
        backgroundColor: ['rgba(59,130,246,0.7)', 'rgba(99,102,241,0.7)', 'rgba(16,185,129,0.7)', 'rgba(245,158,11,0.7)', 'rgba(239,68,68,0.7)'],
        borderColor: ['#3b82f6','#6366f1','#10b981','#f59e0b','#ef4444'],
        borderWidth: 2,
        borderRadius: 6,
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { labels: { color: '#e2e8f0' } },
      title: { display: false }
    },
    scales: {
      x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } },
      y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' }, beginAtZero: true }
    }
  };

  const tabs = [
    { id: 'dashboard', label: '📊 Dashboard' },
    { id: 'books', label: '📚 Books' },
    { id: 'users', label: '👥 Users' },
    { id: 'logs', label: '🛡️ Audit Logs' },
  ];

  if (user?.role !== 'admin') {
    return (
      <div className="container mt-5 text-center">
        <div className="display-1">🚫</div>
        <h2 className="text-danger mt-3">Access Denied</h2>
        <p className="text-muted">This panel requires Administrator privileges.</p>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      {toast && (
        <div className={`alert alert-${toast.type} position-fixed top-0 end-0 m-4`} style={{ zIndex: 9999, minWidth: 280 }}>
          {toast.msg}
        </div>
      )}

      <h2 className="text-gradient fw-bold mb-4">⚙️ Admin Control Panel</h2>

      {/* Tab Nav */}
      <ul className="nav nav-pills mb-4 glass-card p-2 gap-1">
        {tabs.map(t => (
          <li className="nav-item" key={t.id}>
            <button
              className={`nav-link fw-bold ${activeTab === t.id ? 'active bg-primary' : 'text-muted'}`}
              onClick={() => setActiveTab(t.id)}
            >
              {t.label}
            </button>
          </li>
        ))}
      </ul>

      {/* Dashboard Tab */}
      {activeTab === 'dashboard' && (
        <div>
          <div className="row g-4 mb-5">
            <div className="col-md-4">
              <div className="glass-card p-4 text-center border-primary">
                <div className="display-4 fw-bold text-primary">{books.length}</div>
                <div className="text-muted fw-bold">Total Books</div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="glass-card p-4 text-center border-warning">
                <div className="display-4 fw-bold text-warning">{users.length}</div>
                <div className="text-muted fw-bold">Registered Users</div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="glass-card p-4 text-center border-info">
                <div className="display-4 fw-bold text-info">{logs.length}</div>
                <div className="text-muted fw-bold">Audit Events</div>
              </div>
            </div>
          </div>
          <div className="glass-card p-4">
            <h5 className="text-white fw-bold mb-4">📊 Inventory by Category</h5>
            <Bar data={chartData} options={chartOptions} />
          </div>
        </div>
      )}

      {/* Books Tab */}
      {activeTab === 'books' && (
        <div className="row g-4">
          <div className="col-lg-4">
            <div className="glass-card p-4">
              <h5 className="text-white fw-bold mb-3">➕ Add New Book</h5>
              <form onSubmit={handleAddBook}>
                {[
                  { label: 'Title', key: 'title', type: 'text' },
                  { label: 'Author', key: 'author', type: 'text' },
                  { label: 'ISBN', key: 'isbn', type: 'text' },
                  { label: 'Quantity', key: 'quantity', type: 'number' },
                  { label: 'Available', key: 'available', type: 'number' },
                ].map(f => (
                  <div className="mb-3" key={f.key}>
                    <label className="form-label text-muted small fw-bold">{f.label}</label>
                    <input
                      type={f.type}
                      className="form-control bg-dark text-white border-secondary"
                      value={newBook[f.key]}
                      onChange={e => setNewBook({ ...newBook, [f.key]: e.target.value })}
                      required
                    />
                  </div>
                ))}
                <div className="mb-3">
                  <label className="form-label text-muted small fw-bold">Category</label>
                  <select
                    className="form-select bg-dark text-white border-secondary"
                    value={newBook.category}
                    onChange={e => setNewBook({ ...newBook, category: e.target.value })}
                  >
                    {['CS','Math','Science','Literature','History'].map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <button type="submit" className="btn btn-primary-custom w-100 fw-bold">Add Book</button>
              </form>
            </div>
          </div>
          <div className="col-lg-8">
            <div className="glass-card p-0 overflow-hidden">
              <div className="table-responsive">
                <table className="table table-dark table-hover mb-0 small">
                  <thead className="border-bottom border-secondary">
                    <tr>
                      <th>Title</th><th>Author</th><th>Category</th><th>Available</th>
                    </tr>
                  </thead>
                  <tbody>
                    {books.map(b => (
                      <tr key={b._id}>
                        <td className="text-white fw-bold">{b.title}</td>
                        <td className="text-muted">{b.author}</td>
                        <td><span className="badge bg-primary bg-opacity-50">{b.category}</span></td>
                        <td>
                          <span className={`badge ${b.available > 0 ? 'bg-success' : 'bg-danger'} bg-opacity-75`}>
                            {b.available}/{b.quantity}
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

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div className="glass-card p-0 overflow-hidden">
          <div className="table-responsive">
            <table className="table table-dark table-hover mb-0 small">
              <thead className="border-bottom border-secondary">
                <tr>
                  <th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Created</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u._id}>
                    <td className="text-white fw-bold">{u.name}</td>
                    <td className="text-info">{u.email}</td>
                    <td>
                      <span className={`badge ${u.role === 'admin' ? 'bg-danger' : u.role === 'librarian' ? 'bg-warning text-dark' : 'bg-secondary'} bg-opacity-75`}>
                        {u.role}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${u.isActive ? 'bg-success' : 'bg-secondary'} bg-opacity-75`}>
                        {u.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="text-muted">{new Date(u.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Audit Logs Tab */}
      {activeTab === 'logs' && (
        <div className="glass-card p-0 overflow-hidden">
          <AuditLogTable logs={logs} />
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
