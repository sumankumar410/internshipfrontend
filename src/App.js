import { useEffect, useMemo, useState } from 'react';
import './App.css';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_REGEX = /^(?=.{8,})(?=.*[A-Z])(?=.*[a-z])(?=.*\d).*/;

const getSavedUsers = () => {
  try {
    return JSON.parse(localStorage.getItem('neonAuthUsers') || '{}');
  } catch {
    return {};
  }
};

const generateToken = () => `neon-token-${Math.random().toString(36).slice(2)}-${Date.now()}`;

const createToast = (text, type = 'success') => ({
  id: `${type}-${Date.now()}-${Math.random().toString(36).slice(2)}`,
  text,
  type,
});

function App() {
  const [authMode, setAuthMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [dashboardOpen, setDashboardOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState(getSavedUsers);

  useEffect(() => {
    const remembered = localStorage.getItem('neonAuthRemember') === 'true';
    const rememberedEmail = localStorage.getItem('neonAuthRememberEmail') || '';

    if (remembered && rememberedEmail) {
      setEmail(rememberedEmail);
      setRememberMe(true);
    }

    const existingToken = localStorage.getItem('neonAuthToken');
    const activeEmail = localStorage.getItem('neonAuthActiveEmail');
    const activeUser = activeEmail ? getSavedUsers()[activeEmail] : null;

    if (existingToken && activeUser) {
      setCurrentUser(activeUser);
      setDashboardOpen(true);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('neonAuthUsers', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (!toasts.length) return;
    const timer = setTimeout(() => {
      setToasts((current) => current.slice(1));
    }, 3200);
    return () => clearTimeout(timer);
  }, [toasts]);

  const formTitle = useMemo(() => (authMode === 'signup' ? 'Create your account' : 'Welcome Back'), [authMode]);
  const formDescription = useMemo(
    () => (authMode === 'signup' ? 'Join the premium authentication experience.' : 'Login to continue to your dashboard.'),
    [authMode]
  );
  const submitLabel = authMode === 'signup' ? 'Sign up' : 'Login';
  const switchLabel = authMode === 'signup' ? 'Login instead' : 'Create account';
  const footerCopy = authMode === 'signup' ? 'Already registered? Login instantly.' : 'New here? Create your premium account in seconds.';

  const handleToast = (message, type = 'success') => {
    setToasts((current) => [...current, createToast(message, type)]);
  };

const handleSubmit = async (e) => {
  e.preventDefault();

  setLoading(true);

  try {
    const url = authMode === 'signup'
      ? 'https://internshipbackend-1.onrender.com/api/auth/signup'
      : 'https://internshipbackend-1.onrender.com/api/auth/login';

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });

    const data = await res.json();

    if (!res.ok) {
      handleToast(data.msg || "Error", 'error');
      setLoading(false);
      return;
    }

    if (authMode === 'login') {
      localStorage.setItem('token', data.token);
      setCurrentUser(data.user);
      setDashboardOpen(true);
    }

    handleToast(data.msg || "Success");
  } catch (err) {
    handleToast("Server error", 'error');
  }

  setLoading(false);
};
  const handleLogout = () => {
    localStorage.removeItem('neonAuthToken');
    localStorage.removeItem('neonAuthActiveEmail');
    setDashboardOpen(false);
    setCurrentUser(null);
    handleToast('You have been logged out.', 'success');
  };

  return (
    <main className="page-shell">
      <div className="hero-panel">
        <div className="hero-copy">
          <span className="eyebrow">NeonAuth</span>
          <h1>Future-ready access for modern teams.</h1>
          <p>Secure login and signup flows with premium glassmorphism, motion, and clarity designed for high-end digital products.</p>
        </div>
        <div className="hero-metrics">
          <div className="metric-card">
            <span>99.99%</span>
            <small>uptime</small>
          </div>
          <div className="metric-card">
            <span>500ms</span>
            <small>fast auth times</small>
          </div>
          <div className="metric-card">
            <span>24/7</span>
            <small>support ready</small>
          </div>
        </div>
      </div>

      <section className="auth-shell">
        <div className="auth-card glass-card animate-in" id="authCard">
          <div className="auth-header">
            <div>
              <h2>{formTitle}</h2>
              <p>{formDescription}</p>
            </div>
            <button className="mode-toggle" type="button" onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}>
              {switchLabel}
            </button>
          </div>

          <form id="authForm" className="auth-form" autoComplete="off" onSubmit={handleSubmit}>
            {authMode === 'signup' && (
              <div className="field-group">
                <div className="input-wrapper">
                  <span className="input-icon">👤</span>
                  <input
                    type="text"
                    id="nameInput"
                    name="name"
                    placeholder=" "
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                  />
                  <label className="floating-label" htmlFor="nameInput">
                    Full Name
                  </label>
                </div>
              </div>
            )}

            <div className="field-group">
              <div className="input-wrapper">
                <span className="input-icon">✉️</span>
                <input
                  type="email"
                  id="emailInput"
                  name="email"
                  placeholder=" "
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
                <label className="floating-label" htmlFor="emailInput">
                  Email Address
                </label>
              </div>
            </div>

            <div className="field-group">
              <div className="input-wrapper">
                <span className="input-icon">🔒</span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="passwordInput"
                  name="password"
                  placeholder=" "
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
                <button className="password-toggle" type="button" onClick={() => setShowPassword((current) => !current)} aria-label="Toggle password visibility">
                  {showPassword ? '🙈' : '👁️'}
                </button>
                <label className="floating-label" htmlFor="passwordInput">
                  Password
                </label>
              </div>
            </div>

            <div className="form-extra">
              <label className="checkbox-field">
                <input type="checkbox" checked={rememberMe} onChange={(event) => setRememberMe(event.target.checked)} />
                <span>Remember me</span>
              </label>
              <button className="forgot-link" type="button" onClick={() => handleToast('Forgot password flow is coming soon.', 'success')}>
                Forgot password?
              </button>
            </div>

            <button className={`submit-button ${loading ? 'loading' : ''}`} type="submit" disabled={loading}>
              <span className="spinner" />
              <span>{submitLabel}</span>
            </button>
          </form>

          <div className="auth-footer">
            <p>{footerCopy}</p>
          </div>
        </div>
      </section>

      <div className="toast-container">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast ${toast.type}`}>
            {toast.text}
          </div>
        ))}
      </div>

      {dashboardOpen && currentUser && (
        <div className="page-overlay">
          <div className="dashboard-card glass-card slide-in">
            <div className="dashboard-header">
              <div>
                <p className="eyebrow">Dashboard</p>
                <h2>
                  Welcome, <span>{currentUser.name || 'User'}</span>
                </h2>
                <p>You're signed in. Explore the sleek interface and logout anytime.</p>
              </div>
              <button className="logout-button" type="button" onClick={handleLogout}>
                Logout
              </button>
            </div>
            <div className="stats-grid">
              <article className="stat-block">
                <p>Subscription</p>
                <strong>Pro</strong>
              </article>
              <article className="stat-block">
                <p>Last signin</p>
                <strong>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</strong>
              </article>
              <article className="stat-block">
                <p>Status</p>
                <strong>Active</strong>
              </article>
            </div>
            <div className="dashboard-note">
              <p>Enjoy the premium experience. This mock dashboard simulates protected access with token storage and smooth transitions.</p>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default App;
