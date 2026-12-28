import { useEffect, useState, type FormEvent } from 'react';
import { supabase } from '../lib/supabase';

export default function Settings() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadAccount() {
      const { data, error: authError } = await supabase.auth.getUser();

      if (authError || !data.user) {
        setError('Please sign in to access settings.');
      } else {
        setEmail(data.user.email ?? '');
      }

      setLoading(false);
    }

    void loadAccount();
  }, []);

  async function changePassword(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setMessage('');

    if (password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSaving(true);

    const { error: updateError } = await supabase.auth.updateUser({
      password,
    });

    if (updateError) {
      setError(updateError.message);
    } else {
      setMessage('Password updated successfully.');
      setPassword('');
      setConfirmPassword('');
    }

    setSaving(false);
  }

  async function signOut() {
    setError('');

    const { error: signOutError } = await supabase.auth.signOut();

    if (signOutError) {
      setError(signOutError.message);
    } else {
      setMessage('You have signed out. Please sign in again.');
    }
  }

  if (loading) {
    return <main className="page">Loading settings...</main>;
  }

  return (
    <main className="page">
      <h1>Settings</h1>
      <p>Manage your IMPACTLY account.</p>

      <section className="settings-section">
        <h2>Account information</h2>

        <label>
          Email address
          <input value={email} readOnly />
        </label>
      </section>

      <section className="settings-section">
        <h2>Change password</h2>

        <form onSubmit={changePassword}>
          <label>
            New password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              autoComplete="new-password"
              required
            />
          </label>

          <label>
            Confirm new password
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              minLength={8}
              autoComplete="new-password"
              required
            />
          </label>

          <button type="submit" disabled={saving}>
            {saving ? 'Updating...' : 'Update password'}
          </button>
        </form>
      </section>

      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}

      <section className="settings-section">
        <h2>Sign out</h2>
        <p>Sign out of your IMPACTLY account.</p>

        <button type="button" onClick={signOut}>
          Sign out
        </button>
      </section>
    </main>
  );
}