import { useState } from 'react';

export default function FileUpload({ onUpload }) {
  const [file, setFile] = useState(null);
  const [msg, setMsg] = useState('');

  const handleChange = (e) => {
    setFile(e.target.files[0]);
    setMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return setMsg('Choose a file');
    setMsg('Uploading...');
    try {
      await onUpload(file);
      setMsg('Uploaded');
      setFile(null);
    } catch (err) {
      console.error(err);
      setMsg('Upload failed');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-3">
      <input type="file" accept=".pdf,.doc,.docx" onChange={handleChange} />
      <button className="bg-blue-600 text-white px-3 py-1 rounded">Upload</button>
      <span className="text-sm text-gray-600">{msg}</span>
    </form>
  );
}
