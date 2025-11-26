import { Link } from 'react-router-dom';

export default function JobCard({ job }) {
  return (
    <Link
      to={`/jobs/${job._id}`}
      className="block border rounded bg-white p-4 hover:shadow"
    >
      <h2 className="font-semibold text-lg">{job.title}</h2>
      <p className="text-sm text-gray-600">{job.company}</p>
      <p className="text-sm text-gray-500">
        {job.location} · {job.type}
      </p>
    </Link>
  );
}
