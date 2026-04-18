import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../api';
import { useAuth } from '../context/AuthContext';
import {
  validateName, validateEmail, validatePassword, validateAddress,
} from '../utils/validators';

const Register = () => {
  const navigate  = useNavigate();
  const { login } = useAuth();

  const [form, setForm]       = useState({ name: '', email: '', password: '', address: '' });
  const [errors, setErrors]   = useState({});
  const [apiErr, setApiErr]   = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    // Real-time validation
    const validators = {
      name:     validateName,
      email:    validateEmail,
      password: validatePassword,
      address:  validateAddress,
    };
    const errMsg = validators[name]?.(value) || '';
    setErrors((er) => ({ ...er, [name]: errMsg }));
    setApiErr('');
  };

  const validate = () => {
    const errs = {
      name:     validateName(form.name),
      email:    validateEmail(form.email),
      password: validatePassword(form.password),
      address:  validateAddress(form.address),
    };
    return Object.fromEntries(Object.entries(errs).filter(([, v]) => v));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    try {
      const res = await authAPI.register(form);
      const { token, user } = res.data.data;
      login(user, token);
      navigate('/user/dashboard', { replace: true });
    } catch (err) {
      setApiErr(err.message);
    } finally {
      setLoading(false);
    }
  };

  const Field = ({ id, label, type = 'text', placeholder, autoComplete }) => (
    <div className="form-group">
      <label className="form-label" htmlFor={id}>{label}</label>
      <input
        id={id}
        name={id}
        type={type}
        autoComplete={autoComplete}
        className={`form-input ${errors[id] ? 'error' : ''}`}
        placeholder={placeholder}
        value={form[id]}
        onChange={handleChange}
      />
      {errors[id] && <p className="form-error">{errors[id]}</p>}
    </div>
  );

  return (
    <div className="auth-layout">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="logo-icon">⭐</div>
          <span>StoreRate</span>
        </div>

        <h1 className="auth-title">Create account</h1>
        <p className="auth-subtitle">Join StoreRate and start discovering stores</p>

        {apiErr && <div className="alert alert-error">{apiErr}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <Field id="name"     label="Full Name"       placeholder="Enter your full name (20–60 chars)" />
          <Field id="email"    label="Email Address"   placeholder="you@example.com" type="email" autoComplete="email" />
          <Field id="password" label="Password"        placeholder="8–16 chars, 1 uppercase, 1 special" type="password" autoComplete="new-password" />
          <Field id="address"  label="Address (optional)" placeholder="Your address" />

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}
            id="register-submit-btn">
            {loading ? 'Creating account…' : 'Create Account'}
          </button>
        </form>

        <p className="text-muted text-center" style={{ marginTop: 22 }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--clr-primary)', fontWeight: 600 }}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
