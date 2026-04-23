import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Search, Filter, BookOpen } from 'lucide-react';

const Books = () => {
  const [books, setBooks] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const { user, isSecureMode } = useContext(AuthContext);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchBooks = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/books', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBooks(res.data);
      setFiltered(res.data);
    } catch (err) {
      showToast('Error fetching books', 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  const handleSearch = (e) => {
    const val = e.target.value.toLowerCase();
    setSearch(val);
    filterData(val, category);
  };

  const handleCategory = (e) => {
    const val = e.target.value;
    setCategory(val);
    filterData(search, val);
  };

  const filterData = (searchStr, catStr) => {
    let data = books;
    if (catStr !== 'All') {
      data = data.filter(b => b.category === catStr);
    }
    if (searchStr) {
      data = data.filter(b => b.title.toLowerCase().includes(searchStr) || b.author.toLowerCase().includes(searchStr));
    }
    setFiltered(data);
  };

  const handleBorrow = async (bookId) => {
    const token = localStorage.getItem('token');
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14);
    try {
      const endpoint = isSecureMode ? `/api/secure/borrow/${bookId}` : `/api/vulnerable/borrow/${bookId}`;
      await axios.put(
        `http://localhost:5000${endpoint}`,
        { dueDate },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      showToast('Book borrowed successfully!');
      fetchBooks();
    } catch (err) {
      showToast(err.response?.data?.message || 'Error borrowing book', 'danger');
    }
  };

  if (loading) return <div className="text-center mt-8 text-muted">Loading books...</div>;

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

      <div className="flex justify-between items-center mb-6">
        <h2 className="text-gradient" style={{ fontSize: '2rem' }}>Library Catalog</h2>
      </div>

      <div className="glass-card mb-8 p-4">
        <div className="flex gap-4 flex-wrap">
          <div className="flex-1 min-w-[200px]" style={{ position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              className="form-input" 
              style={{ paddingLeft: '2.5rem', marginTop: 0 }}
              placeholder="Search by title or author..." 
              value={search}
              onChange={handleSearch}
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter size={18} className="text-muted" />
            <select className="form-input" value={category} onChange={handleCategory} style={{ marginTop: 0, minWidth: '150px' }}>
              <option value="All">All Categories</option>
              <option value="CS">Computer Science</option>
              <option value="Math">Mathematics</option>
              <option value="Science">Science</option>
              <option value="Literature">Literature</option>
            </select>
          </div>
        </div>
      </div>

      <div className="books-grid">
        {filtered.length === 0 ? (
          <div className="col-span-full text-center p-8 text-muted">No books found matching your criteria.</div>
        ) : (
          filtered.map(book => (
            <div key={book._id} className="glass-card flex flex-col justify-between" style={{ padding: '1.5rem' }}>
              <div>
                <div className="flex justify-between items-start mb-2">
                  <h4 className="text-white m-0" style={{ fontSize: '1.25rem', lineHeight: 1.3 }}>{book.title}</h4>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ 
                      backgroundColor: 
                        book.category === 'CS' ? 'var(--accent-primary)' : 
                        book.category === 'Math' ? 'var(--accent-secondary)' : 
                        book.category === 'Science' ? 'var(--accent-success)' : 
                        book.category === 'Literature' ? 'var(--accent-warning)' : 
                        'var(--text-muted)' 
                    }}></div>
                    <span className="badge badge-purple" style={{ 
                      background: 'rgba(255,255,255,0.05)', 
                      border: '1px solid rgba(255,255,255,0.1)',
                      color: 'var(--text-main)'
                    }}>
                      {book.category}
                    </span>
                  </div>
                </div>
                <p className="text-muted mb-4" style={{ fontSize: '0.9rem' }}>By {book.author}</p>
                <div className="flex items-center gap-2 mb-4">
                  <BookOpen size={16} className={book.available > 0 ? 'text-success' : 'text-danger'} />
                  <span className={book.available > 0 ? 'text-success' : 'text-danger'} style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                    {book.available} / {book.quantity} Available
                  </span>
                </div>
              </div>
              <button 
                className="btn btn-primary w-full"
                disabled={book.available === 0}
                onClick={() => handleBorrow(book._id)}
              >
                {book.available > 0 ? 'Borrow Book' : 'Out of Stock'}
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Books;
