
import { useState } from 'react';
import { supabase } from '../lib/supabase';

export default function Auth() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  async function handleAuth(register: boolean) {
    setLoading(true);
    setMessage('');

    const result = register
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });

    setMessage(
      result.error
        ? result.error.message
        : register
          ? 'Check your email to confirm your account.'
          : 'Login successful.'
    );

    setLoading(false);
  }

  return (
    <div className="auth-page">
      <h1>IMPACTLY</h1>
      <p>Every action. Every proof. Every impact.</p>

      <form onSubmit={(e) => e.preventDefault()}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password (minimum 8 characters)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={8}
          required
        />

        <button
          type="button"
          disabled={loading}
          onClick={() => handleAuth(false)}
        >
          Sign in
        </button>

        <button
          type="button"
          disabled={loading}
          onClick={() => handleAuth(true)}
        >
          Create account
        </button>

        <p>{message}</p>
      </form>
    </div>
  );
}
