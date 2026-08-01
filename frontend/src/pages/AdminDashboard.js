import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { StatusBadge, PriorityBadge } from '../components/StatusBadge';
import { BarChart3, Users, ShieldAlert, CheckCircle2, UserCheck, ArrowUpRight, Star } from 'lucide-react';

const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAgentMap, setSelectedAgentMap] = useState({});

  const fetchData = async () => {
    try {
      const [analyticsRes, complaintsRes, agentsRes] = await Promise.all([
        api.get('/admin/analytics'),
        api.get('/complaints'),
        api.get('/admin/agents'),
      ]);

      setAnalytics(analyticsRes.data);
      setComplaints(complaintsRes.data.complaints);
      setAgents(agentsRes.data.agents);
    } catch (err) {
      console.error('Failed to load admin dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAssignAgent = async (complaintId) => {
    const agentId = selectedAgentMap[complaintId];
    if (!agentId) {
      alert('Please select an agent from the dropdown first');
      return;
    }

    try {
      await api.patch(`/complaints/${complaintId}/assign`, { agentId });
      alert('Agent assigned successfully!');
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error assigning agent');
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: '800' }}>Admin Management & Analytics</h1>
        <p style={{ color: 'var(--text-muted)' }}>System-wide oversight, workload distribution, and resolution performance.</p>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-muted)' }}>Loading system statistics...</p>
      ) : (
        <>
          {/* System Metrics */}
          <div className="kpi-grid">
            <div className="glass-card kpi-card">
              <div className="kpi-icon"><BarChart3 size={24} /></div>
              <div>
                <div className="kpi-value">{analytics?.summary?.totalComplaints}</div>
                <div className="kpi-label">Total System Tickets</div>
              </div>
            </div>

            <div className="glass-card kpi-card">
              <div className="kpi-icon" style={{ background: 'rgba(34, 197, 94, 0.15)', color: '#4ade80' }}><CheckCircle2 size={24} /></div>
              <div>
                <div className="kpi-value">{analytics?.summary?.resolutionRate}</div>
                <div className="kpi-label">Resolution Efficiency</div>
              </div>
            </div>

            <div className="glass-card kpi-card">
              <div className="kpi-icon" style={{ background: 'rgba(234, 179, 8, 0.15)', color: '#facc15' }}><Star size={24} /></div>
              <div>
                <div className="kpi-value">{analytics?.summary?.averageRating} / 5.0</div>
                <div className="kpi-label">Avg User Rating</div>
              </div>
            </div>

            <div className="glass-card kpi-card">
              <div className="kpi-icon" style={{ background: 'rgba(6, 182, 212, 0.15)', color: '#22d3ee' }}><Users size={24} /></div>
              <div>
                <div className="kpi-value">{analytics?.summary?.totalAgents}</div>
                <div className="kpi-label">Active Support Agents</div>
              </div>
            </div>
          </div>

          {/* Support Agents Workload Section */}
          <div className="glass-card" style={{ marginBottom: '2rem' }}>
            <h3 style={{ marginBottom: '1.25rem', fontSize: '1.2rem', fontWeight: '700' }}>Support Agents Workload</h3>
            <div className="custom-table-container">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Agent Name</th>
                    <th>Email</th>
                    <th>Department</th>
                    <th>Active Assignments</th>
                    <th>Total Resolved</th>
                  </tr>
                </thead>
                <tbody>
                  {agents.map((agent) => (
                    <tr key={agent._id}>
                      <td style={{ fontWeight: '600' }}>{agent.name}</td>
                      <td>{agent.email}</td>
                      <td>{agent.department}</td>
                      <td style={{ color: '#c084fc', fontWeight: '700' }}>{agent.assignedActiveCount}</td>
                      <td style={{ color: '#4ade80', fontWeight: '700' }}>{agent.resolvedCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* All Complaints Dispatching & Routing Table */}
          <div className="glass-card">
            <h3 style={{ marginBottom: '1.25rem', fontSize: '1.2rem', fontWeight: '700' }}>All Complaints Directory</h3>
            <div className="custom-table-container">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Ticket Title</th>
                    <th>Submitted By</th>
                    <th>Category</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Assigned Handler</th>
                    <th>Assign / Reassign Agent</th>
                    <th>View Details</th>
                  </tr>
                </thead>
                <tbody>
                  {complaints.map((item) => (
                    <tr key={item._id}>
                      <td style={{ fontWeight: '600' }}>{item.title}</td>
                      <td>{item.userId?.name || 'Unknown User'}</td>
                      <td>{item.category}</td>
                      <td><PriorityBadge priority={item.priority} /></td>
                      <td><StatusBadge status={item.status} /></td>
                      <td>{item.agentId ? item.agentId.name : <span style={{ color: 'var(--text-dim)' }}>Unassigned</span>}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                          <select
                            className="form-control"
                            style={{ padding: '0.3rem 0.5rem', fontSize: '0.8rem', width: 'auto' }}
                            value={selectedAgentMap[item._id] || (item.agentId ? item.agentId._id : '')}
                            onChange={(e) =>
                              setSelectedAgentMap({ ...selectedAgentMap, [item._id]: e.target.value })
                            }
                          >
                            <option value="">-- Select Agent --</option>
                            {agents.map((ag) => (
                              <option key={ag._id} value={ag._id}>
                                {ag.name} ({ag.department})
                              </option>
                            ))}
                          </select>
                          <button
                            className="btn btn-primary"
                            style={{ padding: '0.35rem 0.65rem', fontSize: '0.75rem' }}
                            onClick={() => handleAssignAgent(item._id)}
                          >
                            <UserCheck size={14} /> Assign
                          </button>
                        </div>
                      </td>
                      <td>
                        <Link to={`/complaint/${item._id}`} className="btn btn-secondary" style={{ padding: '0.35rem 0.65rem', fontSize: '0.8rem' }}>
                          <ArrowUpRight size={14} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminDashboard;
