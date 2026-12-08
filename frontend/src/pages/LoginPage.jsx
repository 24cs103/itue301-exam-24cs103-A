import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function LoginPage() {
  const { customer, token, role, login, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState('customer');
  const [error, setError] = useState('');

  const getDestinationForRole = (targetRole) => {
    const requestedPath = location.state?.from?.pathname;
    if (requestedPath && requestedPath !== '/') {
      if (targetRole === 'agent') {
        return '/agent';
      }
      if (requestedPath !== '/agent') {
        return requestedPath;
      }
    }
    return targetRole === 'agent' ? '/agent' : '/my-parcels';
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError('Email address is required.');
      return;
    }
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password.trim()) {
      setError('Password is required.');
      return;
    }
    if (password.trim().length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    const session = login({
      email: trimmedEmail,
      role: selectedRole,
    });

    navigate(getDestinationForRole(session.role), { replace: true });
  };

  const handleDemoLogin = (demoRole) => {
    setError('');
    const session = login({
      email:
        demoRole === 'agent'
          ? 'agent.demo@swiftparcel.local'
          : 'customer.demo@swiftparcel.local',
      name: demoRole === 'agent' ? 'Riya Sharma (Demo)' : 'Aarav Patel (Demo)',
      role: demoRole,
    });
    navigate(session.role === 'agent' ? '/agent' : '/my-parcels', {
      replace: true,
    });
  };

  return (
    <section className="auth-layout">
      <div className="auth-hero">
        <span className="eyebrow">SwiftParcel Courier System</span>
        <h1>Fast, reliable parcel booking &amp; live tracking.</h1>
        <p className="auth-hero__subtitle">
          Calculate instant shipping tariffs, schedule standard or express
          dispatches, and monitor parcel milestones from booking to delivery.
        </p>

        <div className="auth-highlights">
          <div className="auth-highlight">
            <strong>Live Tariff Preview</strong>
            <span>Standard: ₹50 + ₹20/kg · Express: 1.5× priority rate</span>
          </div>
          <div className="auth-highlight">
            <strong>Role-Aware Workspace</strong>
            <span>Customer booking &amp; tracking plus lazy-loaded Agent Panel</span>
          </div>
        </div>
      </div>

      <div className="card auth-card">
        {token && customer ? (
          <div className="form-stack">
            <div className="card__header">
              <h2>Active Demo Session</h2>
              <p>
                Signed in as <strong>{customer.name}</strong> ({customer.email})
                with role <strong>{role}</strong>.
              </p>
            </div>

            <div className="session-actions">
              <Link
                to={role === 'agent' ? '/agent' : '/my-parcels'}
                className="btn btn-primary btn-full"
              >
                {role === 'agent' ? 'Open Agent Panel' : 'Go to My Parcels'}
              </Link>
              <Link to="/book" className="btn btn-secondary btn-full">
                Book a Parcel
              </Link>
              <button
                type="button"
                className="btn btn-danger-outline btn-full"
                onClick={logout}
              >
                Logout &amp; Switch Account
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="card__header">
              <h2>Sign in to SwiftParcel</h2>
              <p>Enter your credentials or use the temporary Task 1 demo login.</p>
            </div>

            {error && (
              <div className="alert alert-error" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="form-stack" noValidate>
              <div className="form-field">
                <label htmlFor="login-email">Email Address</label>
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="login-password">Password</label>
                <input
                  id="login-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  autoComplete="current-password"
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="login-role">Demo Session Role</label>
                <select
                  id="login-role"
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                >
                  <option value="customer">Customer</option>
                  <option value="agent">Courier Agent</option>
                </select>
              </div>

              <button type="submit" className="btn btn-primary btn-full">
                Login
              </button>
            </form>

            <div className="demo-divider">
              <span>Temporary Frontend Demo Login (Task 1 Only)</span>
            </div>

            <div className="demo-notice">
              Client-side demo session for route &amp; UI testing. Backend JWT
              authentication will be added in later tasks.
            </div>

            <div className="demo-grid">
              <button
                type="button"
                className="demo-btn"
                onClick={() => handleDemoLogin('customer')}
              >
                <span className="demo-btn__title">Demo Customer</span>
                <span className="demo-btn__meta">Test /book &amp; /my-parcels</span>
              </button>

              <button
                type="button"
                className="demo-btn"
                onClick={() => handleDemoLogin('agent')}
              >
                <span className="demo-btn__title">Demo Agent</span>
                <span className="demo-btn__meta">Test /agent dispatch hub</span>
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

export default LoginPage;
