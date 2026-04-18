import { useState, useEffect, useCallback } from 'react';
import Navbar from '../components/Navbar';
import Table from '../components/Table';
import Modal from '../components/Modal';
import { adminAPI } from '../api';
import {
  validateName, validateEmail, validatePassword, validateAddress,
} from '../utils/validators';

/* ── helpers ──────────────────────────────────────────────────── */
const ROLE_LABELS = { admin: 'Admin', user: 'User', store_owner: 'Store Owner' };

const StarDisplay = ({ value }) => (
  <span style={{ color: 'var(--clr-star)' }}>
    {'★'.repeat(Math.round(value || 0))}{'☆'.repeat(5 - Math.round(value || 0))}
    {' '}
    <span style={{ color: 'var(--clr-text-muted)', fontSize: '.8rem' }}>
      {value ? Number(value).toFixed(1) : 'No ratings'}
    </span>
  </span>
);

/* ── Sub-forms ────────────────────────────────────────────────── */
const AddUserForm = ({ onSuccess }) => {
  const [form, setForm]     = useState({ name:'', email:'', password:'', address:'', role:'user' });
  const [errors, setErrors] = useState({});
  const [apiErr, setApiErr] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    setErrors(er => ({ ...er, [name]: '' }));
    setApiErr('');
    setSuccess('');
  };

  const validate = () => {
    const errs = {};
    const ne = validateName(form.name);       if (ne) errs.name = ne;
    const ee = validateEmail(form.email);     if (ee) errs.email = ee;
    const pe = validatePassword(form.password); if (pe) errs.password = pe;
    const ae = validateAddress(form.address); if (ae) errs.address = ae;
    if (!form.role) errs.role = 'Role is required.';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      await adminAPI.createUser(form);
      setSuccess('User created successfully!');
      setForm({ name:'', email:'', password:'', address:'', role:'user' });
      onSuccess?.();
    } catch (err) { setApiErr(err.message); }
    finally { setLoading(false); }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      {apiErr   && <div className="alert alert-error">{apiErr}</div>}
      {success  && <div className="alert alert-success">{success}</div>}
      {[
        { id:'name',     label:'Full Name',    type:'text',     ph:'Min 20 characters' },
        { id:'email',    label:'Email',         type:'email',    ph:'user@example.com'  },
        { id:'password', label:'Password',      type:'password', ph:'8–16 chars, 1 upper, 1 special' },
        { id:'address',  label:'Address',       type:'text',     ph:'Optional' },
      ].map(f => (
        <div className="form-group" key={f.id}>
          <label className="form-label">{f.label}</label>
          <input name={f.id} type={f.type} placeholder={f.ph}
            className={`form-input ${errors[f.id] ? 'error' : ''}`}
            value={form[f.id]} onChange={handleChange} />
          {errors[f.id] && <p className="form-error">{errors[f.id]}</p>}
        </div>
      ))}
      <div className="form-group">
        <label className="form-label">Role</label>
        <select name="role" className="form-select" value={form.role} onChange={handleChange}>
          <option value="user">User</option>
          <option value="store_owner">Store Owner</option>
          <option value="admin">Admin</option>
        </select>
      </div>
      <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
        {loading ? 'Creating…' : 'Create User'}
      </button>
    </form>
  );
};

const AddStoreForm = ({ onSuccess }) => {
  const [form, setForm]     = useState({ name:'', email:'', address:'', owner_id:'' });
  const [errors, setErrors] = useState({});
  const [apiErr, setApiErr] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    setErrors(er => ({ ...er, [name]: '' }));
    setApiErr('');
    setSuccess('');
  };

  const validate = () => {
    const errs = {};
    const ne = validateName(form.name);   if (ne) errs.name = ne;
    const ee = validateEmail(form.email); if (ee) errs.email = ee;
    const ae = validateAddress(form.address); if (ae) errs.address = ae;
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      await adminAPI.createStore({
        ...form,
        owner_id: form.owner_id ? Number(form.owner_id) : undefined,
      });
      setSuccess('Store created successfully!');
      setForm({ name:'', email:'', address:'', owner_id:'' });
      onSuccess?.();
    } catch (err) { setApiErr(err.message); }
    finally { setLoading(false); }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      {apiErr  && <div className="alert alert-error">{apiErr}</div>}
      {success && <div className="alert alert-success">{success}</div>}
      {[
        { id:'name',     label:'Store Name', type:'text',  ph:'Min 20 characters' },
        { id:'email',    label:'Email',       type:'email', ph:'store@example.com' },
        { id:'address',  label:'Address',     type:'text',  ph:'Optional'          },
        { id:'owner_id', label:'Owner User ID (optional)', type:'number', ph:'Leave blank if none' },
      ].map(f => (
        <div className="form-group" key={f.id}>
          <label className="form-label">{f.label}</label>
          <input name={f.id} type={f.type} placeholder={f.ph}
            className={`form-input ${errors[f.id] ? 'error' : ''}`}
            value={form[f.id]} onChange={handleChange} />
          {errors[f.id] && <p className="form-error">{errors[f.id]}</p>}
        </div>
      ))}
      <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
        {loading ? 'Creating…' : 'Create Store'}
      </button>
    </form>
  );
};

