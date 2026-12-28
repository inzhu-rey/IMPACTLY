import { useEffect, useState, type FormEvent } from 'react';
import { supabase } from '../lib/supabase';

type Activity = {
  id: string;
  title: string;
  category: string;
  description: string | null;
  status: string;
  created_at: string;
};

export default function Activities() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Environment');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function loadActivities() {
    setLoading(true);
    setError('');

    const { data: { user }, error: authError } =
      await supabase.auth.getUser();

    if (authError || !user) {
      setError('Please sign in to view activities.');
      setLoading(false);
      return;
    }

    const { data, error: fetchError } = await supabase
      .from('activities')
      .select('id, title, category, description, status, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
    } else {
      setActivities(data ?? []);
    }

    setLoading(false);
  }

  useEffect(() => {
    void loadActivities();
  }, []);

  async function createActivity(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');

    try {
      const { data: { user }, error: authError } =
        await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error('Please sign in first.');
      }

      const { error: insertError } = await supabase
        .from('activities')
        .insert({
          title: title.trim(),
          category,
          description: description.trim() || null,
          user_id: user.id,
          status: 'pending',
        });

      if (insertError) throw insertError;

      setTitle('');
      setDescription('');
      setMessage('Activity created successfully.');

      await loadActivities();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not create activity.'
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="page">
      <h1>Activities</h1>
      <p>Create and track your impact activities.</p>

      <form onSubmit={createActivity} className="activity-form">
        <label>
          Activity title
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Community clean-up"
            maxLength={150}
            required
          />
        </label>

        <label>
          Category
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="Environment">Environment</option>
            <option value="Education">Education</option>
            <option value="Community">Community</option>
            <option value="Health">Health</option>
            <option value="Technology">Technology</option>
            <option value="Other">Other</option>
          </select>
        </label>

        <label>
          Description
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the activity..."
            rows={3}
          />
        </label>

        <button type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Create activity'}
        </button>
      </form>

      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}

      <section className="activities-list">
        <h2>Your activities</h2>

        {loading ? (
          <p>Loading activities...</p>
        ) : activities.length === 0 ? (
          <p>No activities yet. Create your first activity.</p>
        ) : (
          activities.map((activity) => (
            <article className="activity-card" key={activity.id}>
              <h3>{activity.title}</h3>
              <p>{activity.category}</p>
              <p>{activity.description || 'No description provided.'}</p>
              <span>{activity.status}</span>
              <p>
                <small>ID: {activity.id}</small>
              </p>
              <small>
                {new Date(activity.created_at).toLocaleDateString()}
              </small>
            </article>
          ))
        )}
      </section>
    </main>
  );
}