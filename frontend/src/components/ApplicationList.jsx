import { useEffect, useState } from 'react';
import { api } from '../api/axiosClient.js';

export default function ApplicationList({ jobId }) {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await api.get(`/api/applications/job/${jobId}`);
        setApps(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    if (jobId) load();
  }, [jobId]);

  if (loading) return <p>Loading applicants...</p>;
  if (!apps.length) return <p className="text-sm text-gray-500">No applicants yet.</p>;

  return (
    <div className="space-y-3">
      {apps.map(a => (
        <div key={a._id} className="border rounded p-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-semibold">{a.candidate.name}</div>
              <div className="text-sm text-gray-500">{a.candidate.email}</div>
              <div className="text-sm text-gray-600 mt-1">Skills: {(a.candidate.skills || []).join(', ')}</div>
            </div>
            <div className="text-right">
              <div className="text-sm">Status</div>
              <div className="font-medium">{a.status}</div>
            </div>
          </div>

          <div className="mt-2 text-sm">
            <div>{a.coverLetter || 'No cover letter'}</div>
            {a.candidate.resumeUrl && (
              <a href={a.candidate.resumeUrl} target="_blank" rel="noreferrer" className="text-blue-600 underline text-sm">
                View resume
              </a>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
