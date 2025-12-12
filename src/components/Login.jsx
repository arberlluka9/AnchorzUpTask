import { useState } from 'react';
import '../App.css';

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Enter any email and password to continue (mock auth).');
      return;
    }
    onLogin({ email });
  };

  return (
    <div className="login-shell">
      <div className="login-card">
        <div>
          <div className="brand">
            <div className="brand-mark">A</div>
            <div>Anchor Analytics</div>
          </div>
          <h1>Welcome back</h1>
          <p>Mock login protects the dashboard route.</p>
        </div>
        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 12 }}>
          <input
            className="input"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
          />
          <input
            className="input"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
          />
          {error ? (
            <div style={{ color: '#b91c1c', fontSize: 13 }}>{error}</div>
          ) : null}
          <button className="button" type="submit">
            Enter dashboard
          </button>
        </form>
        <p style={{ fontSize: 12, color: '#475569' }}>
          Tip: any credentials work; session stored in localStorage.
        </p>
      </div>
    </div>
  );
}

