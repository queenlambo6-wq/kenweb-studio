import React, { useState } from 'react';
import { UserAccount } from '../types/studio';

export type AuthMode = 'login' | 'signup' | 'forgot';

interface AuthModalProps {
  isOpen: boolean;
  initialMode: AuthMode;
  onClose: () => void;
  onAuthSuccess: (user: UserAccount) => void;
}

const USERS_KEY = 'kenweb_studio_users_v1';

function loadUsers(): UserAccount[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? (JSON.parse(raw) as UserAccount[]) : [];
  } catch {
    return [];
  }
}

function saveUsers(users: UserAccount[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function simpleHash(pw: string): string {
  return btoa(unescape(encodeURIComponent(`kw::${pw}`)));
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  initialMode,
  onClose,
  onAuthSuccess,
}) => {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [name, setName] = useState('');
  const [studioName, setStudioName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  React.useEffect(() => {
    setMode(initialMode);
    setError(null);
    setNotice(null);
  }, [initialMode, isOpen]);

  if (!isOpen) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanEmail = email.trim().toLowerCase();
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, password }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.token) localStorage.setItem('kenweb_studio_token_v1', data.token);
        onAuthSuccess({ ...data.user, passwordHash: '' });
        return;
      }
      if (res.status === 401) {
        const errData = await res.json();
        setError(errData.error || 'Invalid email or password.');
        return;
      }
    } catch {
      // backend offline -> local fallback
    }
    const users = loadUsers();
    const found = users.find((u) => u.email === cleanEmail);
    if (!found) {
      setError('No account found with that email. Create a free account to get started.');
      return;
    }
    if (found.passwordHash !== simpleHash(password)) {
      setError('Incorrect password. Try again or use Forgot Password.');
      return;
    }
    onAuthSuccess(found);
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanEmail = email.trim().toLowerCase();
    if (!name.trim() || !cleanEmail || password.length < 6) {
      setError('Please enter your name, a valid email, and a password of at least 6 characters.');
      return;
    }
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: cleanEmail,
          password,
          studioName: studioName.trim() || `${name.trim()}'s Studio`,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.token) localStorage.setItem('kenweb_studio_token_v1', data.token);
        onAuthSuccess({ ...data.user, passwordHash: '' });
        return;
      }
      if (res.status === 409 || res.status === 400) {
        const errData = await res.json();
        setError(errData.error || 'Unable to create account.');
        return;
      }
    } catch {
      // backend offline -> local fallback
    }
    const users = loadUsers();
    if (users.some((u) => u.email === cleanEmail)) {
      setError('An account with this email already exists. Please sign in.');
      return;
    }
    const newUser: UserAccount = {
      id: `usr-${Date.now().toString(36)}`,
      name: name.trim(),
      email: cleanEmail,
      studioName: studioName.trim() || `${name.trim()}'s Studio`,
      passwordHash: simpleHash(password),
      createdAt: new Date().toISOString(),
    };
    saveUsers([...users, newUser]);
    onAuthSuccess(newUser);
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || newPassword.length < 6) {
      setError('Enter your account email and a new password (at least 6 characters).');
      return;
    }
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, newPassword }),
      });
      if (res.ok) {
        setNotice('Password updated on server! You can now sign in with your new password.');
        setPassword('');
        setNewPassword('');
        setMode('login');
        return;
      }
      if (res.status === 404) {
        setError('No account matches that email address.');
        return;
      }
    } catch {
      // backend offline -> local fallback
    }
    const users = loadUsers();
    const idx = users.findIndex((u) => u.email === cleanEmail);
    if (idx < 0) {
      setError('No local account matches that email address.');
      return;
    }
    users[idx] = { ...users[idx], passwordHash: simpleHash(newPassword) };
    saveUsers(users);
    setNotice('Password updated! You can now sign in with your new password.');
    setPassword('');
    setNewPassword('');
    setMode('login');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-light-on-surface/55 backdrop-blur-sm p-gutter-lg"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl border border-light-outline-variant bg-light-surface-container-lowest shadow-2xl overflow-hidden animate-kw-enter"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Accent Header */}
        <div className="px-gutter-xl py-gutter-lg bg-light-inverse-surface text-light-inverse-on-surface flex items-center justify-between">
          <div className="flex items-center gap-gutter-sm">
            <span className="w-8 h-8 rounded bg-brand-cyan text-white inline-flex items-center justify-center font-headline text-title-md">
              K
            </span>
            <div>
              <h2 className="font-headline text-headline-md leading-tight">
                {mode === 'login'
                  ? 'Welcome Back'
                  : mode === 'signup'
                  ? 'Create Your Studio Account'
                  : 'Reset Password'}
              </h2>
              <p className="font-body text-body-sm text-light-inverse-on-surface/70">
                Kenweb Studio · Offline Visual Web Designer
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close authentication modal"
            className="w-8 h-8 rounded inline-flex items-center justify-center text-white/70 hover:bg-white/10 hover:text-white"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Mode Switch Tabs */}
        <div className="grid grid-cols-2 border-b border-light-outline-variant bg-light-surface-container-low">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={`py-2.5 font-body text-label-lg transition-colors ${
              mode === 'login'
                ? 'bg-light-surface-container-lowest text-light-primary border-b-2 border-light-primary'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError(null);
            }}
            className={`py-2.5 font-body text-label-lg transition-colors ${
              mode === 'signup'
                ? 'bg-light-surface-container-lowest text-light-primary border-b-2 border-light-primary'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Create Account
          </button>
        </div>

        <div className="p-gutter-xl flex flex-col gap-gutter-md">
          {error && (
            <div className="rounded border border-light-error bg-light-error-container px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-error-container">
              {error}
            </div>
          )}
          {notice && (
            <div className="rounded border border-success bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-sm text-success">
              {notice}
            </div>
          )}

          {mode === 'login' && (
            <form onSubmit={handleLogin} className="flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-1">
                <span className="font-body text-label-md text-light-on-surface">Email Address</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@studio.com"
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-2 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <span className="font-body text-label-md text-light-on-surface">Password</span>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('forgot');
                      setError(null);
                    }}
                    className="font-body text-body-sm text-light-primary hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-2 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                />
              </label>

              <button
                type="submit"
                className="w-full py-2.5 rounded bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container transition-colors"
              >
                Sign In to Studio
              </button>
            </form>
          )}

          {mode === 'signup' && (
            <form onSubmit={handleSignup} className="flex flex-col gap-gutter-md">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                <label className="flex flex-col gap-1">
                  <span className="font-body text-label-md text-light-on-surface">Full Name</span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Morgan"
                    className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-2 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-body text-label-md text-light-on-surface">Studio / Brand</span>
                  <input
                    type="text"
                    value={studioName}
                    onChange={(e) => setStudioName(e.target.value)}
                    placeholder="Optional"
                    className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-2 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-body text-label-md text-light-on-surface">Email Address</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@studio.com"
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-2 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-body text-label-md text-light-on-surface">Password (min 6 chars)</span>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a secure password"
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-2 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                />
              </label>

              <button
                type="submit"
                className="w-full py-2.5 rounded bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container transition-colors"
              >
                Create Account &amp; Launch Studio
              </button>
            </form>
          )}

          {mode === 'forgot' && (
            <form onSubmit={handleForgot} className="flex flex-col gap-gutter-md">
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Enter your registered email and choose a new password to immediately recover your local studio account.
              </p>
              <label className="flex flex-col gap-1">
                <span className="font-body text-label-md text-light-on-surface">Account Email</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@studio.com"
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-2 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-body text-label-md text-light-on-surface">New Password</span>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-2 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                />
              </label>
              <div className="flex items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className="px-gutter-md py-2 rounded border border-light-outline-variant text-light-on-surface font-body text-label-md"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container"
                >
                  Update Password
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
