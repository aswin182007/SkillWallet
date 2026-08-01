import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { StatusBadge, PriorityBadge } from '../components/StatusBadge';
import { MessageSquare, Send, CheckCircle2, Clock, Shield, Star, AlertCircle, ArrowLeft } from 'lucide-react';

const ComplaintDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [complaint, setComplaint] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [statusComment, setStatusComment] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

  // Feedback State
  const [feedback, setFeedback] = useState(null);
  const [rating, setRating] = useState(5);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  const fetchComplaintDetails = async () => {
    try {
      const [compRes, msgRes, fbRes] = await Promise.all([
        api.get(`/complaints/${id}`),
        api.get(`/chat/${id}`),
        api.get(`/feedback/complaint/${id}`),
      ]);

      setComplaint(compRes.data.complaint);
      setSelectedStatus(compRes.data.complaint.status);
      setMessages(msgRes.data.messages);
      setFeedback(fbRes.data.feedback);
    } catch (err) {
      console.error('Error fetching complaint details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaintDetails();

    // Auto refresh chat messages every 5 seconds for real-time interaction
    const interval = setInterval(async () => {
      try {
        const msgRes = await api.get(`/chat/${id}`);
        setMessages(msgRes.data.messages);
      } catch (err) {}
    }, 5000);

    return () => clearInterval(interval);
  }, [id]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      const res = await api.post(`/chat/${id}`, { message: newMessage });
      setMessages([...messages, res.data.chatMessage]);
      setNewMessage('');
    } catch (err) {
      alert('Failed to send message');
    }
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    try {
      await api.patch(`/complaints/${id}/status`, {
        status: selectedStatus,
        comment: statusComment || `Status changed to ${selectedStatus}`,
      });
      setStatusComment('');
      alert(`Status updated to ${selectedStatus}`);
      fetchComplaintDetails();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status');
    }
  };

  const handleSubmitFeedback = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/feedback', {
        complaintId: id,
        rating,
        comments: feedbackComment,
      });
      setFeedback(res.data.feedback);
      setFeedbackSubmitted(true);
      alert('Thank you for rating our resolution service!');
    } catch (err) {
      alert(err.response?.data?.message || 'Error submitting feedback');
    }
  };

  if (loading) return <div style={{ padding: '3rem', textAlign: 'center' }}>Loading complaint details & timeline...</div>;
  if (!complaint) return <div style={{ padding: '3rem', textAlign: 'center' }}>Complaint not found.</div>;

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
      <button className="btn btn-secondary" onClick={() => navigate(-1)} style={{ marginBottom: '1.5rem', padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>
        <ArrowLeft size={16} /> Back to Dashboard
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '1.5rem' }}>
        {/* Left Column: Complaint Overview & Chat */}
        <div>
          <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
              <div>
                <span className="priority-badge" style={{ marginBottom: '0.5rem', display: 'inline-block' }}>
                  <PriorityBadge priority={complaint.priority} />
                </span>
                <h1 style={{ fontSize: '1.75rem', fontWeight: '800', margin: '0.3rem 0' }}>{complaint.title}</h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  Category: <strong>{complaint.category}</strong> • Created on {new Date(complaint.createdAt).toLocaleString()}
                </p>
              </div>
              <StatusBadge status={complaint.status} />
            </div>

            <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '1rem', borderRadius: '10px', marginTop: '1rem', border: '1px solid var(--border-color)' }}>
              <h4 style={{ fontSize: '0.85rem', color: 'var(--text-dim)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Description</h4>
              <p style={{ fontSize: '0.95rem', lineHeight: '1.6', color: 'var(--text-main)' }}>{complaint.description}</p>
            </div>
          </div>

          {/* Real-time Communication Thread */}
          <div className="glass-card">
            <h3 style={{ marginBottom: '1rem', fontSize: '1.2rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <MessageSquare size={20} color="var(--primary)" /> Real-Time Resolution Chat
            </h3>

            <div style={{
              height: '320px', overflowY: 'auto', background: 'rgba(15, 23, 42, 0.6)',
              padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-color)', marginBottom: '1rem',
              display: 'flex', flexDirection: 'column', gap: '0.85rem'
            }}>
              {messages.length === 0 ? (
                <div style={{ margin: 'auto', textAlign: 'center', color: 'var(--text-dim)', fontSize: '0.9rem' }}>
                  No messages yet. Send a message below to start chatting.
                </div>
              ) : (
                messages.map((msg) => {
                  const isMe = msg.senderId?._id === user?.id || msg.senderId === user?.id;
                  return (
                    <div key={msg._id} style={{
                      alignSelf: isMe ? 'flex-end' : 'flex-start',
                      maxWidth: '75%',
                      background: isMe ? 'linear-gradient(135deg, #6366f1, #4f46e5)' : 'rgba(30, 41, 59, 0.9)',
                      color: '#fff',
                      padding: '0.75rem 1rem',
                      borderRadius: isMe ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                      fontSize: '0.9rem',
                    }}>
                      <div style={{ fontSize: '0.7rem', opacity: 0.8, marginBottom: '0.2rem', display: 'flex', justifyContent: 'space-between', gap: '1rem' }}>
                        <span>{msg.senderId?.name || 'User'} ({msg.senderId?.role || 'SYSTEM'})</span>
                        <span>{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <div>{msg.message}</div>
                    </div>
                  );
                })
              )}
            </div>

            <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: '0.75rem' }}>
              <input
                type="text"
                className="form-control"
                placeholder="Type your response or update..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
              />
              <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem 1.25rem' }}>
                <Send size={18} />
              </button>
            </form>
          </div>

          {/* User Feedback Form if Resolved */}
          {complaint.status === 'Resolved' && user.role === 'USER' && (
            <div className="glass-card" style={{ marginTop: '1.5rem', border: '1px solid var(--border-highlight)' }}>
              <h3 style={{ marginBottom: '0.75rem', fontSize: '1.2rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Star size={20} color="#facc15" /> Resolution Feedback & Rating
              </h3>

              {feedback ? (
                <div className="alert alert-success">
                  <CheckCircle2 size={18} />
                  <span>You rated this resolution {feedback.rating} / 5 Stars. Comment: "{feedback.comments || 'No comments'}"</span>
                </div>
              ) : (
                <form onSubmit={handleSubmitFeedback}>
                  <div className="form-group">
                    <label className="form-label">Rate Resolution Service</label>
                    <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          type="button"
                          key={star}
                          style={{
                            background: 'none', border: 'none', cursor: 'pointer',
                            color: star <= rating ? '#facc15' : 'var(--text-dim)', fontSize: '1.5rem'
                          }}
                          onClick={() => setRating(star)}
                        >
                          ★
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Comments & Experience</label>
                    <textarea
                      className="form-control"
                      rows="2"
                      placeholder="Share your thoughts on how your complaint was handled..."
                      value={feedbackComment}
                      onChange={(e) => setFeedbackComment(e.target.value)}
                    ></textarea>
                  </div>

                  <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                    Submit Resolution Feedback
                  </button>
                </form>
              )}
            </div>
          )}
        </div>

        {/* Right Sidebar: Status Workflow Timeline & Handler Info */}
        <div>
          {/* Assigned Agent Card */}
          <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
            <h4 style={{ fontSize: '0.85rem', color: 'var(--text-dim)', textTransform: 'uppercase', marginBottom: '0.85rem' }}>Assigned Handler</h4>
            {complaint.agentId ? (
              <div>
                <div style={{ fontWeight: '700', fontSize: '1.05rem' }}>{complaint.agentId.name}</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{complaint.agentId.email}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--accent-cyan)', marginTop: '0.2rem' }}>{complaint.agentId.department}</div>
              </div>
            ) : (
              <div style={{ color: 'var(--text-dim)', fontSize: '0.9rem' }}>Pending admin assignment</div>
            )}
          </div>

          {/* Status Update Control for AGENT & ADMIN */}
          {(user.role === 'AGENT' || user.role === 'ADMIN') && (
            <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
              <h4 style={{ fontSize: '0.85rem', color: 'var(--text-dim)', textTransform: 'uppercase', marginBottom: '0.85rem' }}>Update Status</h4>
              <form onSubmit={handleUpdateStatus}>
                <div className="form-group">
                  <select
                    className="form-control"
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Assigned">Assigned</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
                <div className="form-group">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Status update note..."
                    value={statusComment}
                    onChange={(e) => setStatusComment(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%', fontSize: '0.85rem' }}>
                  Update Workflow Status
                </button>
              </form>
            </div>
          )}

          {/* Audit History Log / Progress Timeline */}
          <div className="glass-card">
            <h4 style={{ fontSize: '0.85rem', color: 'var(--text-dim)', textTransform: 'uppercase', marginBottom: '1rem' }}>Progress Audit Log</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {complaint.history.map((log, idx) => (
                <div key={idx} style={{ display: 'flex', gap: '0.75rem', fontSize: '0.85rem' }}>
                  <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--primary)', marginTop: '0.3rem', flexShrink: 0 }}></div>
                  <div>
                    <div style={{ fontWeight: '600' }}>{log.status}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{log.comment}</div>
                    <div style={{ color: 'var(--text-dim)', fontSize: '0.75rem', marginTop: '0.1rem' }}>
                      {new Date(log.timestamp).toLocaleString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComplaintDetail;
