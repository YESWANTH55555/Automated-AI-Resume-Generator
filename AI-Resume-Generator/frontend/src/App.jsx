import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProfileProvider } from './context/ProfileContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Jobs from './pages/Jobs';
import ResumeTemplates from './pages/ResumeTemplates';
import ResumeEditor from './pages/ResumeEditor';
import ResumeHistory from './pages/ResumeHistory';
import Settings from './pages/Settings';

function App() {
  return (
    <AuthProvider>
      <ProfileProvider>
        <Router>
          <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected Dashboard Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <Dashboard />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <Profile />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/jobs"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <Jobs />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/resume/templates"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <ResumeTemplates />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/resume/editor/:id"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <ResumeEditor />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/resume/history"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <ResumeHistory />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <Settings />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          {/* Fallback Redirection */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Router>
      </ProfileProvider>
    </AuthProvider>
  );
}

export default App;
