import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useComplaints } from '../context/ComplaintContext';
import StatusBadge from '../components/StatusBadge';
import Loader from '../components/Loader';

const categories = ['Sanitation', 'Roads', 'Water Supply', 'Electricity', 'Public Safety', 'Other'];
const blank = { title: '', description: '', category: 'Other', priority: 'Medium' };

const Dashboard = () => {
  const { complaints, loading, fetchComplaints, createComplaint } = useComplaints();
  const [form, setForm] = useState(blank);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchComplaints();
  }, [fetchComplaints]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await createComplaint(form);
      toast.success('Complaint submitted');
      setForm(blank);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit complaint');
    } finally {
      setSubmitting(false);
    }
  };

  const count = (s) => complaints.filter((c) => c.status === s).length;

  return (
    <div className="container py-4">
      <h3 className="mb-3">My Complaints</h3>

      <div className="row g-3 mb-4">
        {[['Total', complaints.length], ['Pending', count('Pending')], ['In Progress', count('In Progress')], ['Resolved', count('Resolved')]].map(([l, n]) => (
          <div className="col-6 col-md-3" key={l}>
            <div className="stat-card">
              <div className="stat-number">{n}</div>
              <div className="stat-label">{l}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-4">
        <div className="col-lg-5">
          <div className="civic-card">
            <h5 className="mb-3">File a New Complaint</h5>
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label">Title</label>
                <input name="title" className="form-control" value={form.title} onChange={handleChange} required />
              </div>
              <div className="mb-3">
                <label className="form-label">Description</label>
                <textarea name="description" className="form-control" rows={4} value={form.description} onChange={handleChange} required />
              </div>
              <div className="row">
                <div className="col-6 mb-3">
                  <label className="form-label">Category</label>
                  <select name="category" className="form-select" value={form.category} onChange={handleChange}>
                    {categories.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="col-6 mb-3">
                  <label className="form-label">Priority</label>
                  <select name="priority" className="form-select" value={form.priority} onChange={handleChange}>
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                  </select>
                </div>
              </div>
              <button className="btn btn-amber w-100" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Complaint'}
              </button>
            </form>
          </div>
        </div>

        <div className="col-lg-7">
          {loading ? (
            <Loader />
          ) : complaints.length === 0 ? (
            <div className="civic-card text-muted">You haven&apos;t filed any complaints yet.</div>
          ) : (
            <div className="list-group">
              {complaints.map((c) => (
                <Link to={`/complaints/${c._id}`} key={c._id} className="list-group-item list-group-item-action complaint-item">
                  <div className="d-flex justify-content-between align-items-start gap-2">
                    <div>
                      <h6 className="mb-1">{c.title}</h6>
                      <small className="text-muted">
                        {c.category} &middot; {c.priority} priority &middot; {new Date(c.createdAt).toLocaleDateString()}
                      </small>
                    </div>
                    <StatusBadge status={c.status} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
