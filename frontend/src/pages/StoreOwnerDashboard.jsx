import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Table from '../components/Table';
import { ownerAPI, authAPI } from '../api';
import { validatePassword } from '../utils/validators';

/* ── Star Display ─────────────────────────────────────────────── */
const StarDisplay = ({ value }) => (
  <span style={{ fontSize: 22 }}>
    {[1,2,3,4,5].map(n => (
      <span key={n} style={{ color: n <= Math.round(value || 0) ? 'var(--clr-star)' : 'var(--clr-border)' }}>
        ★
      </span>
    ))}
  </span>
);

/* ── Change Password Form ─────────────────────────────────────── */
const ChangePasswordForm = () => {
  const [form, setForm]     = useState({ oldPassword:'', newPassword:'' });
  const [errors, setErrors] = useState({});
  const [apiErr, setApiErr] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    setErrors(er => ({ ...er, [name]: '' }));
    setApiErr('');
    setSuccess('');
  };

  const validate = () => {
    const errs = {};
    if (!form.oldPassword) errs.oldPassword = 'Old password is required.';
    const pe = validatePassword(form.newPassword);
    if (pe) errs.newPassword = pe;
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      await authAPI.changePassword(form);
      setSuccess('Password changed successfully!');
      setForm({ oldPassword:'', newPassword:'' });
    } catch (err) {
      setApiErr(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card" style={{ maxWidth: 460 }}>
      <h3 style={{ marginBottom: 20, fontWeight: 700 }}>🔒 Change Password</h3>
      {apiErr   && <div className="alert alert-error">{apiErr}</div>}
      {success  && <div className="alert alert-success">{success}</div>}
      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label className="form-label">Current Password</label>
          <input name="oldPassword" type="password" className={`form-input ${errors.oldPassword ? 'error' : ''}`}
            placeholder="Your current password" value={form.oldPassword} onChange={handleChange} />
          {errors.oldPassword && <p className="form-error">{errors.oldPassword}</p>}
        </div>
        <div className="form-group">
          <label className="form-label">New Password</label>
          <input name="newPassword" type="password" className={`form-input ${errors.newPassword ? 'error' : ''}`}
            placeholder="8–16 chars, 1 uppercase, 1 special" value={form.newPassword} onChange={handleChange} />
          {errors.newPassword && <p className="form-error">{errors.newPassword}</p>}
        </div>
        <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
          {loading ? 'Updating…' : 'Update Password'}
        </button>
      </form>
    </div>
  );
};

/* ── Store Owner Dashboard ────────────────────────────────────── */
const StoreOwnerDashboard = () => {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  useEffect(() => {
    ownerAPI.getDashboard()
      .then(r => setData(r.data.data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const ratingColumns = [
    { key:'userName',  label:'Customer',    render: v => <strong>{v}</strong> },
    { key:'rating',    label:'Rating',      render: v => (
        <span style={{ color: 'var(--clr-star)', fontWeight: 700 }}>
          {'★'.repeat(v)}{'☆'.repeat(5-v)} &nbsp; {v}/5
        </span>
      )
    },
    { key:'createdAt', label:'Date', render: v => new Date(v).toLocaleDateString() },
  ];

  if (loading) return (
    <div className="page-wrapper">
      <Navbar />
      <div className="spinner-wrapper" style={{ marginTop: 80 }}>
        <div className="spinner" />
      </div>
    </div>
  );

  if (error) return (
    <div className="page-wrapper">
      <Navbar />
      <div className="dashboard-layout">
        <div className="alert alert-error">{error}</div>
      </div>
    </div>
  );

  return (
    <div className="page-wrapper">
      <Navbar />
      <div className="dashboard-layout">
        <div className="dashboard-header">
          <h1>Store Owner Dashboard</h1>
          <p>{data?.store?.name}</p>
        </div>

        {/* Stats Row */}
        <div className="stat-grid" style={{ marginBottom: 28 }}>
          <div className="stat-card">
            <div className="stat-icon yellow">⭐</div>
            <div>
              <div className="stat-num">{data?.avgRating ? Number(data.avgRating).toFixed(1) : '—'}</div>
              <div className="stat-label">Average Rating</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon purple">📊</div>
            <div>
              <div className="stat-num">{data?.totalRatings ?? 0}</div>
              <div className="stat-label">Total Ratings</div>
            </div>
          </div>
        </div>

        {/* Avg Rating Showcase */}
        <div className="avg-rating-box" style={{ marginBottom: 28 }}>
          <div className="avg-rating-number">
            {data?.avgRating ? Number(data.avgRating).toFixed(1) : 'No ratings'}
          </div>
          {data?.avgRating && (
            <div style={{ marginTop: 10 }}>
              <StarDisplay value={data.avgRating} />
            </div>
          )}
          <div className="avg-rating-label">
            Based on {data?.totalRatings ?? 0} customer rating{data?.totalRatings !== 1 ? 's' : ''}
          </div>
        </div>

        {/* Store Info */}
        <div className="card" style={{ marginBottom: 28 }}>
          <h3 style={{ marginBottom:16, fontWeight:700 }}>🏪 Your Store</h3>
          {[
            ['Name',    data?.store?.name ],
            ['Email',   data?.store?.email],
            ['Address', data?.store?.address || '—'],
          ].map(([label, val]) => (
            <div className="detail-row" key={label}>
              <span className="detail-label">{label}</span>
              <span>{val}</span>
            </div>
          ))}
        </div>

        {/* Ratings Table */}
        <div className="card" style={{ marginBottom: 28 }}>
          <h3 style={{ marginBottom:16, fontWeight:700 }}>📋 Customer Ratings</h3>
          <Table columns={ratingColumns} data={data?.ratingsList || []} />
        </div>

        {/* Change Password */}
        <ChangePasswordForm />
      </div>
    </div>
  );
};

export default StoreOwnerDashboard;
