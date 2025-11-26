import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api/axiosClient.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function JobDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [coverLetter, setCoverLetter] = useState('');
  const [error, setError] = useState('');
  const [applied, setApplied] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const res = await api.get(`/api/jobs/${id}`);
        setJob(res.data);

        // optionally check if already applied (if candidate)
        if (user?.role === 'candidate') {
          const apps = await api.get('/api/applications/me');
          const found = apps.data.find(a => a.job._id === id);
          setApplied(!!found);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id, user]);

  const handleApply = async () => {
    setError('');
    if (!user) return navigate('/login');
    if (user.role !== 'candidate') return setError('Only candidates can apply');
    try {
      await api.post(`/api/applications/${id}`, { coverLetter });
      setApplied(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Apply failed');
    }
  };

  if (loading) return <p>Loading job...</p>;
  if (!job) return <p>Job not found.</p>;

  return (
    <div className="bg-white p-6 shadow rounded">
      <h1 className="text-2xl font-semibold mb-2">{job.title}</h1>
      <p className="text-sm text-gray-600 mb-2">{job.company} · {job.location}</p>
      <p className="mb-4">{job.description}</p>
      <p className="mb-6 text-sm text-gray-500">Type: {job.type} • Salary: {job.salaryRange || 'N/A'}</p>

      {applied ? (
        <p className="text-green-600 font-medium">You have already applied to this job.</p>
      ) : (
        <>
          <textarea
            placeholder="Cover letter (optional)"
            className="w-full border rounded p-2 mb-3"
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
            rows={4}
          />
          {error && <p className="text-red-500 mb-2">{error}</p>}
          <div className="flex gap-2">
            <button
              onClick={handleApply}
              className="bg-blue-600 text-white px-4 py-2 rounded"
            >
              Apply
            </button>
            <button
              onClick={() => navigate(-1)}
              className="px-4 py-2 rounded border"
            >
              Back
            </button>
          </div>
        </>
      )}
    </div>
  );
}
