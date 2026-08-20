import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useDemo } from '../context/DemoContext';
import { Shield, Lock, Mail, ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';

export const Login: React.FC = () => {
  const { login } = useAuth();
  const { showToast } = useDemo();
  const navigate = useNavigate();

  const [email, setEmail] = useState('parent@familyguard.com');
  const [password, setPassword] = useState('parent123');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(email, password);
      showToast(`Welcome back, ${user.name}!`, 'success');
      if (user.role === 'PARENT') {
        navigate('/parent/dashboard');
      } else {
        navigate('/child/dashboard');
      }
    } catch (err: any) {
      showToast(err.message || 'Login failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setLoading(true);
    try {
      const user = await login(demoEmail, demoPass);
      showToast(`Logged in as ${user.name} (${user.role})`, 'success');
      if (user.role === 'PARENT') {
        navigate('/parent/dashboard');
      } else {
        navigate('/child/dashboard');
      }
    } catch (err: any) {
      showToast(err.message || 'Quick login failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy-bg flex flex-col justify-center items-center p-4 relative overflow-hidden">
      {/* Dynamic Background Accents */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-steel-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-icy-DEFAULT/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-md w-full glass-card rounded-3xl p-8 border border-steel-500/30 shadow-2xl relative z-10">
        {/* Logo Branding */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="p-4 rounded-2xl bg-gradient-to-br from-steel-600 to-steel-700 shadow-steel-glow text-white mb-3">
            <Shield className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">
            Family<span className="text-icy-DEFAULT">Guard</span>
          </h1>
          <p className="text-xs text-silver-muted font-semibold mt-1">
            Monitor. Understand. Control. Build Healthy Gaming Habits.
          </p>
        </div>

        {/* Quick Demo Login Cards */}
        <div className="mb-6 space-y-2">
          <span className="text-[11px] font-bold text-silver-muted uppercase tracking-wider block text-center mb-2">
            ⚡ Quick Hackathon Demo Logins
          </span>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleQuickLogin('parent@familyguard.com', 'parent123')}
              className="p-3 rounded-xl bg-navy-card hover:bg-steel-600/30 border border-steel-500/30 text-left transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-sky-200">Parent Portal</span>
                <Sparkles className="w-3.5 h-3.5 text-icy-DEFAULT group-hover:rotate-12 transition-transform" />
              </div>
              <p className="text-[10px] text-silver-muted truncate mt-0.5">parent@familyguard.com</p>
            </button>

            <button
              type="button"
              onClick={() => handleQuickLogin('child@familyguard.com', 'child123')}
              className="p-3 rounded-xl bg-navy-card hover:bg-emerald-500/20 border border-emerald-500/30 text-left transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-300">Child Portal</span>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 group-hover:scale-110 transition-transform" />
              </div>
              <p className="text-[10px] text-silver-muted truncate mt-0.5">child@familyguard.com</p>
            </button>
          </div>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-silver-muted mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-silver-muted absolute left-3.5 top-3.5" />
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-navy-card border border-slate-border text-silver-light text-sm focus:outline-none focus:border-steel-500"
                placeholder="parent@familyguard.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-silver-muted mb-1.5">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-silver-muted absolute left-3.5 top-3.5" />
              <input
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-navy-card border border-slate-border text-silver-light text-sm focus:outline-none focus:border-steel-500"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-steel-600 hover:bg-steel-500 text-white font-bold text-sm shadow-steel-glow flex items-center justify-center gap-2 transition-all mt-2"
          >
            {loading ? (
              <span>Authenticating...</span>
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Demo Account Reference Footer */}
        <div className="mt-6 pt-4 border-t border-slate-border text-center text-xs text-silver-muted">
          <p>Parent: <code className="text-icy-DEFAULT">parent@familyguard.com</code> / <code className="text-silver-light">parent123</code></p>
          <p className="mt-0.5">Child: <code className="text-emerald-400">child@familyguard.com</code> / <code className="text-silver-light">child123</code></p>
        </div>
      </div>
    </div>
  );
};
