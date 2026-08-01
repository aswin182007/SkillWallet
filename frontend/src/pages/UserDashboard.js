import React, { useState, useEffect, useContext } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { StatusBadge, PriorityBadge } from '../components/StatusBadge';
import { PlusCircle, FileText, CheckCircle2, Clock, AlertCircle, ArrowUpRight } from 'lucide-react';

const UserDashboard = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const [showModal, setShowModal] = useState(searchParams.get('new') === 'true');

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Technical',
    priority: 'Medium',
  });
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { user } = useContext(AuthContext);

  const fetchComplaints = async () => {
    try {
      const res = await api.get('/complaints');
      setComplaints(res.data.complaints);
    } catch (err) {
      console.error('Failed to fetch complaints:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const handleCreateComplaint = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitSuccess('');
    setSubmitting(true);

    try {
      await api.post('/complaints', formData);
      setSubmitSuccess('Complaint lodged successfully! An agent will be assigned shortly.');
      setFormData({ title: '', description: '', category: 'Technical', priority: 'Medium' });
      fetchComplaints();
      setTimeout(() => {
        setShowModal(false);
        setSubmitSuccess('');
      }, 1500);
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Error submitting complaint');
    } finally {
      setSubmitting(false);
    }
  };

  // Metrics calculation
  const totalCount = complaints.length;
  const pendingCount = complaints.filter((c) => c.status === 'Pending').length;
  const inProgressCount = complaints.filter((c) => c.status === 'In Progress' || c.status === 'Assigned').length;
  const resolvedCount = complaints.filter((c) => c.status === 'Resolved').length;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: '800' }}>User Workspace</h1>
          <p style={{ color: 'var(--text-muted)' }}>Welcome back, {user?.name}. Manage and track your registered issues.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <PlusCircle size={18} /> Lodge New Complaint
        </button>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="glass-card kpi-card">
          <div className="kpi-icon"><FileText size={24} /></div>
          <div>
            <div className="kpi-value">{totalCount}</div>
            <div className="kpi-label">Total Submitted</div>
          </div>
        </div>

        <div className="glass-card kpi-card">
          <div className="kpi-icon" style={{ background: 'rgba(234, 179, 8, 0.15)', color: '#facc15' }}><Clock size={24} /></div>
          <div>
            <div className="kpi-value">{pendingCount}</div>
            <div className="kpi-label">Pending Dispatch</div>
          </div>
        </div>

        <div className="glass-card kpi-card">
          <div className="kpi-icon" style={{ background: 'rgba(168, 85, 247, 0.15)', color: '#c084fc' }}><Clock size={24} /></div>
          <div>
            <div className="kpi-value">{inProgressCount}</div>
            <div className="kpi-label">In Resolution</div>
          </div>
        </div>

        <div className="glass-card kpi-card">
          <div className="kpi-icon" style={{ background: 'rgba(34, 197, 94, 0.15)', color: '#4ade80' }}><CheckCircle2 size={24} /></div>
          <div>
            <div className="kpi-value">{resolvedCount}</div>
            <div className="kpi-label">Resolved</div>
          </div>
        </div>
      </div>

      {/* Complaint List Table */}
      <div className="glass-card">
        <h3 style={{ marginBottom: '1.25rem', fontSize: '1.2rem', fontWeight: '700' }}>Your Registered Complaints</h3>

        {loading ? (
          <p style={{ color: 'var(--text-muted)' }}>Loading tickets...</p>
        ) : complaints.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
            <FileText size={48} color="var(--text-dim)" style={{ marginBottom: '1rem' }} />
            <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)' }}>No complaints submitted yet.</p>
            <button className="btn btn-secondary" style={{ marginTop: '1rem' }} onClick={() => setShowModal(true)}>
              File Your First Ticket
            </button>
          </div>
        ) : (
          <div className="custom-table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Ticket Title</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Assigned Handler</th>
                  <th>Created Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((item) => (
                  <tr key={item._id}>
                    <td style={{ fontWeight: '600' }}>{item.title}</td>
                    <td>{item.category}</td>
                    <td><PriorityBadge priority={item.priority} /></td>
                    <td><StatusBadge status={item.status} /></td>
                    <td>{item.agentId ? item.agentId.name : <span style={{ color: 'var(--text-dim)' }}>Unassigned</span>}</td>
                    <td>{new Date(item.createdAt).toLocaleDateString()}</td>
                    <td>
                      <Link to={`/complaint/${item._id}`} className="btn btn-secondary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>
                        View Timeline <ArrowUpRight size={14} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal for New Complaint */}
      {showModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0, 0, 0, 0.75)', backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem'
        }}>
          <div className="glass-card" style={{ maxWidth: '560px', width: '100%', border: '1px solid var(--border-highlight)' }}>
            <h2 style={{ marginBottom: '1.25rem', fontSize: '1.5rem', fontWeight: '700' }}>Lodge New Complaint</h2>

            {submitError && <div className="alert alert-error"><AlertCircle size={18} /><span>{submitError}</span></div>}
            {submitSuccess && <div className="alert alert-success"><CheckCircle2 size={18} /><span>{submitSuccess}</span></div>}

            <form onSubmit={handleCreateComplaint}>
              <div className="form-group">
                <label className="form-label">Subject / Short Title</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Account billing discrepancy"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    className="form-control"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    <option value="Technical">Technical</option>
                    <option value="Billing">Billing & Payment</option>
                    <option value="Service">Service Issue</option>
                    <option value="Account">Account Access</option>
                    <option value="Hardware">Hardware / Logistics</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Priority Impact</label>
                  <select
                    className="form-control"
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                  >
                    <option value="Low">Low (General Inquiry)</option>
                    <option value="Medium">Medium (Standard Issue)</option>
                    <option value="High">High (Service Disruption)</option>
                    <option value="Urgent">Urgent (Critical Failure)</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Detailed Description</label>
                <textarea
                  className="form-control"
                  rows="4"
                  placeholder="Describe your issue with steps or errors encountered..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                ></textarea>
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Submitting...' : 'Lodge Complaint'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserDashboard;
