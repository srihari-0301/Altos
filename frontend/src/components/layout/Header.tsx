import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Search, Menu } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

interface HeaderProps {
  onOpenMobileMenu?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenMobileMenu }) => {
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const [greeting] = useState(() => {
    const hour = new Date().getHours();
    return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        navigate('/command');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navigate]);

  return (
    <header className="fixed top-0 right-0 left-0 lg:left-64 h-16 z-30 flex items-center justify-between px-4 sm:px-6 bg-[#06080f]/80 backdrop-blur-xl border-b border-slate-800/80">
      <div className="flex items-center gap-3">
        {onOpenMobileMenu && (
          <button
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5"
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>
        )}
        <div>
          <span className="text-sm text-slate-400">{greeting}, </span>
          <span className="font-semibold text-slate-100">
            {user?.full_name?.split(' ')[0] || 'Alex'}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Quick Command */}
        <button
          onClick={() => navigate('/command')}
          className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm bg-slate-900/90 border border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700 transition-colors"
        >
          <Search size={14} />
          <span>Ask ALTOS…</span>
          <kbd className="text-[11px] px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-400">
            ⌘K
          </kbd>
        </button>

        {/* Notifications */}
        <button
          onClick={() => navigate('/notifications')}
          aria-label="Notifications"
          className="relative p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
        >
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-violet-500 ring-2 ring-[#06080f]" />
        </button>

        {/* Avatar */}
        <button
          onClick={() => navigate('/settings')}
          aria-label="Account settings"
          className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white bg-gradient-to-br from-violet-600 to-blue-600 shadow-md shadow-violet-600/20 hover:scale-105 transition-transform"
        >
          {user?.full_name?.[0] || user?.email?.[0] || 'A'}
        </button>
      </div>
    </header>
  );
};