/* ── User Detail Modal ────────────────────────────────────────── */
const UserDetailModal = ({ userId, onClose }) => {
  const [user, setUser]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getUserById(userId)
      .then(r => setUser(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [userId]);

  return (
    <Modal title="User Details" onClose={onClose}>
      {loading ? (
        <div className="spinner-wrapper"><div className="spinner" /></div>
      ) : user ? (
        <div>
          {[
            ['Name',    user.name],
            ['Email',   user.email],
            ['Role',    ROLE_LABELS[user.role]],
            ['Address', user.address || '—'],
            ['Joined',  new Date(user.created_at).toLocaleDateString()],
          ].map(([label, val]) => (
            <div className="detail-row" key={label}>
              <span className="detail-label">{label}</span>
              <span>{val}</span>
            </div>
          ))}
          {user.role === 'store_owner' && (
            <div className="detail-row">
              <span className="detail-label">Avg Rating</span>
              <StarDisplay value={user.avgRating} />
            </div>
          )}
        </div>
      ) : (
        <p className="text-muted">User not found.</p>
      )}
    </Modal>
  );
};

/* ── Main Dashboard ───────────────────────────────────────────── */
const AdminDashboard = () => {
  const [tab, setTab]           = useState('users');
  const [stats, setStats]       = useState(null);
  const [users, setUsers]       = useState([]);
  const [stores, setStores]     = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [loadingStores, setLoadingStores] = useState(false);

  // Filters
  const [userFilters,  setUserFilters]  = useState({ name:'', email:'', address:'', role:'' });
  const [storeFilters, setStoreFilters] = useState({ name:'', email:'', address:'' });

  const fetchStats = useCallback(async () => {
    try {
      const r = await adminAPI.getDashboard();
      setStats(r.data.data);
    } catch {} finally { setLoadingStats(false); }
  }, []);

  const fetchUsers = useCallback(async () => {
    setLoadingUsers(true);
    try {
      const r = await adminAPI.getUsers(userFilters);
      setUsers(r.data.data);
    } catch {} finally { setLoadingUsers(false); }
  }, [userFilters]);

  const fetchStores = useCallback(async () => {
    setLoadingStores(true);
    try {
      const r = await adminAPI.getStores(storeFilters);
      setStores(r.data.data);
    } catch {} finally { setLoadingStores(false); }
  }, [storeFilters]);

  useEffect(() => { fetchStats(); }, [fetchStats]);
  useEffect(() => { if (tab === 'users')  fetchUsers();  }, [tab, fetchUsers]);
  useEffect(() => { if (tab === 'stores') fetchStores(); }, [tab, fetchStores]);

  const userColumns = [
    { key:'name',       label:'Name',    render: v => <strong>{v}</strong> },
    { key:'email',      label:'Email'   },
    { key:'address',    label:'Address', render: v => v || '—' },
    { key:'role',       label:'Role',    render: v => (
      <span className={`role-badge ${v}`}>{ROLE_LABELS[v]}</span>
    )},
    { key:'created_at', label:'Joined',  render: v => new Date(v).toLocaleDateString() },
  ];

  const storeColumns = [
    { key:'name',       label:'Name',    render: v => <strong>{v}</strong> },
    { key:'email',      label:'Email'   },
    { key:'address',    label:'Address', render: v => v || '—' },
    { key:'avgRating',  label:'Avg Rating', render: v => <StarDisplay value={v} /> },
    { key:'created_at', label:'Created', render: v => new Date(v).toLocaleDateString() },
  ];

  const TABS = [
    { id:'users',     label:'👥 Users'      },
    { id:'stores',    label:'🏪 Stores'     },
    { id:'add-user',  label:'➕ Add User'   },
    { id:'add-store', label:'➕ Add Store'  },
  ];

  return (
    <div className="page-wrapper">
      <Navbar />
      <div className="dashboard-layout">
        {/* Header */}
        <div className="dashboard-header">
          <h1>Admin Dashboard</h1>
          <p>Manage users, stores, and platform metrics</p>
        </div>

        {/* Stat Cards */}
        <div className="stat-grid">
          {[
            { icon:'👥', label:'Total Users',   key:'totalUsers',   cls:'purple' },
            { icon:'🏪', label:'Total Stores',  key:'totalStores',  cls:'green'  },
            { icon:'⭐', label:'Total Ratings', key:'totalRatings', cls:'yellow' },
          ].map(s => (
            <div className="stat-card" key={s.key}>
              <div className={`stat-icon ${s.cls}`}>{s.icon}</div>
              <div>
                <div className="stat-num">
                  {loadingStats ? '—' : (stats?.[s.key] ?? 0)}
                </div>
                <div className="stat-label">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="tabs">
          {TABS.map(t => (
            <button key={t.id} className={`tab-btn ${tab === t.id ? 'active' : ''}`}
              onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Users List */}
        {tab === 'users' && (
          <div className="card">
            <div className="filter-bar">
              {[
                { key:'name',    ph:'Filter by name…'    },
                { key:'email',   ph:'Filter by email…'   },
                { key:'address', ph:'Filter by address…' },
              ].map(f => (
                <input key={f.key} className="form-input" placeholder={f.ph}
                  value={userFilters[f.key]}
                  onChange={e => setUserFilters(x => ({ ...x, [f.key]: e.target.value }))}
                />
              ))}
              <select className="form-select" style={{ maxWidth:160 }}
                value={userFilters.role}
                onChange={e => setUserFilters(x => ({ ...x, role: e.target.value }))}>
                <option value="">All Roles</option>
                <option value="admin">Admin</option>
                <option value="user">User</option>
                <option value="store_owner">Store Owner</option>
              </select>
              <button className="btn btn-primary btn-sm" onClick={fetchUsers}>Search</button>
            </div>
            {loadingUsers
              ? <div className="spinner-wrapper"><div className="spinner" /></div>
              : <Table columns={userColumns} data={users}
                  onRowClick={row => setSelectedUser(row.id)} />
            }
          </div>
        )}

        {/* Stores List */}
        {tab === 'stores' && (
          <div className="card">
            <div className="filter-bar">
              {[
                { key:'name',    ph:'Filter by name…'    },
                { key:'email',   ph:'Filter by email…'   },
                { key:'address', ph:'Filter by address…' },
              ].map(f => (
                <input key={f.key} className="form-input" placeholder={f.ph}
                  value={storeFilters[f.key]}
                  onChange={e => setStoreFilters(x => ({ ...x, [f.key]: e.target.value }))}
                />
              ))}
              <button className="btn btn-primary btn-sm" onClick={fetchStores}>Search</button>
            </div>
            {loadingStores
              ? <div className="spinner-wrapper"><div className="spinner" /></div>
              : <Table columns={storeColumns} data={stores} />
            }
          </div>
        )}

        {/* Add User */}
        {tab === 'add-user' && (
          <div className="card" style={{ maxWidth: 520 }}>
            <h2 style={{ marginBottom: 20, fontSize: '1.1rem', fontWeight: 700 }}>
              Create New User
            </h2>
            <AddUserForm onSuccess={() => { fetchStats(); setTab('users'); }} />
          </div>
        )}

        {/* Add Store */}
        {tab === 'add-store' && (
          <div className="card" style={{ maxWidth: 520 }}>
            <h2 style={{ marginBottom: 20, fontSize: '1.1rem', fontWeight: 700 }}>
              Create New Store
            </h2>
            <AddStoreForm onSuccess={() => { fetchStats(); setTab('stores'); }} />
          </div>
        )}
      </div>

      {/* User Detail Modal */}
      {selectedUser && (
        <UserDetailModal userId={selectedUser} onClose={() => setSelectedUser(null)} />
      )}
    </div>
  );
};

export default AdminDashboard;
