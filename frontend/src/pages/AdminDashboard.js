import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../api/axios';
import { useComplaints } from '../context/ComplaintContext';
import StatusBadge from '../components/StatusBadge';
import Loader from '../components/Loader';

const AdminDashboard = () => {
  const { complaints, loading, fetchComplaints, assignAgent, deleteComplaint } = useComplaints();
  const [stats, setStats] = useState(null);
  const [agents, setAgents] = useState([]);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    fetchComplaints();
    (async () => {
      try {
        const [s, a] = await Promise.all([api.get('/admin/stats'), api.get('/admin/agents')]);
        setStats(s.data);
        setAgents(a.data);
      } catch (err) {
        toast.error('Could not load admin data');
      }
    })();
  }, [fetchComplaints]);

  const refreshStats = async () => {
    try {
      setStats((await api.get('/admin/stats')).data);
    } catch {
      /* non-critical */
    }
  };

  const handleAssign = async (complaintId, agentId) => {
    if (!agentId) return;
    try {
      await assignAgent(complaintId, agentId);
      toast.success('Agent assigned');
      refreshStats();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to assign agent');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this complaint permanently?')) return;
    try {
      await deleteComplaint(id);
      toast.success('Complaint deleted');
      refreshStats();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete');
    }
  };

  const shown = filter === 'All' ? complaints : complaints.filter((c) => c.status === filter);

  return (
    <div className="container py-4">
      <h3 className="mb-3">Admin Dashboard</h3>

      {stats && (
        <div className="row g-3 mb-4">
          {[
            ['Total Complaints', stats.totalComplaints],
            ['Pending', stats.byStatus.pending],
            ['In Progress', stats.byStatus.inProgress],
            ['Resolved', stats.byStatus.resolved],
            ['Citizens', stats.totalUsers],
            ['Agents', stats.totalAgents],
            ['Avg. Rating', stats.avgRating ?? '—'],
            ['Feedback Count', stats.feedbackCount],
          ].map(([l, n]) => (
            <div className="col-6 col-md-3" key={l}>
              <div className="stat-card">
                <div className="stat-number">{n}</div>
                <div className="stat-label">{l}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <h5 className="mb-0">All Complaints</h5>
        <select className="form-select form-select-sm w-auto" value={filter} onChange={(e) => setFilter(e.target.value)}>
          {['All', 'Pending', 'In Progress', 'Resolved', 'Rejected'].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <Loader />
      ) : shown.length === 0 ? (
        <div className="civic-card text-muted">No complaints to show.</div>
      ) : (
        <div className="table-responsive civic-card p-0">
          <table className="table civic-table align-middle mb-0">
            <thead>
              <tr>
                <th>Title</th>
                <th>Citizen</th>
                <th>Status</th>
                <th style={{ minWidth: 170 }}>Agent</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {shown.map((c) => (
                <tr key={c._id}>
                  <td><Link to={`/complaints/${c._id}`}>{c.title}</Link></td>
                  <td>{c.user?.name}</td>
                  <td><StatusBadge status={c.status} /></td>
                  <td>
                    <select
                      className="form-select form-select-sm"
                      value={c.agent?._id || ''}
                      onChange={(e) => handleAssign(c._id, e.target.value)}
                    >
                      <option value="">Unassigned</option>
                      {agents.map((a) => (
                        <option key={a._id} value={a._id}>{a.name}</option>
                      ))}
                    </select>
                  </td>
                  <td className="text-end text-nowrap">
                    <Link to={`/complaints/${c._id}`} className="btn btn-sm btn-outline-secondary me-1">View</Link>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(c._id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
