import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Zap, LayoutDashboard, Terminal, Users, Mail,
  Calendar, DollarSign, RotateCcw, FileText, CheckSquare,
  Bell, History, Settings, LogOut, X
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useAltosStore } from '../../store/altosStore';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/command', icon: Terminal, label: 'Command Center' },
  { to: '/agents', icon: Users, label: 'Agents' },
  { to: '/inbox', icon: Mail, label: 'Inbox' },
  { to: '/calendar', icon: Calendar, label: 'Calendar' },
  { to: '/financial', icon: DollarSign, label: 'Financial' },
  { to: '/refunds', icon: RotateCcw, label: 'Refunds' },
  { to: '/documents', icon: FileText, label: 'Documents' },
  { to: '/productivity', icon: CheckSquare, label: 'Productivity' },
  { to: '/notifications', icon: Bell, label: 'Notifications' },
  { to: '/activity', icon: History, label: 'Activity History' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

interface SidebarProps {
  mobileOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen = false, onClose }) => {
  const { logout, user } = useAuthStore();
  const { agentStatuses } = useAltosStore();
  const navigate = useNavigate();

  const activeAgents = agentStatuses.filter((a) => a.status === 'active').length;

  const handleLogout = () => {
    navigate('/', { replace: true });
    setTimeout(() => logout(), 0);
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed left-0 top-0 h-full w-64 flex flex-col z-50 bg-[#0b1020]/95 backdrop-blur-xl border-r border-slate-800/80 transition-transform duration-300 lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800/80">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-gradient-to-br from-violet-600 to-blue-600 shadow-lg shadow-violet-600/25">
              <Zap size={18} className="text-white" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight text-slate-50">ALTOS</span>
              <p className="text-[11px] text-slate-400">AI Chief of Staff</p>
            </div>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5"
              aria-label="Close navigation"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-violet-600/20 to-blue-600/15 text-violet-300 border border-violet-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-white/5 border border-transparent'
                }`
              }
            >
              <Icon size={17} />
              <span>{label}</span>
            </NavLink>
          ))}

          {/* Agent Status */}
          <div className="mt-6 pt-4 px-3 border-t border-slate-800/80">
            <p className="text-[11px] font-semibold uppercase tracking-widest mb-3 text-slate-500">
              Agent Status
            </p>
            <div className="space-y-2">
              {agentStatuses.slice(0, 4).map((agent) => (
                <div key={agent.name} className="flex items-center gap-2">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      agent.status === 'active'
                        ? 'animate-pulse bg-blue-400'
                        : agent.status === 'completed'
                        ? 'bg-emerald-400'
                        : agent.status === 'error'
                        ? 'bg-rose-400'
                        : 'bg-slate-600'
                    }`}
                  />
                  <span className="text-xs text-slate-400">{agent.name}</span>
                </div>
              ))}
            </div>
            {activeAgents > 0 && (
              <div className="mt-3 px-2.5 py-1 rounded-lg text-xs bg-blue-500/10 text-blue-400 border border-blue-500/20">
                {activeAgents} agent{activeAgents > 1 ? 's' : ''} running
              </div>
            )}
          </div>
        </nav>

        {/* User + Logout */}
        <div className="px-4 py-4 border-t border-slate-800/80">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white bg-gradient-to-br from-violet-600 to-blue-600">
              {user?.full_name?.[0] || user?.email?.[0] || 'A'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate text-slate-100">
                {user?.full_name || user?.email || 'Demo User'}
              </p>
              <p className="text-xs truncate text-slate-400">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-slate-400 transition-colors hover:text-rose-300 hover:bg-rose-500/10"
          >
            <LogOut size={15} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>
    </>
  );
};
