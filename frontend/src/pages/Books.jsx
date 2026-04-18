import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import BookCard from '../components/BookCard';
import { AuthContext } from '../context/AuthContext';

const CATEGORIES = ['All', 'CS', 'Math', 'Science', 'Literature', 'History'];

const Books = () => {
  const [books, setBooks] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const { user } = useContext(AuthContext);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchBooks = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/books');
      setBooks(res.data);
      setFiltered(res.data);
    } catch (err) {
      showToast('Failed to load books', 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBooks(); }, []);

  // Live search + category filter
  useEffect(() => {
    let result = books;
    if (category !== 'All') result = result.filter(b => b.category === category);
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(b =>
        b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q)
      );
    }
    setFiltered(result);
  }, [search, category, books]);

  const handleBorrow = async (bookId) => {
    if (!user) return showToast('Please login to borrow a book', 'warning');
    const token = localStorage.getItem('token');
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14);
    try {
      await axios.post(
        'http://localhost:5000/api/borrow',
        { bookId, dueDate },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      showToast('Book borrowed successfully!');
      fetchBooks();
    } catch (err) {
      showToast(err.response?.data?.message || 'Borrow failed', 'danger');
    }
  };

  return (
    <div className="container mt-4">
      {toast && (
        <div
          className={`alert alert-${toast.type} alert-dismissible position-fixed top-0 end-0 m-4`}
          style={{ zIndex: 9999, minWidth: 280 }}
        >
          {toast.msg}
        </div>
      )}

      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <h2 className="text-gradient mb-0 fw-bold">📚 Book Catalogue</h2>
        <span className="text-muted">{filtered.length} book(s) found</span>
      </div>

      {/* Search + Category bar */}
      <div className="glass-card p-3 mb-4 d-flex gap-3 flex-wrap align-items-center">
        <input
          className="form-control bg-dark text-white border-secondary flex-grow-1"
          style={{ maxWidth: 340 }}
          placeholder="🔍 Search by title or author…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <div className="d-flex gap-2 flex-wrap">
          {CATEGORIES.map(c => (
            <button
              key={c}
              className={`btn btn-sm ${category === c ? 'btn-primary' : 'btn-outline-secondary'} fw-bold`}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-center mt-5">
          <div className="spinner-border text-primary" role="status" />
        </div>
      ) : (
        <div className="row g-4">
          {filtered.length > 0
            ? filtered.map(book => (
                <BookCard key={book._id} book={book} onBorrow={handleBorrow} />
              ))
            : (
              <div className="col-12 text-center text-muted py-5">
                No books match your search.
              </div>
            )
          }
        </div>
      )}
    </div>
  );
};

export default Books;
