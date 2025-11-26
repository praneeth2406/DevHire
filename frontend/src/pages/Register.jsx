import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/axiosClient.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'candidate' // candidate | recruiter
  });
  const [error, setError] = useState('');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await api.post('/api/auth/register', form);
      login(res.data);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white shadow p-6">
      <h1 className="text-2xl font-semibold mb-4">Create an account</h1>
      {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <input
          name="name"
          placeholder="Full name"
          className="border px-3 py-2 rounded"
          value={form.name}
          onChange={handleChange}
        />
        <input
          name="email"
          placeholder="Email"
          className="border px-3 py-2 rounded"
          value={form.email}
          onChange={handleChange}
        />
        <input
          name="password"
          placeholder="Password"
          type="password"
          className="border px-3 py-2 rounded"
          value={form.password}
          onChange={handleChange}
        />

        <label className="text-sm">
          <span className="mr-2">Role</span>
          <select
            name="role"
            value={form.role}
            onChange={handleChange}
            className="border px-2 py-1 rounded"
          >
            <option value="candidate">Candidate</option>
            <option value="recruiter">Recruiter</option>
          </select>
        </label>

        <button className="bg-blue-600 text-white py-2 rounded">Sign up</button>
      </form>
    </div>
  );
}
