import React from 'react';

const categoryColors = {
  CS: 'primary',
  Math: 'info',
  Science: 'success',
  Literature: 'warning',
  History: 'secondary',
};

const BookCard = ({ book, onBorrow }) => {
  const badge = categoryColors[book.category] || 'light';

  return (
    <div className="col-sm-6 col-lg-4 col-xl-3">
      <div
        className="card glass-card h-100 border-0"
        style={{ transition: 'transform .2s, box-shadow .2s' }}
        onMouseEnter={e => {
          e.currentTarget.style.transform = 'translateY(-6px)';
          e.currentTarget.style.boxShadow = '0 12px 30px rgba(56,189,248,0.18)';
        }}
        onMouseLeave={e => {
          e.currentTarget.style.transform = '';
          e.currentTarget.style.boxShadow = '';
        }}
      >
        {/* Coloured top strip */}
        <div className={`bg-${badge} rounded-top`} style={{ height: 6 }} />

        <div className="card-body d-flex flex-column p-3">
          {/* Category badge */}
          <span className={`badge bg-${badge} bg-opacity-25 text-${badge} mb-2 align-self-start px-2 py-1`}>
            {book.category}
          </span>

          <h6 className="card-title text-white fw-bold mb-1 lh-sm">{book.title}</h6>
          <p className="text-muted small mb-3">{book.author}</p>

          <div className="mt-auto">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="text-muted small">ISBN: {book.isbn}</span>
              <span
                className={`badge ${book.available > 0 ? 'bg-success' : 'bg-danger'} bg-opacity-75`}
              >
                {book.available > 0 ? `${book.available} avail.` : 'Unavailable'}
              </span>
            </div>

            {onBorrow && (
              <button
                className="btn btn-sm btn-primary-custom w-100 fw-bold"
                disabled={book.available === 0}
                onClick={() => onBorrow(book._id)}
              >
                {book.available > 0 ? 'Borrow' : 'No Copies'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookCard;
