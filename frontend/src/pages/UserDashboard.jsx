import { useState, useEffect, useCallback } from 'react';
import Navbar from '../components/Navbar';
import Modal from '../components/Modal';
import { userAPI } from '../api';

/* ── Star Selector (interactive) ─────────────────────────────── */
const StarSelector = ({ value, onChange }) => (
  <div className="stars" style={{ gap: 6 }}>
    {[1,2,3,4,5].map(n => (
      <span
        key={n}
        className={`star interactive ${n <= value ? 'filled' : ''}`}
        onClick={() => onChange(n)}
        role="button"
        aria-label={`Rate ${n} star${n > 1 ? 's' : ''}`}
      >
        {n <= value ? '★' : '☆'}
      </span>
    ))}
  </div>
);

/* ── Star Display (static) ────────────────────────────────────── */
const StarDisplay = ({ value, size = 16 }) => (
  <span style={{ fontSize: size }}>
    {[1,2,3,4,5].map(n => (
      <span key={n} style={{ color: n <= Math.round(value || 0) ? 'var(--clr-star)' : 'var(--clr-border)' }}>
        ★
      </span>
    ))}
  </span>
);

/* ── Rating Modal ─────────────────────────────────────────────── */
const RatingModal = ({ store, onClose, onSaved }) => {
  const [rating,  setRating]  = useState(store.userRating || 0);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  const isUpdate = !!store.ratingId;

  const handleSubmit = async () => {
    if (!rating) { setError('Please select a rating.'); return; }
    setLoading(true);
    try {
      if (isUpdate) {
        await userAPI.updateRating(store.ratingId, { rating });
      } else {
        await userAPI.submitRating({ storeId: store.id, rating });
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal title={isUpdate ? 'Update Your Rating' : 'Rate This Store'} onClose={onClose}>
      <div style={{ textAlign: 'center' }}>
        <p style={{ marginBottom: 6, fontWeight: 600, fontSize: '1.05rem' }}>{store.name}</p>
        <p className="text-muted" style={{ marginBottom: 24 }}>{store.address}</p>

        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 24 }}>
          <StarSelector value={rating} onChange={setRating} />
        </div>

        <p style={{ marginBottom: 24, color: 'var(--clr-text-muted)', fontSize: '.9rem' }}>
          {rating ? `You selected ${rating} star${rating > 1 ? 's' : ''}` : 'Click a star to rate'}
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <button className="btn btn-primary btn-block" onClick={handleSubmit} disabled={loading}>
          {loading ? 'Saving…' : isUpdate ? 'Update Rating' : 'Submit Rating'}
        </button>
      </div>
    </Modal>
  );
};

/* ── Store Card ───────────────────────────────────────────────── */
const StoreCard = ({ store, onRate }) => (
  <div className="store-card">
    <div className="store-card-header">
      <div className="store-card-name">{store.name}</div>
      <div className="store-card-address">📍 {store.address || 'No address provided'}</div>
    </div>

    <div className="store-card-rating">
      <StarDisplay value={store.avgRating} />
      <span style={{ color: 'var(--clr-text-muted)', fontSize: '.82rem' }}>
        {store.avgRating ? `${Number(store.avgRating).toFixed(1)} avg` : 'No ratings yet'}
      </span>
    </div>

    <div className="store-card-footer">
      <div>
        {store.userRating ? (
          <span style={{ fontSize: '.82rem', color: 'var(--clr-text-muted)' }}>
            Your rating:{' '}
            <span style={{ color: 'var(--clr-star)', fontWeight: 600 }}>
              {'★'.repeat(store.userRating)}
            </span>
          </span>
        ) : (
          <span style={{ fontSize: '.82rem', color: 'var(--clr-text-muted)' }}>
            Not rated yet
          </span>
        )}
      </div>
      <button className="btn btn-primary btn-sm" onClick={() => onRate(store)}>
        {store.userRating ? '✏️ Edit Rating' : '⭐ Rate Store'}
      </button>
    </div>
  </div>
);

/* ── User Dashboard ───────────────────────────────────────────── */
const UserDashboard = () => {
  const [stores,        setStores]        = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [selectedStore, setSelectedStore] = useState(null);
  const [filters,       setFilters]       = useState({ name: '', address: '' });

  const fetchStores = useCallback(async () => {
    setLoading(true);
    try {
      const r = await userAPI.getStores(filters);
      setStores(r.data.data);
    } catch {} finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { fetchStores(); }, []); // initial load without filters

  const handleSearch = (e) => {
    e.preventDefault();
    fetchStores();
  };

  return (
    <div className="page-wrapper">
      <Navbar />
      <div className="dashboard-layout">
        <div className="dashboard-header">
          <h1>Store Explorer</h1>
          <p>Discover and rate stores in your area</p>
        </div>

        {/* Search bar */}
        <form onSubmit={handleSearch} style={{ display:'flex', gap:12, flexWrap:'wrap', marginBottom:28 }}>
          <input
            className="form-input"
            placeholder="Search by store name…"
            value={filters.name}
            onChange={e => setFilters(f => ({ ...f, name: e.target.value }))}
            style={{ flex: 1, minWidth: 180 }}
            id="search-name"
          />
          <input
            className="form-input"
            placeholder="Search by address…"
            value={filters.address}
            onChange={e => setFilters(f => ({ ...f, address: e.target.value }))}
            style={{ flex: 1, minWidth: 180 }}
            id="search-address"
          />
          <button type="submit" className="btn btn-primary" id="search-stores-btn">
            🔍 Search
          </button>
          <button type="button" className="btn btn-ghost"
            onClick={() => { setFilters({ name:'', address:'' }); setTimeout(fetchStores, 0); }}>
            Clear
          </button>
        </form>

        {/* Store Grid */}
        {loading ? (
          <div className="spinner-wrapper"><div className="spinner" /></div>
        ) : stores.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🏪</div>
            <p>No stores found. Try adjusting the search filters.</p>
          </div>
        ) : (
          <div className="store-grid">
            {stores.map(store => (
              <StoreCard key={store.id} store={store} onRate={setSelectedStore} />
            ))}
          </div>
        )}
      </div>

      {/* Rating Modal */}
      {selectedStore && (
        <RatingModal
          store={selectedStore}
          onClose={() => setSelectedStore(null)}
          onSaved={fetchStores}
        />
      )}
    </div>
  );
};

export default UserDashboard;
