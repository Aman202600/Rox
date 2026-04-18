import { useAuth } from '../context/AuthContext';
import { authAPI } from '../api';

const Navbar = () => {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    try { await authAPI.logout(); } catch {}
    logout();
    window.location.href = '/login';
  };

  if (!user) return null;

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <div className="logo-mini">⭐</div>
        <span className="brand-text">StoreRate</span>
      </div>

      <div className="navbar-right">
        <div className="navbar-user">
          <span>👤</span>
          <span>{user.name?.split(' ')[0]}</span>
          <span className={`role-badge ${user.role}`}>
            {user.role === 'store_owner' ? 'Owner' : user.role}
          </span>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
          Sign Out
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
