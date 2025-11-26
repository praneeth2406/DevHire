import { useEffect, useState } from 'react';
import { api } from '../api/axiosClient.js';
import JobCard from '../components/JobCard.jsx';

export default function JobsList() {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState('');

  const fetchJobs = async () => {
    const res = await api.get('/api/jobs', { params: { search } });
    setJobs(res.data);
  };

  useEffect(() => {
    fetchJobs();
  }, []); // initial

  const handleSearch = (e) => {
    e.preventDefault();
    fetchJobs();
  };

  return (
    <div>
      <form onSubmit={handleSearch} className="flex gap-2 mb-4">
        <input
          placeholder="Search jobs..."
          className="border px-3 py-2 rounded flex-1"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="bg-blue-600 text-white px-4 py-2 rounded">
          Search
        </button>
      </form>

      <div className="grid gap-3">
        {jobs.map(job => (
          <JobCard key={job._id} job={job} />
        ))}
        {!jobs.length && <p>No jobs found.</p>}
      </div>
    </div>
  );
}
