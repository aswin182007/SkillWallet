import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

// Components & Guard
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import UserDashboard from './pages/UserDashboard';
import AgentDashboard from './pages/AgentDashboard';
import AdminDashboard from './pages/AdminDashboard';
import ComplaintDetail from './pages/ComplaintDetail';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app-container">
          <Navbar />
          <main className="main-content">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* User Dashboard Route */}
              <Route element={<ProtectedRoute allowedRoles={['USER']} />}>
                <Route path="/dashboard" element={<UserDashboard />} />
              </Route>

              {/* Agent Dashboard Route */}
              <Route element={<ProtectedRoute allowedRoles={['AGENT']} />}>
                <Route path="/agent" element={<AgentDashboard />} />
              </Route>

              {/* Admin Dashboard Route */}
              <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
                <Route path="/admin" element={<AdminDashboard />} />
              </Route>

              {/* Shared Complaint Detail & Chat Route */}
              <Route element={<ProtectedRoute allowedRoles={['USER', 'AGENT', 'ADMIN']} />}>
                <Route path="/complaint/:id" element={<ComplaintDetail />} />
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
