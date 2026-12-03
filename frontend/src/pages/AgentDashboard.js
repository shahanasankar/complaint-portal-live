import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useComplaints } from '../context/ComplaintContext';
import StatusBadge from '../components/StatusBadge';
import Loader from '../components/Loader';

const AgentDashboard = () => {
  const { complaints, loading, fetchComplaints } = useComplaints();

  useEffect(() => {
    fetchComplaints();
  }, [fetchComplaints]);

  const count = (s) => complaints.filter((c) => c.status === s).length;

  return (
    <div className="container py-4">
      <h3 className="mb-3">Assigned Complaints</h3>

      <div className="row g-3 mb-4">
        {[['Assigned', complaints.length], ['In Progress', count('In Progress')], ['Resolved', count('Resolved')]].map(([l, n]) => (
          <div className="col-4" key={l}>
            <div className="stat-card">
              <div className="stat-number">{n}</div>
              <div className="stat-label">{l}</div>
            </div>
          </div>
        ))}
      </div>

      {loading ? (
        <Loader />
      ) : complaints.length === 0 ? (
        <div className="civic-card text-muted">No complaints have been assigned to you yet.</div>
      ) : (
        <div className="list-group">
          {complaints.map((c) => (
            <Link to={`/complaints/${c._id}`} key={c._id} className="list-group-item list-group-item-action complaint-item">
              <div className="d-flex justify-content-between align-items-start gap-2">
                <div>
                  <h6 className="mb-1">{c.title}</h6>
                  <small className="text-muted">
                    Filed by {c.user?.name} &middot; {c.category} &middot; {c.priority} priority
                  </small>
                </div>
                <StatusBadge status={c.status} />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default AgentDashboard;
