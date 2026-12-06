import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, Lock, Mail, User, ArrowRight, ShieldCheck, ArrowLeft } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

export const AuthPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(location.pathname === '/register');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { login, register, isLoading } = useAuthStore();

  useEffect(() => {
    if (location.pathname === '/register') setIsRegister(true);
    if (location.pathname === '/login') setIsRegister(false);
  }, [location.pathname]);

  const handleFillDemo = () => {
    setIsRegister(false);
    setEmail('demo@altos.ai');
    setPassword('demo1234');
    setErrorMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    try {
      if (isRegister) {
        await register(email, password, fullName);
      } else {
        await login(email, password);
      }
      navigate('/dashboard');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
        'Authentication failed. Please verify credentials.';
      setErrorMsg(msg);
    }
  };

  return (
    <div className="min-h-screen bg-[#06080f] text-slate-100 bg-grid-pattern flex flex-col justify-center items-center px-4 py-10 relative overflow-hidden">
      {/* Ambient Glow */}
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full bg-violet-600/15 blur-[130px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="w-full max-w-md relative z-10"
      >
        <button
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft size={14} />
          Back to ALTOS Home
        </button>

        {/* Logo & Header */}
        <div className="text-center mb-7">
          <div className="inline-flex w-12 h-12 rounded-2xl items-center justify-center bg-gradient-to-br from-violet-600 to-blue-600 shadow-xl shadow-violet-600/30 mb-4">
            <Zap size={24} className="text-white" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">
            {isRegister ? 'Create your ALTOS account' : 'Welcome back to ALTOS'}
          </h1>
          <p className="text-sm text-slate-400 mt-1.5">
            {isRegister
              ? 'Deploy your personal multi-agent AI Chief of Staff'
              : 'Sign in to access your AI Personal Chief of Staff'}
          </p>
        </div>

        {/* Auth Card */}
        <div className="glass p-6 sm:p-8 rounded-3xl shadow-2xl">
          {/* Mode Switcher */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#06080f] border border-slate-800 mb-6">
            <button
              type="button"
              onClick={() => { setIsRegister(false); setErrorMsg(null); }}
              className={`py-2 rounded-lg text-xs font-semibold transition-all ${
                !isRegister ? 'bg-violet-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setIsRegister(true); setErrorMsg(null); }}
              className={`py-2 rounded-lg text-xs font-semibold transition-all ${
                isRegister ? 'bg-violet-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              Create Account
            </button>
          </div>

          {/* Quick Demo Credentials Pill */}
          <div className="mb-6 p-3.5 rounded-2xl bg-violet-500/10 border border-violet-500/25 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <ShieldCheck size={17} className="text-violet-400 shrink-0" />
              <div className="text-xs">
                <span className="font-semibold text-violet-200">Hackathon Demo Account</span>
                <p className="text-[11px] text-slate-400 font-mono">demo@altos.ai • demo1234</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleFillDemo}
              className="text-xs px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white font-semibold transition-colors shrink-0"
            >
              Autofill
            </button>
          </div>

          {errorMsg && (
            <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <User size={16} className="absolute left-3.5 top-3 text-slate-500" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Alex Chen"
                    className="w-full bg-[#06080f] border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-violet-500 transition-colors"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-3 text-slate-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="demo@altos.ai"
                  className="w-full bg-[#06080f] border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-violet-500 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-3 text-slate-500" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#06080f] border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-violet-500 transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-2 py-3 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 shadow-lg shadow-violet-600/25 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <span>{isLoading ? 'Authenticating...' : isRegister ? 'Create Account' : 'Sign In'}</span>
              <ArrowRight size={16} />
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
};
