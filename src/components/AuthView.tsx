import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Loader2, LockKeyhole, Mail, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  AuthApiError,
  confirmPasswordReset,
  requestPasswordReset,
  verifyEmailToken,
} from '../lib/authClient';
import { COUNTRIES } from '../data/monetizationData';
import { WukuzaLogo } from './WukuzaLogo';

type Panel = 'login' | 'register' | 'forgot' | 'reset' | 'verify';

const errorMessage = (error: unknown): string =>
  error instanceof AuthApiError || error instanceof Error
    ? error.message
    : 'Something went wrong. Please try again.';

const readTokenParam = (key: string): string | null => {
  if (typeof window === 'undefined') return null;
  return new URLSearchParams(window.location.search).get(key);
};

const clearTokenParams = (): void => {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  url.searchParams.delete('reset_token');
  url.searchParams.delete('verify_token');
  window.history.replaceState({}, '', url.pathname + (url.search || '') + url.hash);
};

export function AuthView() {
  const { login, register } = useAuth();
  const initialReset = readTokenParam('reset_token');
  const initialVerify = readTokenParam('verify_token');

  const [panel, setPanel] = useState<Panel>(
    initialReset ? 'reset' : initialVerify ? 'verify' : 'login'
  );
  const [resetToken, setResetToken] = useState(initialReset ?? '');
  const [verifyToken, setVerifyToken] = useState(initialVerify ?? '');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [countryCode, setCountryCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (panel !== 'reset' && panel !== 'verify') clearTokenParams();
  }, [panel]);

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await action();
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setBusy(false);
    }
  };

  const handleLogin = (event: FormEvent) => {
    event.preventDefault();
    void run(async () => {
      await login({ email: email.trim(), password });
    });
  };

  const handleRegister = (event: FormEvent) => {
    event.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    void run(async () => {
      await register({
        email: email.trim(),
        password,
        ...(displayName.trim() ? { displayName: displayName.trim() } : {}),
        ...(countryCode ? { countryCode } : {}),
      });
    });
  };

  const handleForgot = (event: FormEvent) => {
    event.preventDefault();
    void run(async () => {
      await requestPasswordReset(email.trim());
      setNotice('If an account exists for that email, password reset instructions have been sent.');
    });
  };

  const handleReset = (event: FormEvent) => {
    event.preventDefault();
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    void run(async () => {
      await confirmPasswordReset(resetToken.trim(), newPassword);
      setNotice('Password updated. You can now sign in.');
      setPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPanel('login');
    });
  };

  const handleVerify = () => {
    void run(async () => {
      await verifyEmailToken(verifyToken.trim());
      setNotice('Email verified. You can continue using WUKUZA.');
      setVerifyToken('');
      setPanel('login');
    });
  };

  const inputClass =
    'h-11 w-full rounded-xl border px-3.5 text-sm outline-none focus:ring-2';
  const inputStyle = {
    background: 'var(--bg)',
    borderColor: 'var(--line)',
    color: 'var(--ink)',
  } as const;

  return (
    <div
      className="flex min-h-screen items-center justify-center px-4 py-10"
      style={{ background: 'var(--bg)', color: 'var(--ink)' }}
    >
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <WukuzaLogo size={44} showWordmark={false} />
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight">
              {panel === 'register' ? 'Create your WUKUZA account' : 'Welcome to WUKUZA'}
            </h1>
            <p className="mt-1.5 text-sm" style={{ color: 'var(--muted)' }}>
              Learn. Connect. Grow. Earn.
            </p>
          </div>
        </div>

        <div className="kz-card space-y-4 p-5 sm:p-6">
          {(panel === 'login' || panel === 'register') && (
            <div
              className="grid grid-cols-2 gap-1 rounded-xl border p-1"
              style={{ borderColor: 'var(--line)', background: 'var(--bg)' }}
            >
              {(
                [
                  ['login', 'Sign in'],
                  ['register', 'Create account'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setPanel(id);
                    setError(null);
                    setNotice(null);
                  }}
                  className="rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer"
                  style={{
                    background: panel === id ? 'var(--surface-2)' : 'transparent',
                    color: panel === id ? 'var(--ink)' : 'var(--muted)',
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border p-3 text-xs leading-relaxed"
              style={{
                borderColor: 'var(--danger)',
                background: 'var(--danger-soft)',
                color: 'var(--danger)',
              }}
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {notice && (
            <div
              role="status"
              className="flex items-start gap-2 rounded-xl border p-3 text-xs leading-relaxed"
              style={{
                borderColor: 'var(--success)',
                background: 'var(--success-soft)',
                color: 'var(--success)',
              }}
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{notice}</span>
            </div>
          )}

          {panel === 'login' && (
            <form onSubmit={handleLogin} className="space-y-3">
              <label className="block space-y-1.5 text-xs font-semibold">
                <span className="flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5" /> Email
                </span>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClass}
                  style={inputStyle}
                  placeholder="you@example.com"
                />
              </label>
              <label className="block space-y-1.5 text-xs font-semibold">
                <span className="flex items-center gap-1.5">
                  <LockKeyhole className="h-3.5 w-3.5" /> Password
                </span>
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={inputClass}
                  style={inputStyle}
                  placeholder="Your password"
                />
              </label>
              <button type="submit" disabled={busy} className="kz-btn w-full justify-center">
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Sign in'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPanel('forgot');
                  setError(null);
                  setNotice(null);
                }}
                className="w-full text-center text-xs underline cursor-pointer"
                style={{ color: 'var(--muted)' }}
              >
                Forgot your password?
              </button>
            </form>
          )}

          {panel === 'register' && (
            <form onSubmit={handleRegister} className="space-y-3">
              <label className="block space-y-1.5 text-xs font-semibold">
                <span className="flex items-center gap-1.5">
                  <UserRound className="h-3.5 w-3.5" /> Display name <em className="font-normal not-italic opacity-70">(optional)</em>
                </span>
                <input
                  type="text"
                  maxLength={120}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className={inputClass}
                  style={inputStyle}
                  placeholder="How should we call you?"
                />
              </label>
              <label className="block space-y-1.5 text-xs font-semibold">
                <span className="flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5" /> Email
                </span>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClass}
                  style={inputStyle}
                  placeholder="you@example.com"
                />
              </label>
              <label className="block space-y-1.5 text-xs font-semibold">
                <span className="flex items-center gap-1.5">
                  <LockKeyhole className="h-3.5 w-3.5" /> Password
                </span>
                <input
                  type="password"
                  required
                  minLength={10}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={inputClass}
                  style={inputStyle}
                  placeholder="At least 10 characters, letters and numbers"
                />
              </label>
              <label className="block space-y-1.5 text-xs font-semibold">
                <span>Confirm password</span>
                <input
                  type="password"
                  required
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={inputClass}
                  style={inputStyle}
                  placeholder="Repeat your password"
                />
              </label>
              <label className="block space-y-1.5 text-xs font-semibold">
                <span>Country <em className="font-normal not-italic opacity-70">(optional)</em></span>
                <select
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className={inputClass}
                  style={inputStyle}
                >
                  <option value="">Prefer not to say</option>
                  {COUNTRIES.map((country) => (
                    <option key={country.code} value={country.code}>
                      {country.name}
                    </option>
                  ))}
                </select>
              </label>
              <button type="submit" disabled={busy} className="kz-btn w-full justify-center">
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Create account & sign in'}
              </button>
              <p className="text-[11px] leading-relaxed" style={{ color: 'var(--muted)' }}>
                Your password is hashed on the server. We never store or log the original.
              </p>
            </form>
          )}

          {panel === 'forgot' && (
            <form onSubmit={handleForgot} className="space-y-3">
              <p className="text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                Enter the email address you registered with and we will send reset instructions.
              </p>
              <label className="block space-y-1.5 text-xs font-semibold">
                <span className="flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5" /> Email
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClass}
                  style={inputStyle}
                  placeholder="you@example.com"
                />
              </label>
              <button type="submit" disabled={busy} className="kz-btn w-full justify-center">
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Send reset instructions'}
              </button>
              <button
                type="button"
                onClick={() => setPanel('login')}
                className="w-full text-center text-xs underline cursor-pointer"
                style={{ color: 'var(--muted)' }}
              >
                Back to sign in
              </button>
            </form>
          )}

          {panel === 'reset' && (
            <form onSubmit={handleReset} className="space-y-3">
              <p className="text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                Choose a new password for your account.
              </p>
              <label className="block space-y-1.5 text-xs font-semibold">
                <span>Reset token</span>
                <input
                  type="text"
                  required
                  value={resetToken}
                  onChange={(e) => setResetToken(e.target.value)}
                  className={inputClass}
                  style={inputStyle}
                  placeholder="Paste the token from your reset link"
                />
              </label>
              <label className="block space-y-1.5 text-xs font-semibold">
                <span>New password</span>
                <input
                  type="password"
                  required
                  minLength={10}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className={inputClass}
                  style={inputStyle}
                />
              </label>
              <label className="block space-y-1.5 text-xs font-semibold">
                <span>Confirm new password</span>
                <input
                  type="password"
                  required
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={inputClass}
                  style={inputStyle}
                />
              </label>
              <button type="submit" disabled={busy} className="kz-btn w-full justify-center">
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Set new password'}
              </button>
            </form>
          )}

          {panel === 'verify' && (
            <div className="space-y-3">
              <p className="text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                Confirm the token from your verification email to activate verified status on your
                account.
              </p>
              <input
                type="text"
                value={verifyToken}
                onChange={(e) => setVerifyToken(e.target.value)}
                className={inputClass}
                style={inputStyle}
                placeholder="Verification token"
              />
              <button
                type="button"
                disabled={busy || verifyToken.trim().length < 20}
                onClick={handleVerify}
                className="kz-btn w-full justify-center"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Verify email'}
              </button>
              <button
                type="button"
                onClick={() => setPanel('login')}
                className="w-full text-center text-xs underline cursor-pointer"
                style={{ color: 'var(--muted)' }}
              >
                Skip for now
              </button>
            </div>
          )}
        </div>

        <p className="text-center text-[11px] leading-relaxed" style={{ color: 'var(--muted)' }}>
          Sessions are stored in secure HTTP-only cookies. Signing in on a shared device? Sign out
          when you are done.
        </p>
      </div>
    </div>
  );
}
