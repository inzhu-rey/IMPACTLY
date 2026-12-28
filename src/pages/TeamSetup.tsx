import { useEffect, useState, type FormEvent } from 'react';
import { supabase } from '../lib/supabase';

type Team = {
  id: string;
  name: string;
  organization: string | null;
  description: string | null;
  created_at: string;
};

export default function TeamSetup() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [name, setName] = useState('');
  const [organization, setOrganization] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function loadTeams() {
    setLoading(true);
    setError('');

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      setError('Please sign in first.');
      setLoading(false);
      return;
    }

    const { data, error: fetchError } = await supabase
      .from('teams')
      .select('id, name, organization, description, created_at')
      .eq('owner_id', user.id)
      .order('created_at', { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
    } else {
      setTeams(data ?? []);
    }

    setLoading(false);
  }

  useEffect(() => {
    void loadTeams();
  }, []);

  async function createTeam(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error('Please sign in first.');
      }

      const { error: insertError } = await supabase
        .from('teams')
        .insert({
          name: name.trim(),
          organization: organization.trim() || null,
          description: description.trim() || null,
          owner_id: user.id,
        });

      if (insertError) throw insertError;

      setName('');
      setOrganization('');
      setDescription('');
      setMessage('Team created successfully.');

      await loadTeams();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not create team.'
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="page">
      <h1>Team Setup</h1>
      <p>Create and manage your teams.</p>

      <form onSubmit={createTeam}>
        <label>
          Team name
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter team name"
            required
            maxLength={100}
          />
        </label>

        <label>
          Organization
          <input
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            placeholder="School or organization"
          />
        </label>

        <label>
          Description
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe your team's mission"
            rows={4}
          />
        </label>

        <button type="submit" disabled={saving}>
          {saving ? 'Creating...' : 'Create team'}
        </button>
      </form>

      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}

      <section>
        <h2>Your teams</h2>

        {loading ? (
          <p>Loading teams...</p>
        ) : teams.length === 0 ? (
          <p>You have not created a team yet.</p>
        ) : (
          teams.map((team) => (
            <article className="activity-card" key={team.id}>
              <h3>{team.name}</h3>
              <p>{team.organization || 'No organization'}</p>
              <p>{team.description || 'No description'}</p>
              <small>Team ID: {team.id}</small>
            </article>
          ))
        )}
      </section>
    </main>
  );
}