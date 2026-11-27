import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getRoleDefaultPath } from '../../utils/roles';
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
  KeyRound,
  Award,
  Users
} from 'lucide-react';
import Button from '../../components/common/Button';

export const Login = () => {
  const [email, setEmail] = useState('superadmin@schoolerp.in');
  const [password, setPassword] = useState('Admin@123');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const { login, user, isAuthenticated } = useAuth();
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
        navigate(getRoleDefaultPath(res.user?.role));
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
        navigate(getRoleDefaultPath(res.user?.role));
      } else {
        setErrorMessage(res.message || 'Sign in error');
      }
    } catch (err) {
      setLoading(false);
      setErrorMessage(err.message || 'Error logging in');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 flex flex-col justify-center py-8 px-4 sm:px-6 lg:px-8 font-sans text-slate-800 antialiased relative overflow-hidden">
      {/* Centered Soft School Logo Watermark */}
      <div className="fixed inset-0 pointer-events-none z-0 flex items-center justify-center overflow-hidden" aria-hidden="true">
        <img
          src="/assets/school-logo.png"
          alt="Career Convent High School Watermark"
          className="w-[450px] sm:w-[580px] max-w-[85vw] h-auto object-contain select-none pointer-events-none opacity-[0.035] filter grayscale contrast-125"
        />
      </div>

      {/* Dynamic Background Light Accents */}
      <div className="absolute top-10 left-10 w-96 h-96 bg-brand-100/40 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-indigo-100/40 rounded-full blur-3xl pointer-events-none" />

      {/* Main Dual-Column Showcase Container */}
      <div className="max-w-6xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
        
        {/* Left Column: Campus Life & Real Photos Showcase (Hidden on small screens, prominent on lg) */}
        <div className="hidden lg:flex lg:col-span-5 flex-col space-y-5">
          {/* Header Card */}
          <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-3">
            <div className="flex items-center space-x-3">
              <img
                src="/assets/school-logo.png"
                alt="Career Convent Logo"
                className="w-14 h-14 object-contain rounded-2xl bg-white p-1 border border-slate-200 shadow-xs"
              />
              <div>
                <span className="text-3xs font-extrabold uppercase tracking-wider text-brand-700 bg-brand-50 border border-brand-200 px-2.5 py-0.5 rounded-full">
                  MP Board (MPBSE) Recognized
                </span>
                <h2 className="text-lg font-black text-slate-900 tracking-tight mt-1">
                  Career Convent High School
                </h2>
                <p className="text-xs text-slate-500 font-semibold">Garhi, Madhya Pradesh</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed pt-1">
              Welcome to the official institutional ERP platform. Providing high-standard secondary education under the <strong>Madhya Pradesh Board of Secondary Education (MPBSE)</strong>.
            </p>
          </div>

          {/* Student Circle Photo Card */}
          <div className="relative rounded-3xl overflow-hidden shadow-md border border-slate-200 group">
            <img
              src="/assets/students-circle.jpg"
              alt="Career Convent High School Students"
              className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-transparent flex flex-col justify-end p-4 text-white">
              <span className="text-3xs font-bold uppercase tracking-wider bg-brand-600/90 text-white px-2 py-0.5 rounded-full w-max">
                Student Community
              </span>
              <h3 className="text-sm font-bold mt-1">
                Joyful Learning & All-Round Development
              </h3>
              <p className="text-3xs text-slate-200">
                Garhi Campus • High School Classes (Class 1 to 10)
              </p>
            </div>
          </div>

          {/* Faculty Stage Photo Card */}
          <div className="relative rounded-3xl overflow-hidden shadow-md border border-slate-200 group">
            <img
              src="/assets/faculty-stage.jpg"
              alt="Faculty and Management on Republic Day"
              className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent flex flex-col justify-end p-4 text-white">
              <span className="text-3xs font-bold uppercase tracking-wider bg-emerald-600/90 text-white px-2 py-0.5 rounded-full w-max">
                Leadership & Faculty
              </span>
              <h3 className="text-sm font-bold mt-1">
                Dedicated Teaching Staff & Annual Celebrations
              </h3>
              <p className="text-3xs text-slate-200">
                Republic Day 26th January Celebration on Main Stage
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Institutional Login Card */}
        <div className="lg:col-span-7 flex flex-col justify-center">
          {/* Mobile School Crest Header (visible on mobile/tablet) */}
          <div className="flex flex-col items-center text-center lg:hidden mb-6">
            <img
              src="/assets/school-logo.png"
              alt="Career Convent High School Logo"
              className="w-20 h-20 object-contain rounded-2xl bg-white p-1 border border-slate-200 shadow-md mb-2"
            />
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              Career Convent High School Garhi
            </h1>
            <div className="inline-flex items-center space-x-2 mt-1.5 px-3 py-1 rounded-full bg-white border border-slate-200 text-xs text-slate-700 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="font-bold text-slate-800">MP Board (MPBSE) Recognized</span>
              <span className="text-slate-400">•</span>
              <span className="text-brand-700 font-bold">Garhi Campus</span>
            </div>
          </div>

          {/* Clean White Card Box */}
          <div className="bg-white py-8 px-6 sm:px-10 shadow-xl shadow-slate-200/70 rounded-3xl border border-slate-200/90">
            {/* Desktop Brand Header Inside Form */}
            <div className="hidden lg:flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
              <div className="flex items-center space-x-3">
                <img
                  src="/assets/school-logo.png"
                  alt="Career Convent High School Logo"
                  className="w-14 h-14 object-contain rounded-2xl bg-white p-1 border border-slate-200 shadow-xs"
                />
                <div>
                  <h2 className="text-lg font-black text-slate-900 leading-tight">
                    Career Convent High School
                  </h2>
                  <div className="flex items-center space-x-1.5 mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    <span className="text-3xs uppercase tracking-wider text-brand-700 font-bold">
                      Garhi • MP Board (MPBSE)
                    </span>
                  </div>
                </div>
              </div>

              <span className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-3xs font-bold">
                Session 2026-27
              </span>
            </div>

            <div className="mb-4">
              <h3 className="text-base font-bold text-slate-900">
                Institutional Portal Sign In
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Enter your authorized educational credentials to access your administrative, faculty, or student portal.
              </p>
            </div>

            {isAuthenticated && user && (
              <div className="mb-4 p-3 rounded-2xl bg-brand-50 border border-brand-200 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span className="text-xs text-brand-900 font-medium">
                    Signed in as <strong>{user.firstName} {user.lastName}</strong> ({user.roleLabel || user.role})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(getRoleDefaultPath(user?.role))}
                  className="text-xs bg-brand-600 hover:bg-brand-700 text-white font-bold px-3 py-1.5 rounded-xl transition-all flex items-center space-x-1 shadow-xs"
                >
                  <span>Enter Workspace</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {errorMessage && (
              <div className="mb-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center space-x-2.5">
                <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-500" />
                <span className="font-semibold">{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Staff / Student / Guardian Email ID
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
                    Password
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

              <div className="pt-1">
                <Button
                  type="submit"
                  loading={loading}
                  className="w-full py-3 text-sm font-bold rounded-xl bg-brand-600 hover:bg-brand-700 text-white shadow-md shadow-brand-600/25 transition-all flex items-center justify-center space-x-2"
                >
                  <span>Authenticate & Enter School ERP</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </form>

            {/* One-Click Quick Personas */}
            <div className="mt-6 pt-5 border-t border-slate-100">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-2xs font-bold uppercase tracking-wider text-slate-500 flex items-center">
                  <Sparkles className="w-3.5 h-3.5 mr-1.5 text-amber-500" />
                  Instant 1-Click Personas (Testing)
                </span>
                <span className="text-3xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-mono font-bold">
                  Click to enter directly
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-2xs">
                <button
                  type="button"
                  onClick={() => handleQuickLoginAndEnter('superadmin@schoolerp.in', 'Admin@123')}
                  className="p-2.5 rounded-xl bg-slate-50 hover:bg-brand-50/80 text-left border border-slate-200 hover:border-brand-300 transition-all group"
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
                  className="p-2.5 rounded-xl bg-slate-50 hover:bg-indigo-50/80 text-left border border-slate-200 hover:border-indigo-300 transition-all group"
                >
                  <div className="font-bold text-indigo-700 group-hover:text-indigo-800 flex items-center justify-between">
                    <span>Principal</span>
                    <KeyRound className="w-3 h-3 text-indigo-500 opacity-60 group-hover:opacity-100" />
                  </div>
                  <div className="text-slate-500 truncate text-3xs mt-0.5">Academic Head</div>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickLoginAndEnter('teacher@schoolerp.in', 'Teacher@123')}
                  className="p-2.5 rounded-xl bg-slate-50 hover:bg-emerald-50/80 text-left border border-slate-200 hover:border-emerald-300 transition-all group"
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
                  className="p-2.5 rounded-xl bg-slate-50 hover:bg-sky-50/80 text-left border border-slate-200 hover:border-sky-300 transition-all group"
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
                  className="p-2.5 rounded-xl bg-slate-50 hover:bg-amber-50/80 text-left border border-slate-200 hover:border-amber-300 transition-all group"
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
                  className="p-2.5 rounded-xl bg-slate-50 hover:bg-purple-50/80 text-left border border-slate-200 hover:border-purple-300 transition-all group"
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
          <div className="mt-5 flex flex-col sm:flex-row items-center justify-center space-y-1 sm:space-y-0 sm:space-x-3 text-2xs text-slate-500 text-center">
            <div className="flex items-center space-x-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span className="font-semibold text-slate-700">256-Bit SSL Encrypted Session</span>
            </div>
            <span className="hidden sm:inline text-slate-300">•</span>
            <span>MPBSE (Madhya Pradesh Board) Curriculum</span>
            <span className="hidden sm:inline text-slate-300">•</span>
            <span>Shiksha Portal Compliant</span>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Login;
