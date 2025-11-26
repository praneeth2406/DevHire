import { useEffect, useState } from 'react';
import { api } from '../api/axiosClient.js';
import JobCard from '../components/JobCard.jsx';
import ApplicationList from '../components/ApplicationList.jsx';

export default function RecruiterDashboard() {
  const [jobs, setJobs] = useState([]);
  const [form, setForm] = useState({
    title: '',
    company: '',
    location: '',
    type: 'full-time',
    description: '',
    salaryRange: ''
  });
  const [selectedJob, setSelectedJob] = useState(null);
  const [message, setMessage] = useState('');

  const loadJobs = async () => {
    try {
      const res = await api.get('/api/jobs');
      // filter to only recruiter-created jobs? backend returns all active jobs
      setJobs(res.data.filter(j => j.createdBy && j.createdBy === null ? true : true)); // show all for simplicity
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => { loadJobs(); }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleCreate = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      const res = await api.post('/api/jobs', form);
      setJobs(prev => [res.data, ...prev]);
      setForm({
        title: '',
        company: '',
        location: '',
        type: 'full-time',
        description: '',
        salaryRange: ''
      });
      setMessage('Job posted');
    } catch (err) {
      console.error(err);
      setMessage('Create failed');
    }
  };

  const viewApplicants = (job) => {
    setSelectedJob(job);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="md:col-span-2 space-y-4">
        <div className="bg-white p-4 shadow rounded">
          <h2 className="font-semibold mb-2">Post a job</h2>
          <form onSubmit={handleCreate} className="flex flex-col gap-2">
            <input name="title" value={form.title} onChange={handleChange} placeholder="Job title" className="border px-3 py-2 rounded" />
            <input name="company" value={form.company} onChange={handleChange} placeholder="Company name" className="border px-3 py-2 rounded" />
            <input name="location" value={form.location} onChange={handleChange} placeholder="Location" className="border px-3 py-2 rounded" />
            <select name="type" value={form.type} onChange={handleChange} className="border px-2 py-2 rounded">
              <option value="full-time">Full-time</option>
              <option value="part-time">Part-time</option>
              <option value="internship">Internship</option>
            </select>
            <input name="salaryRange" value={form.salaryRange} onChange={handleChange} placeholder="Salary range" className="border px-3 py-2 rounded" />
            <textarea name="description" value={form.description} onChange={handleChange} placeholder="Description" className="border px-3 py-2 rounded" rows={4} />
            <div className="flex items-center gap-3">
              <button className="bg-green-600 text-white px-4 py-2 rounded">Post Job</button>
              <span className="text-sm text-green-600">{message}</span>
            </div>
          </form>
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-2">Your posted / all jobs</h3>
          <div className="space-y-3">
            {jobs.length === 0 && <p className="text-sm text-gray-500">No jobs yet.</p>}
            {jobs.map(job => (
              <div key={job._id} className="flex gap-3 items-start">
                <div className="flex-1">
                  <JobCard job={job} />
                </div>
                <div className="flex flex-col gap-2">
                  <button onClick={() => viewApplicants(job)} className="px-3 py-1 rounded border">View applicants</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <aside className="bg-white p-4 shadow rounded">
        <h3 className="font-semibold mb-3">Applicants</h3>
        {selectedJob ? (
          <ApplicationList jobId={selectedJob._id} />
        ) : (
          <p className="text-sm text-gray-500">Select a job to view applicants.</p>
        )}
      </aside>
    </div>
  );
}
