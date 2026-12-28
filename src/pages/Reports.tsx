import { useEffect, useState, type FormEvent } from 'react';
import { supabase } from '../lib/supabase';

type Report = {
  id: string;
  title: string;
  description: string | null;
  created_at: string;
};

export default function Reports() {
  const [reports, setReports] = useState<Report[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function loadReports() {
    setLoading(true);
    setError('');

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      setError('Please sign in to view your reports.');
      setLoading(false);
      return;
    }

    const { data, error: fetchError } = await supabase
      .from('impact_reports')
      .select('id, title, description, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
    } else {
      setReports(data ?? []);
    }

    setLoading(false);
  }

  useEffect(() => {
    void loadReports();
  }, []);

  async function createReport(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      setError('Please sign in first.');
      setSaving(false);
      return;
    }

    const { error: insertError } = await supabase
      .from('impact_reports')
      .insert({
        user_id: user.id,
        title: title.trim(),
        description: description.trim() || null,
      });

    if (insertError) {
      setError(insertError.message);
    } else {
      setTitle('');
      setDescription('');
      setMessage('Report created successfully.');
      await loadReports();
    }

    setSaving(false);
  }

  return (
    <main className="page">
      <h1>Impact Reports</h1>
      <p>Create and manage your real impact reports.</p>

      <form onSubmit={createReport} className="report-form">
        <label>
          Report title
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter report title"
            required
            maxLength={150}
          />
        </label>

        <label>
          Description
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe your impact..."
            rows={4}
          />
        </label>

        <button type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Create report'}
        </button>
      </form>

      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}

      <section className="reports-list">
        <h2>Your reports</h2>

        {loading ? (
          <p>Loading reports...</p>
        ) : reports.length === 0 ? (
          <p>No reports yet. Create your first report above.</p>
        ) : (
          reports.map((report) => (
            <article className="report-card" key={report.id}>
              <h3>{report.title}</h3>
              <p>{report.description || 'No description provided.'}</p>
              <small>
                {new Date(report.created_at).toLocaleDateString()}
              </small>
            </article>
          ))
        )}
      </section>
    </main>
  );
}