import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  User,
  Briefcase,
  History,
  LogOut,
  Menu,
  X,
  Sparkles,
  FileCheck,
  Settings as SettingsIcon
} from 'lucide-react';

const DashboardLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'My Profile', href: '/profile', icon: User },
    { name: 'Jobs & Analysis', href: '/jobs', icon: Briefcase },
    { name: 'Resume History', href: '/resume/history', icon: History },
    { name: 'Settings', href: '/settings', icon: SettingsIcon },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => {
    if (path === '/dashboard') {
      return location.pathname === '/dashboard';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className="h-screen bg-dark-bg flex overflow-hidden">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 md:hidden backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col w-64 glass-panel border-r border-dark-border/40 transform transition-transform duration-300 ease-in-out md:translate-x-0 md:static ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Logo Section */}
        <div className="flex items-center gap-3 px-6 py-6 border-b border-dark-border/30">
          <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-500 to-teal-500 text-white shadow-md">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <span className="font-display font-bold text-lg bg-gradient-to-r from-white via-indigo-200 to-teal-200 bg-clip-text text-transparent">
              ResumeAI
            </span>
            <span className="text-[10px] block text-indigo-400 font-medium -mt-1 tracking-wider uppercase">
              Optimizer
            </span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.name}
                to={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group ${
                  active
                    ? 'bg-gradient-to-r from-indigo-600/20 to-indigo-500/10 text-white border-l-4 border-indigo-500 shadow-glass-hover'
                    : 'text-dark-muted hover:text-white hover:bg-dark-card/30'
                }`}
              >
                <Icon
                  className={`w-5 h-5 transition-transform group-hover:scale-110 duration-200 ${
                    active ? 'text-indigo-400' : 'text-dark-muted group-hover:text-white'
                  }`}
                />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* User Footer Profile & Logout */}
        <div className="p-4 border-t border-dark-border/30 space-y-3">
          <div className="flex items-center gap-3 px-2">
            <div className="w-9 h-9 rounded-full bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 font-bold">
              {user?.name ? user.name[0].toUpperCase() : 'U'}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-semibold text-white truncate">{user?.name || 'User'}</p>
              <p className="text-xs text-dark-muted truncate">{user?.email || 'email@example.com'}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all duration-200 group border border-transparent hover:border-red-500/20"
          >
            <LogOut className="w-5 h-5 group-hover:-translate-x-0.5 transition-transform" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Body */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header (Top Nav) */}
        <header className="flex items-center justify-between px-6 py-4 glass-panel border-b border-dark-border/20 md:px-8">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-dark-muted hover:text-white md:hidden"
          >
            <Menu className="w-6 h-6" />
          </button>

          {/* Breadcrumb Title */}
          <div className="flex items-center gap-2">
            <FileCheck className="w-5 h-5 text-indigo-400" />
            <h1 className="text-lg font-bold text-white tracking-wide">
              Automated Resume Optimization
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <span className="text-xs text-dark-muted block">System Status</span>
              <span className="text-xs font-semibold text-teal-400 flex items-center gap-1.5 justify-end">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-ping"></span>
                AI Active
              </span>
            </div>
          </div>
        </header>

        {/* Content Section */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-dark-card/20 via-dark-bg to-dark-bg">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
