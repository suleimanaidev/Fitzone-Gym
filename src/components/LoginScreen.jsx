'use client';

import { useEffect, useRef, useState } from 'react';
import { Storage } from '@/lib/storage';
import { Icon } from './Icons';

export default function LoginScreen({ gymName, onLoginSuccess, notify }) {
  const [username, setUsername] = useState(Storage.ADMIN_CREDENTIALS.username);
  const [password, setPassword] = useState(Storage.ADMIN_CREDENTIALS.password);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const usernameRef = useRef(null);

  useEffect(() => {
    usernameRef.current?.focus();
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    const cleanUser = username.trim();
    if (!cleanUser || !password) {
      setError('Please enter both username and password.');
      return;
    }
    if (Storage.login(cleanUser, password)) {
      setError('');
      setPassword('');
      onLoginSuccess();
    } else {
      setError('Invalid username or password. Please try again.');
    }
  }

  return (
    <section className="login-view" aria-label="Admin login">
      <div className="login-photo" aria-hidden="true">
        <img
          src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=2000&q=80"
          alt=""
          onError={(e) => e.currentTarget.classList.add('is-hidden')}
        />
      </div>
      <div className="login-overlay" aria-hidden="true" />

      <div className="login-card" role="main">
        <div className="login-brand">
          <div className="brand-mark brand-mark--lg">
            <Icon name="dumbbell" />
          </div>
          <div>
            <h1 className="login-gym-name">{gymName}</h1>
            <p className="login-subtitle">Membership Manager</p>
          </div>
        </div>

        <div className="login-heading">
          <h2>Welcome back, Admin</h2>
          <p>Sign in to manage members, fees and daily attendance.</p>
        </div>

        {error && (
          <div className="alert alert--danger" role="alert" id="login-error">
            <Icon name="alert" />
            <span>{error}</span>
          </div>
        )}

        <form id="login-form" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="login-username">Username</label>
            <div className="input-wrap">
              <Icon name="user" className="input-icon" />
              <input
                ref={usernameRef}
                type="text"
                id="login-username"
                name="username"
                className="input input--dark"
                placeholder="Enter username"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck="false"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (error) setError('');
                }}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="login-password">Password</label>
            <div className="input-wrap">
              <Icon name="lock" className="input-icon" />
              <input
                type={showPassword ? 'text' : 'password'}
                id="login-password"
                name="password"
                className="input input--dark input--with-trailing"
                placeholder="Enter password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
              />
              <button
                type="button"
                className="input-trailing-btn"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                title={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((s) => !s)}
              >
                <Icon name={showPassword ? 'eye-off' : 'eye'} />
              </button>
            </div>
          </div>

          <button type="submit" id="login-submit" className="btn btn--primary btn--lg btn--block">
            <span>Login</span>
            <Icon name="arrow-right" />
          </button>
        </form>

        <p className="login-hint">Authorized gym admin only &middot; Session ends when this tab is closed</p>

        <div className="login-demo-creds" id="login-demo-creds">
          <span className="login-demo-creds-title">Testing login</span>
          Username: <strong>{Storage.ADMIN_CREDENTIALS.username}</strong>
          <br />
          Password: <strong>{Storage.ADMIN_CREDENTIALS.password}</strong>
        </div>

        <a className="login-site-link" id="login-site-link" href="/">
          <Icon name="arrow-left" />
          <span>Explore {gymName} website</span>
        </a>
      </div>

      <p className="login-footer">&copy; {new Date().getFullYear()} {gymName} &middot; All data stays on this device</p>
    </section>
  );
}
