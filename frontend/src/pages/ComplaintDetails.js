import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../api/axios';
import { useAuth, roleHome } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import Loader from '../components/Loader';

const POLL_MS = 4000;
const STATUSES = ['Pending', 'In Progress', 'Resolved', 'Rejected'];

const ComplaintDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [complaint, setComplaint] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState({ rating: 5, comment: '' });
  const [existingFeedback, setExistingFeedback] = useState(null);
  const chatEnd = useRef(null);

  const fetchComplaint = useCallback(async () => {
    const { data } = await api.get(`/complaints/${id}`);
    setComplaint(data);
  }, [id]);

  const fetchMessages = useCallback(async () => {
    try {
      const { data } = await api.get(`/chat/${id}`);
      setMessages(data);
    } catch {
      /* ignore transient polling errors */
    }
  }, [id]);

  const fetchFeedback = useCallback(async () => {
    const { data } = await api.get(`/feedback/${id}`);
    setExistingFeedback(data);
  }, [id]);

  useEffect(() => {
    (async () => {
      try {
        await Promise.all([fetchComplaint(), fetchMessages(), fetchFeedback()]);
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load complaint');
      } finally {
        setLoading(false);
      }
    })();
  }, [fetchComplaint, fetchMessages, fetchFeedback]);

  // Polling-based chat + status refresh
  useEffect(() => {
    const t = setInterval(() => {
      fetchMessages();
      fetchComplaint().catch(() => {});
    }, POLL_MS);
    return () => clearInterval(t);
  }, [fetchMessages, fetchComplaint]);

  useEffect(() => {
    chatEnd.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    try {
      const { data } = await api.post(`/chat/${id}`, { text });
      setMessages((prev) => [...prev, data]);
      setText('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send message');
    }
  };

  const changeStatus = async (status) => {
    try {
      const { data } = await api.put(`/complaints/${id}/status`, { status });
      setComplaint(data);
      toast.success(`Status updated to ${status}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  const submitFeedback = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post(`/feedback/${id}`, feedback);
      setExistingFeedback(data);
      toast.success('Thanks for your feedback!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit feedback');
    }
  };

  if (loading) return <Loader />;
  if (error || !complaint)
    return (
      <div className="container py-5 text-center">
        <p>{error || 'Complaint not found'}</p>
        <Link to={roleHome(user.role)} className="btn btn-amber">Back to dashboard</Link>
      </div>
    );

  const canUpdate = user.role === 'admin' || (user.role === 'agent' && complaint.agent?._id === user._id);

  return (
    <div className="container py-4" style={{ maxWidth: 860 }}>
      <Link to={roleHome(user.role)} className="small">&larr; Back to dashboard</Link>

      <div className="d-flex justify-content-between align-items-start mt-2 mb-3 gap-2">
        <div>
          <h4 className="mb-1">{complaint.title}</h4>
          <small className="text-muted">
            {complaint.category} &middot; {complaint.priority} priority &middot; Filed by {complaint.user?.name} on{' '}
            {new Date(complaint.createdAt).toLocaleDateString()}
          </small>
        </div>
        <StatusBadge status={complaint.status} />
      </div>

      <div className="civic-card mb-3">
        <p className="mb-2">{complaint.description}</p>
        <small className="text-muted">
          Assigned agent: {complaint.agent ? complaint.agent.name : 'Not assigned yet'}
        </small>
      </div>

      {canUpdate && (
        <div className="civic-card mb-3">
          <div className="mb-2 fw-semibold">Update progress</div>
          <div className="d-flex gap-2 flex-wrap">
            {STATUSES.map((s) => (
              <button
                key={s}
                className={`btn btn-sm ${complaint.status === s ? 'btn-amber' : 'btn-outline-secondary'}`}
                onClick={() => changeStatus(s)}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="civic-card mb-3">
        <h6 className="mb-3">Conversation</h6>
        <div className="chat-window mb-3">
          {messages.length === 0 && <p className="text-muted small mb-0">No messages yet. Say hello!</p>}
          {messages.map((m) => (
            <div key={m._id} className={`chat-bubble ${m.sender?._id === user._id ? 'chat-bubble-me' : 'chat-bubble-them'}`}>
              <div className="chat-meta">
                {m.sender?.name} &middot; {m.senderRole} &middot; {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
              <div>{m.text}</div>
            </div>
          ))}
          <div ref={chatEnd} />
        </div>
        <form onSubmit={sendMessage} className="d-flex gap-2">
          <input className="form-control" placeholder="Type a message..." value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} />
          <button className="btn btn-amber">Send</button>
        </form>
      </div>

      {user.role === 'user' && complaint.status === 'Resolved' && (
        <div className="civic-card">
          <h6 className="mb-3">Feedback</h6>
          {existingFeedback ? (
            <p className="mb-0">
              You rated this resolution {existingFeedback.rating}/5.
              {existingFeedback.comment ? ` "${existingFeedback.comment}"` : ''}
            </p>
          ) : (
            <form onSubmit={submitFeedback}>
              <div className="mb-3">
                <label className="form-label">Rating</label>
                <select className="form-select" value={feedback.rating} onChange={(e) => setFeedback({ ...feedback, rating: Number(e.target.value) })}>
                  {[5, 4, 3, 2, 1].map((r) => (
                    <option key={r} value={r}>{r} {'★'.repeat(r)}</option>
                  ))}
                </select>
              </div>
              <div className="mb-3">
                <label className="form-label">Comment (optional)</label>
                <textarea className="form-control" rows={3} value={feedback.comment} onChange={(e) => setFeedback({ ...feedback, comment: e.target.value })} maxLength={500} />
              </div>
              <button className="btn btn-amber">Submit Feedback</button>
            </form>
          )}
        </div>
      )}
    </div>
  );
};

export default ComplaintDetails;
