import React from 'react';
import { Link } from 'react-router-dom';
import {
  Shield, Zap, MessageSquare, BarChart3, ArrowRight,
  CheckCircle2, Clock, Users, Star, Lock
} from 'lucide-react';

const Home = () => {
  return (
    <div>
      {/* ── Hero ── */}
      <section className="hero-section">
        <div className="hero-eyebrow">
          <Zap size={13} /> Intelligent Complaint Resolution Platform
        </div>
        <h1 className="hero-title">
          Handle Every Complaint<br />
          with <span className="gradient-text">Full Transparency</span>
        </h1>
        <p className="hero-desc">
          ResolvX bridges users, support agents, and administrators through a unified platform —
          real-time ticket tracking, direct communication threads, and live performance analytics.
        </p>
        <div className="hero-actions">
          <Link to="/register" className="btn btn-primary btn-lg">
            Start for Free <ArrowRight size={18} />
          </Link>
          <Link to="/login" className="btn btn-secondary btn-lg">
            Sign In to Account
          </Link>
        </div>
      </section>

      {/* ── Stats Strip ── */}
      <div className="stats-strip">
        <div className="stat-item">
          <div className="stat-num">99.2%</div>
          <div className="stat-label">Resolution Rate</div>
        </div>
        <div className="stat-item">
          <div className="stat-num">&lt; 2hrs</div>
          <div className="stat-label">Avg. Response Time</div>
        </div>
        <div className="stat-item">
          <div className="stat-num">4.8★</div>
          <div className="stat-label">User Satisfaction</div>
        </div>
        <div className="stat-item">
          <div className="stat-num">3 Roles</div>
          <div className="stat-label">User, Agent & Admin</div>
        </div>
      </div>

      {/* ── Features ── */}
      <section>
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <h2 style={{ fontSize: '1.85rem', fontWeight: 800, letterSpacing: '-0.5px', color: 'var(--text-white)' }}>
            Everything you need to resolve issues fast
          </h2>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem', fontSize: '0.95rem' }}>
            Purpose-built for transparent, end-to-end complaint lifecycle management
          </p>
        </div>

        <div className="features-grid">
          <div className="glass-card feature-card glow">
            <div className="feature-icon kpi-icon-primary">
              <Zap size={22} color="var(--primary-light)" />
            </div>
            <div className="feature-title">Instant Ticket Dispatch</div>
            <div className="feature-desc">
              Complaints are categorized by type and urgency, then routed to the right support agent automatically.
            </div>
          </div>

          <div className="glass-card feature-card glow">
            <div className="feature-icon kpi-icon-cyan">
              <MessageSquare size={22} color="var(--accent-cyan)" />
            </div>
            <div className="feature-title">Live Agent Chat</div>
            <div className="feature-desc">
              Integrated message threads keep users and agents synchronized at every step until the ticket closes.
            </div>
          </div>

          <div className="glass-card feature-card glow">
            <div className="feature-icon kpi-icon-purple">
              <BarChart3 size={22} color="#c084fc" />
            </div>
            <div className="feature-title">Admin Analytics</div>
            <div className="feature-desc">
              Real-time KPIs: resolution efficiency, category breakdowns, agent workload, and customer satisfaction scores.
            </div>
          </div>

          <div className="glass-card feature-card glow">
            <div className="feature-icon kpi-icon-emerald">
              <CheckCircle2 size={22} color="var(--accent-emerald)" />
            </div>
            <div className="feature-title">Status Timeline</div>
            <div className="feature-desc">
              A full audit log tracks every state change — from Pending → Assigned → In Progress → Resolved — with timestamps.
            </div>
          </div>

          <div className="glass-card feature-card glow">
            <div className="feature-icon kpi-icon-amber">
              <Star size={22} color="#fbbf24" />
            </div>
            <div className="feature-title">Feedback & Ratings</div>
            <div className="feature-desc">
              Users rate their resolution experience after every resolved ticket, driving continuous service improvement.
            </div>
          </div>

          <div className="glass-card feature-card glow">
            <div className="feature-icon kpi-icon-rose">
              <Lock size={22} color="#fb7185" />
            </div>
            <div className="feature-title">Role-Based Security</div>
            <div className="feature-desc">
              JWT authentication, bcrypt hashed passwords, and granular role middleware protect every API endpoint.
            </div>
          </div>
        </div>
      </section>

      {/* ── Role Cards ── */}
      <section style={{ marginTop: '4rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <h2 style={{ fontSize: '1.85rem', fontWeight: 800, letterSpacing: '-0.5px', color: 'var(--text-white)' }}>
            Built for three distinct roles
          </h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem' }}>
          {[
            {
              role: 'USER', icon: <Users size={22} />, color: 'kpi-icon-primary',
              desc: 'Submit complaints, track status in real-time, chat with your assigned agent, and rate resolved tickets.',
              actions: ['Submit & track tickets', 'Direct agent messaging', 'View status timeline', 'Rate resolution']
            },
            {
              role: 'AGENT', icon: <Shield size={22} />, color: 'kpi-icon-cyan',
              desc: 'Manage your assigned complaint queue, update ticket statuses, and communicate with users.',
              actions: ['View assigned queue', 'Update ticket status', 'Reply to user messages', 'Close resolved issues']
            },
            {
              role: 'ADMIN', icon: <BarChart3 size={22} />, color: 'kpi-icon-purple',
              desc: 'Oversee the entire platform, assign agents, monitor performance, and manage all users.',
              actions: ['Assign & route complaints', 'System KPI analytics', 'Manage agents & users', 'Monitor resolution rate']
            }
          ].map(({ role, icon, color, desc, actions }) => (
            <div key={role} className="glass-card" style={{ border: '1px solid var(--border-color)' }}>
              <div className={`kpi-icon ${color}`} style={{ marginBottom: '1rem' }}>{icon}</div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--text-white)' }}>
                {role === 'USER' ? '👤 User' : role === 'AGENT' ? '🛠️ Support Agent' : '⚙️ Administrator'}
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.87rem', lineHeight: '1.6', marginBottom: '1rem' }}>{desc}</p>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                {actions.map(a => (
                  <li key={a} style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <CheckCircle2 size={13} color="var(--accent-emerald)" />
                    {a}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ textAlign: 'center', padding: '5rem 0 2rem' }}>
        <div className="glass-card" style={{ maxWidth: '600px', margin: '0 auto', background: 'linear-gradient(135deg, rgba(99,102,241,0.1), rgba(6,182,212,0.1))', border: '1px solid rgba(99,102,241,0.3)' }}>
          <h2 style={{ fontSize: '1.7rem', fontWeight: 800, marginBottom: '0.75rem', color: 'var(--text-white)' }}>
            Ready to get started?
          </h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.75rem' }}>
            Join ResolvX and transform how your organization handles complaints.
          </p>
          <Link to="/register" className="btn btn-primary btn-lg">
            Create Free Account <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
