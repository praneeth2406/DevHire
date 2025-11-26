import { useEffect, useState } from 'react';
import { api } from '../api/axiosClient.js';

export default function CandidateApplications() {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await api.get('/api/applications/me');
        setApps(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <p>Loading applications...</p>;
  if (!apps.length) return <p>No applications yet.</p>;

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Your Applications</h2>
      {apps.map(a => (
        <div key={a._id} className="bg-white p-4 shadow rounded">
          <h3 className="font-semibold">{a.job.title}</h3>
          <p className="text-sm text-gray-600">{a.job.company} · {a.job.location}</p>
          <p className="mt-2 text-sm">{a.coverLetter || '—'}</p>
          <div className="mt-3 text-sm">
            <span className="inline-block px-2 py-1 border rounded">{a.status}</span>
            <span className="ml-3 text-gray-500">Applied on {new Date(a.createdAt).toLocaleDateString()}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
