import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  GraduationCap,
  Lock,
  Mail,
  ShieldCheck,
  Building2,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import Button from '../../components/common/Button';

export const Login = () => {
  const [email, setEmail] = useState('superadmin@schoolerp.in');
  const [password, setPassword] = useState('Admin@123');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMessage('Please enter both email and password.');
      return;
    }

    setLoading(true);
    setErrorMessage('');

    const res = await login(email, password);
    setLoading(false);

    if (res.success) {
      navigate('/dashboard');
    } else {
      setErrorMessage(res.message || 'Invalid credentials');
    }
  };

  const handleQuickLogin = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setErrorMessage('');
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden font-sans">
      {/* Dynamic Background Glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />

      {/* Main Container */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4">
        {/* School Crest */}
        <div className="flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center text-white shadow-xl shadow-brand-500/30 ring-4 ring-white/10 mb-4">
            <GraduationCap className="w-9 h-9" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Delhi Public International School
          </h1>
          <div className="inline-flex items-center space-x-2 mt-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs text-slate-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span className="font-medium">CBSE Affiliation # 2026/10293</span>
            <span className="text-slate-600">•</span>
            <span className="text-brand-400 font-semibold">Enterprise ERP</span>
          </div>
        </div>

        {/* Card Box */}
        <div className="mt-8 bg-slate-900/90 backdrop-blur-xl py-8 px-6 sm:px-10 shadow-2xl rounded-3xl border border-slate-800/80">
          <h2 className="text-lg font-bold text-white mb-1">
            Institutional Sign In
          </h2>
          <p className="text-xs text-slate-400 mb-6">
            Enter your authorized educational credentials to access your dashboard.
          </p>

          {errorMessage && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-950/60 border border-rose-800/80 text-rose-300 text-xs flex items-center space-x-2 animate-in fade-in">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-400" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Staff / Student / Parent Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@schoolerp.in"
                  className="w-full bg-slate-950 border border-slate-700/80 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Password
                </label>
                <a href="#forgot" className="text-2xs text-brand-400 hover:text-brand-300 font-medium">
                  Forgot Password?
                </a>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-slate-950 border border-slate-700/80 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all"
                />
              </div>
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                loading={loading}
                className="w-full py-3 text-sm font-semibold rounded-xl bg-brand-600 hover:bg-brand-500 text-white shadow-lg shadow-brand-500/25 transition-all"
              >
                Authenticate & Enter ERP
              </Button>
            </div>
          </form>

          {/* One-Click Demo Personas */}
          <div className="mt-8 pt-6 border-t border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <span className="text-2xs font-bold uppercase tracking-wider text-slate-400 flex items-center">
                <Sparkles className="w-3 h-3 mr-1 text-amber-400" />
                One-Click Quick Personas (Testing)
              </span>
              <span className="text-2xs text-brand-400 font-mono">21 Roles</span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-2xs">
              <button
                type="button"
                onClick={() => handleQuickLogin('superadmin@schoolerp.in', 'Admin@123')}
                className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-left text-slate-200 border border-slate-700 transition-colors"
              >
                <div className="font-bold text-brand-400">Super Admin</div>
                <div className="text-slate-400 truncate">Master Console</div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('principal@schoolerp.in', 'Principal@123')}
                className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-left text-slate-200 border border-slate-700 transition-colors"
              >
                <div className="font-bold text-indigo-400">Principal</div>
                <div className="text-slate-400 truncate">Academic Command</div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('teacher@schoolerp.in', 'Teacher@123')}
                className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-left text-slate-200 border border-slate-700 transition-colors"
              >
                <div className="font-bold text-emerald-400">Teacher</div>
                <div className="text-slate-400 truncate">Classroom & Grades</div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('student@schoolerp.in', 'Student@123')}
                className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-left text-slate-200 border border-slate-700 transition-colors"
              >
                <div className="font-bold text-sky-400">Student</div>
                <div className="text-slate-400 truncate">LMS & Results</div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('parent@schoolerp.in', 'Parent@123')}
                className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-left text-slate-200 border border-slate-700 transition-colors"
              >
                <div className="font-bold text-amber-400">Parent</div>
                <div className="text-slate-400 truncate">Fee Pay & 360°</div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('accountant@schoolerp.in', 'Admin@123')}
                className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-left text-slate-200 border border-slate-700 transition-colors"
              >
                <div className="font-bold text-purple-400">Accountant</div>
                <div className="text-slate-400 truncate">Fees & Ledgers</div>
              </button>
            </div>
          </div>
        </div>

        {/* Security badge footer */}
        <div className="mt-6 flex items-center justify-center space-x-2 text-2xs text-slate-500">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          <span>256-Bit Encrypted Session • Role-Based Access Control • Indian CBSE / ICSE Compliant</span>
        </div>
      </div>
    </div>
  );
};

export default Login;

