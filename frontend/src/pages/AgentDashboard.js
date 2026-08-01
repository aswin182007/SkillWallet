import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { StatusBadge, PriorityBadge } from '../components/StatusBadge';
import { CheckCircle2, Clock, Inbox, ArrowUpRight, MessageCircle } from 'lucide-react';

const AgentDashboard = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useContext(AuthContext);

  const fetchAssignedComplaints = async () => {
    try {
      const res = await api.get('/complaints');
      setComplaints(res.data.complaints);
    } catch (err) {
      console.error('Failed to load agent complaints:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignedComplaints();
  }, []);

  const handleQuickStatusUpdate = async (complaintId, newStatus) => {
    try {
      await api.patch(`/complaints/${complaintId}/status`, {
        status: newStatus,
        comment: `Agent updated status to ${newStatus}`,
      });
      fetchAssignedComplaints();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status');
    }
  };

  const assignedCount = complaints.length;
  const activeCount = complaints.filter((c) => c.status !== 'Resolved' && c.status !== 'Rejected').length;
  const resolvedCount = complaints.filter((c) => c.status === 'Resolved').length;

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: '800' }}>Support Agent Portal</h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Assigned to <strong>{user?.name}</strong> ({user?.department})
        </p>
      </div>

      {/* KPI Stats */}
      <div className="kpi-grid">
        <div className="glass-card kpi-card">
          <div className="kpi-icon"><Inbox size={24} /></div>
          <div>
            <div className="kpi-value">{assignedCount}</div>
            <div className="kpi-label">Total Assigned</div>
          </div>
        </div>

        <div className="glass-card kpi-card">
          <div className="kpi-icon" style={{ background: 'rgba(168, 85, 247, 0.15)', color: '#c084fc' }}><Clock size={24} /></div>
          <div>
            <div className="kpi-value">{activeCount}</div>
            <div className="kpi-label">Active Tickets</div>
          </div>
        </div>

        <div className="glass-card kpi-card">
          <div className="kpi-icon" style={{ background: 'rgba(34, 197, 94, 0.15)', color: '#4ade80' }}><CheckCircle2 size={24} /></div>
          <div>
            <div className="kpi-value">{resolvedCount}</div>
            <div className="kpi-label">Closed / Resolved</div>
          </div>
        </div>
      </div>

      {/* Assigned Tickets Table */}
      <div className="glass-card">
        <h3 style={{ marginBottom: '1.25rem', fontSize: '1.2rem', fontWeight: '700' }}>Assigned Resolution Queue</h3>

        {loading ? (
          <p style={{ color: 'var(--text-muted)' }}>Fetching assigned workload...</p>
        ) : complaints.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
            <Inbox size={48} color="var(--text-dim)" style={{ marginBottom: '1rem' }} />
            <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)' }}>No complaints assigned to your queue yet.</p>
          </div>
        ) : (
          <div className="custom-table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Ticket Subject</th>
                  <th>Customer</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Quick Action</th>
                  <th>Resolution & Chat</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((item) => (
                  <tr key={item._id}>
                    <td style={{ fontWeight: '600' }}>{item.title}</td>
                    <td>
                      <div>{item.userId?.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.userId?.email}</div>
                    </td>
                    <td>{item.category}</td>
                    <td><PriorityBadge priority={item.priority} /></td>
                    <td><StatusBadge status={item.status} /></td>
                    <td>
                      <select
                        className="form-control"
                        style={{ padding: '0.3rem 0.5rem', fontSize: '0.8rem', width: 'auto' }}
                        value={item.status}
                        onChange={(e) => handleQuickStatusUpdate(item._id, e.target.value)}
                      >
                        <option value="Assigned">Assigned</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    </td>
                    <td>
                      <Link to={`/complaint/${item._id}`} className="btn btn-secondary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>
                        <MessageCircle size={14} /> Open Thread <ArrowUpRight size={14} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AgentDashboard;
