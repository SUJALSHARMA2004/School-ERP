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
  AlertCircle,
  School,
  KeyRound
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
    if (e) e.preventDefault();
    if (!email || !password) {
      setErrorMessage('Please enter both institutional email and password.');
      return;
    }

    setLoading(true);
    setErrorMessage('');

    try {
      const res = await login(email, password);
      setLoading(false);

      if (res.success) {
        navigate('/dashboard');
      } else {
        setErrorMessage(res.message || 'Invalid institutional credentials. Please try again.');
      }
    } catch (err) {
      setLoading(false);
      setErrorMessage(err.message || 'Authentication error.');
    }
  };

  const handleQuickLoginAndEnter = async (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setErrorMessage('');
    setLoading(true);

    try {
      const res = await login(demoEmail, demoPassword);
      setLoading(false);
      if (res.success) {
        navigate('/dashboard');
      } else {
        setErrorMessage(res.message || 'Sign in error');
      }
    } catch (err) {
      setLoading(false);
      setErrorMessage(err.message || 'Error logging in');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/40 to-indigo-50/30 flex flex-col justify-center py-10 sm:px-6 lg:px-8 relative overflow-hidden font-sans text-slate-800">
      {/* Dynamic Background Academic Accents */}
      <div className="absolute top-10 left-10 w-96 h-96 bg-brand-100/40 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-indigo-100/40 rounded-full blur-3xl pointer-events-none" />

      {/* Main Container */}
      <div className="sm:mx-auto sm:w-full sm:max-w-xl relative z-10 px-4">
        {/* School Crest & Institution Header */}
        <div className="flex flex-col items-center text-center">
          <div className="w-18 h-18 rounded-2xl bg-gradient-to-tr from-brand-700 via-indigo-600 to-brand-800 flex items-center justify-center text-white shadow-xl shadow-brand-700/20 ring-4 ring-white mb-3 p-4">
            <GraduationCap className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Career Convent High School Garhi
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 font-medium">
            Institutional Management & Campus Operations ERP
          </p>
          <div className="inline-flex items-center space-x-2 mt-2 px-3.5 py-1 rounded-full bg-white border border-slate-200/90 text-xs text-slate-600 shadow-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="font-semibold text-slate-800">MP / CBSE Affiliation # 2026/10293</span>
            <span className="text-slate-400">•</span>
            <span className="text-brand-600 font-bold">Main Campus</span>
          </div>
        </div>

        {/* Card Box (Light Theme) */}
        <div className="mt-7 bg-white py-8 px-6 sm:px-10 shadow-xl shadow-slate-200/60 rounded-3xl border border-slate-200/90">
          <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                Authorized Educational Sign In
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Sign in with your verified staff, student, or guardian account
              </p>
            </div>
            <div className="hidden sm:flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-3xs font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Portal Live</span>
            </div>
          </div>

          {errorMessage && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center space-x-2.5">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-500" />
              <span className="font-medium">{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Institutional Email ID
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@schoolerp.in"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-brand-600 focus:ring-1 focus:ring-brand-600 transition-all font-medium"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Secure Password
                </label>
                <span className="text-2xs text-brand-600 font-semibold cursor-pointer hover:underline">
                  Forgot Password?
                </span>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-brand-600 focus:ring-1 focus:ring-brand-600 transition-all font-medium"
                />
              </div>
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                loading={loading}
                className="w-full py-3 text-sm font-bold rounded-xl bg-brand-600 hover:bg-brand-700 text-white shadow-md shadow-brand-600/25 transition-all flex items-center justify-center space-x-2"
              >
                <span>Authenticate & Access ERP</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </form>

          {/* One-Click Demo Personas (Light Cards) */}
          <div className="mt-8 pt-5 border-t border-slate-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-2xs font-bold uppercase tracking-wider text-slate-500 flex items-center">
                <Sparkles className="w-3.5 h-3.5 mr-1.5 text-amber-500" />
                One-Click Quick Personas (Instant Access)
              </span>
              <span className="text-3xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-mono font-semibold">
                Click any card to enter
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-2xs">
              <button
                type="button"
                onClick={() => handleQuickLoginAndEnter('superadmin@schoolerp.in', 'Admin@123')}
                className="p-2.5 rounded-xl bg-slate-50 hover:bg-brand-50/70 text-left border border-slate-200 hover:border-brand-300 transition-all group"
              >
                <div className="font-bold text-brand-700 group-hover:text-brand-800 flex items-center justify-between">
                  <span>Super Admin</span>
                  <KeyRound className="w-3 h-3 text-brand-500 opacity-60 group-hover:opacity-100" />
                </div>
                <div className="text-slate-500 truncate text-3xs mt-0.5">Master Console</div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLoginAndEnter('principal@schoolerp.in', 'Principal@123')}
                className="p-2.5 rounded-xl bg-slate-50 hover:bg-indigo-50/70 text-left border border-slate-200 hover:border-indigo-300 transition-all group"
              >
                <div className="font-bold text-indigo-700 group-hover:text-indigo-800 flex items-center justify-between">
                  <span>Principal</span>
                  <KeyRound className="w-3 h-3 text-indigo-500 opacity-60 group-hover:opacity-100" />
                </div>
                <div className="text-slate-500 truncate text-3xs mt-0.5">Academic Lead</div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLoginAndEnter('teacher@schoolerp.in', 'Teacher@123')}
                className="p-2.5 rounded-xl bg-slate-50 hover:bg-emerald-50/70 text-left border border-slate-200 hover:border-emerald-300 transition-all group"
              >
                <div className="font-bold text-emerald-700 group-hover:text-emerald-800 flex items-center justify-between">
                  <span>Teacher</span>
                  <KeyRound className="w-3 h-3 text-emerald-500 opacity-60 group-hover:opacity-100" />
                </div>
                <div className="text-slate-500 truncate text-3xs mt-0.5">Marks & Classes</div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLoginAndEnter('student@schoolerp.in', 'Student@123')}
                className="p-2.5 rounded-xl bg-slate-50 hover:bg-sky-50/70 text-left border border-slate-200 hover:border-sky-300 transition-all group"
              >
                <div className="font-bold text-sky-700 group-hover:text-sky-800 flex items-center justify-between">
                  <span>Student</span>
                  <KeyRound className="w-3 h-3 text-sky-500 opacity-60 group-hover:opacity-100" />
                </div>
                <div className="text-slate-500 truncate text-3xs mt-0.5">LMS & Results</div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLoginAndEnter('parent@schoolerp.in', 'Parent@123')}
                className="p-2.5 rounded-xl bg-slate-50 hover:bg-amber-50/70 text-left border border-slate-200 hover:border-amber-300 transition-all group"
              >
                <div className="font-bold text-amber-700 group-hover:text-amber-800 flex items-center justify-between">
                  <span>Parent</span>
                  <KeyRound className="w-3 h-3 text-amber-500 opacity-60 group-hover:opacity-100" />
                </div>
                <div className="text-slate-500 truncate text-3xs mt-0.5">Fees & Progress</div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLoginAndEnter('accountant@schoolerp.in', 'Admin@123')}
                className="p-2.5 rounded-xl bg-slate-50 hover:bg-purple-50/70 text-left border border-slate-200 hover:border-purple-300 transition-all group"
              >
                <div className="font-bold text-purple-700 group-hover:text-purple-800 flex items-center justify-between">
                  <span>Accountant</span>
                  <KeyRound className="w-3 h-3 text-purple-500 opacity-60 group-hover:opacity-100" />
                </div>
                <div className="text-slate-500 truncate text-3xs mt-0.5">Fee & Ledger</div>
              </button>
            </div>
          </div>
        </div>

        {/* Security badge footer */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center space-y-1 sm:space-y-0 sm:space-x-3 text-2xs text-slate-500 text-center">
          <div className="flex items-center space-x-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span className="font-medium text-slate-600">256-Bit SSL Encrypted Session</span>
          </div>
          <span className="hidden sm:inline text-slate-300">•</span>
          <span>Role-Based Access Control</span>
          <span className="hidden sm:inline text-slate-300">•</span>
          <span>Indian CBSE / MP Board Compliant</span>
        </div>
      </div>
    </div>
  );
};

export default Login;
