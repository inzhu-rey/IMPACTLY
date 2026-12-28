import { useEffect, useState, type FormEvent } from 'react';
import { supabase } from '../lib/supabase';

type EvidenceItem = {
  id: string;
  activity_id: string;
  file_path: string;
  description: string | null;
  created_at: string;
};

export default function Evidence() {
  const [items, setItems] = useState<EvidenceItem[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [activityId, setActivityId] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function loadEvidence() {
    setLoading(true);

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      setError('Please sign in first.');
      setLoading(false);
      return;
    }

    const { data, error: fetchError } = await supabase
      .from('evidence')
      .select('id, activity_id, file_path, description, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (fetchError) setError(fetchError.message);
    else setItems(data ?? []);

    setLoading(false);
  }

  useEffect(() => {
    void loadEvidence();
  }, []);

  async function uploadEvidence(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setMessage('');

    if (!file || !activityId.trim()) {
      setError('Choose a file and enter an activity ID.');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('File must be smaller than 10 MB.');
      return;
    }

    setSaving(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) throw new Error('Please sign in first.');

      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const filePath = `${user.id}/${crypto.randomUUID()}-${safeName}`;

      const { error: storageError } = await supabase.storage
        .from('evidence')
        .upload(filePath, file);

      if (storageError) throw storageError;

      const { error: databaseError } = await supabase
        .from('evidence')
        .insert({
          activity_id: activityId.trim(),
          user_id: user.id,
          file_path: filePath,
          description: description.trim() || null,
        });

      if (databaseError) {
        await supabase.storage.from('evidence').remove([filePath]);
        throw databaseError;
      }

      setFile(null);
      setActivityId('');
      setDescription('');
      setMessage('Evidence uploaded successfully.');

      await loadEvidence();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="page">
      <h1>Evidence</h1>
      <p>Upload and manage proof of your activities.</p>

      <form onSubmit={uploadEvidence} className="evidence-form">
        <label>
          Activity ID
          <input
            value={activityId}
            onChange={(e) => setActivityId(e.target.value)}
            placeholder="Paste activity UUID"
            required
          />
        </label>

        <label>
          Description
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
          />
        </label>

        <label>
          Evidence file
          <input
            type="file"
            accept="image/*,.pdf"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            required
          />
        </label>

        <button type="submit" disabled={saving}>
          {saving ? 'Uploading...' : 'Upload evidence'}
        </button>
      </form>

      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}

      <section>
        <h2>Your uploaded evidence</h2>

        {loading ? (
          <p>Loading...</p>
        ) : items.length === 0 ? (
          <p>No evidence uploaded yet.</p>
        ) : (
          items.map((item) => (
            <article className="evidence-card" key={item.id}>
              <p>{item.description || 'No description'}</p>
              <small>Activity: {item.activity_id}</small>
              <br />
              <small>
                {new Date(item.created_at).toLocaleString()}
              </small>
              <br />
              <button
                type="button"
                onClick={async () => {
                  const { data, error: urlError } = await supabase.storage
                    .from('evidence')
                    .createSignedUrl(item.file_path, 60);

                  if (urlError) {
                    setError(urlError.message);
                    return;
                  }

                  window.open(data.signedUrl, '_blank', 'noopener,noreferrer');
                }}
              >
                View file
              </button>
            </article>
          ))
        )}
      </section>
    </main>
  );
}