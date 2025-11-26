import { useEffect, useState } from 'react';
import { api } from '../api/axiosClient.js';
import { useAuth } from '../context/AuthContext.jsx';
import FileUpload from '../components/FileUpload.jsx';

export default function Profile() {
  const { user, token, login } = useAuth();
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ name: '', skills: '', experience: '' });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    async function load() {
      try {
        const res = await api.get('/api/auth/me');
        setProfile(res.data);
        setForm({
          name: res.data.name || '',
          skills: (res.data.skills || []).join(', '),
          experience: res.data.experience || ''
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSave = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      // backend doesn't have user update route in earlier code; we'll assume endpoint /api/auth/me (PUT)
      const payload = {
        name: form.name,
        skills: form.skills.split(',').map(s => s.trim()).filter(Boolean),
        experience: form.experience
      };
      const res = await api.put('/api/auth/me', payload);
      // update local auth user if needed
      login({ token, user: res.data }); // refresh user in context
      setMessage('Profile updated');
    } catch (err) {
      console.error(err);
      setMessage(err.response?.data?.message || 'Save failed');
    }
  };

  const handleResumeUpload = async (file) => {
    try {
      const formData = new FormData();
      formData.append('resume', file);
      // Assumes backend route exists: POST /api/auth/me/resume -> returns resumeUrl
      const res = await api.post('/api/auth/me/resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      login({ token, user: { ...user, resumeUrl: res.data.resumeUrl } });
      setMessage('Resume uploaded');
    } catch (err) {
      console.error(err);
      setMessage('Upload failed');
    }
  };

  if (loading) return <p>Loading profile...</p>;
  if (!user) return <p>Please login to view profile.</p>;

  return (
    <div className="max-w-2xl mx-auto bg-white p-6 shadow">
      <h2 className="text-xl font-semibold mb-4">Your profile</h2>
      <form onSubmit={handleSave} className="flex flex-col gap-3">
        <input
          name="name"
          className="border px-3 py-2 rounded"
          value={form.name}
          onChange={handleChange}
          placeholder="Full name"
        />
        <input
          name="skills"
          className="border px-3 py-2 rounded"
          value={form.skills}
          onChange={handleChange}
          placeholder="Skills (comma separated)"
        />
        <textarea
          name="experience"
          className="border px-3 py-2 rounded"
          value={form.experience}
          onChange={handleChange}
          placeholder="Experience / Summary"
          rows={4}
        />
        <div className="flex items-center gap-3">
          <button className="bg-blue-600 text-white px-4 py-2 rounded">Save</button>
          <span className="text-sm text-green-600">{message}</span>
        </div>
      </form>

      <div className="mt-6">
        <h3 className="font-semibold mb-2">Resume</h3>
        {user?.resumeUrl ? (
          <div className="flex items-center gap-3">
            <a href={user.resumeUrl} target="_blank" rel="noreferrer" className="underline text-blue-600">View uploaded resume</a>
          </div>
        ) : (
          <p className="text-sm text-gray-600">No resume uploaded yet.</p>
        )}

        <div className="mt-3">
          <FileUpload onUpload={handleResumeUpload} />
        </div>
      </div>
    </div>
  );
}
