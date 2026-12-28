import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

type Stats = {
  activities: number;
  completed: number;
  evidence: number;
  reports: number;
};

export default function Dashboard() {
  const [stats, setStats] = useState<Stats>({
    activities: 0,
    completed: 0,
    evidence: 0,
    reports: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadStats() {
      setLoading(true);
      setError('');

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        setError('Please sign in to view your dashboard.');
        setLoading(false);
        return;
      }

      const [activitiesResult, evidenceResult, reportsResult] =
        await Promise.all([
          supabase
            .from('activities')
            .select('id, status')
            .eq('user_id', user.id),

          supabase
            .from('evidence')
            .select('id')
            .eq('user_id', user.id),

          supabase
            .from('impact_reports')
            .select('id')
            .eq('user_id', user.id),
        ]);

      const queryError =
        activitiesResult.error ||
        evidenceResult.error ||
        reportsResult.error;

      if (queryError) {
        setError(queryError.message);
      } else {
        const activities = activitiesResult.data ?? [];

        setStats({
          activities: activities.length,
          completed: activities.filter(
            (activity) => activity.status === 'completed'
          ).length,
          evidence: evidenceResult.data?.length ?? 0,
          reports: reportsResult.data?.length ?? 0,
        });
      }

      setLoading(false);
    }

    void loadStats();
  }, []);

  const cards = [
    {
      title: 'Total activities',
      value: stats.activities,
      description: 'All your activities',
    },
    {
      title: 'Completed activities',
      value: stats.completed,
      description: 'Successfully completed',
    },
    {
      title: 'Evidence files',
      value: stats.evidence,
      description: 'Uploaded proof',
    },
    {
      title: 'Impact reports',
      value: stats.reports,
      description: 'Your saved reports',
    },
  ];

  return (
    <main className="page">
      <h1>Dashboard</h1>
      <p>Welcome to your IMPACTLY workspace.</p>

      {error && <p role="alert">{error}</p>}

      {loading ? (
        <p>Loading your statistics...</p>
      ) : (
        <section className="dashboard-grid">
          {cards.map((card) => (
            <article className="stat-card" key={card.title}>
              <p>{card.title}</p>
              <h2>{card.value}</h2>
              <small>{card.description}</small>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}