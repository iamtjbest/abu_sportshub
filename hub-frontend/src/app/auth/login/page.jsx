'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Eye, EyeOff, UserPlus, LogIn } from 'lucide-react';
import { useSportsHub } from '../../../context/SportsHubContext';
import { FACULTIES, LEVELS, NIGERIAN_STATES } from '../../../lib/constants';

export default function AuthGatePage() {
  const router = useRouter();
  const { signUpAccount, loginAccount } = useSportsHub();

  const [mode, setMode] = useState('signup'); // signup | login
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    fullName: '',
    matricNumber: '',
    faculty: FACULTIES[0],
    department: '',
    level: '300L',
    gender: 'Male',
    stateOfOrigin: 'Kaduna',
    phone: '',
    role: 'student',
    email: '',
    password: '',
  });

  const redirectByUser = (user) => {
    const role = user?.role || 'student';
    if (role === 'super_admin') {
      router.push('/admin/analytics');
    } else if (role === 'faculty_dos' || role === 'faculty_ambassador') {
      if (user.approval_status !== 'approved') router.push('/pending-approval');
      else router.push('/faculty-portal');
    } else {
      router.push('/');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'signup') {
        const user = await signUpAccount(form);
        redirectByUser(user);
      } else {
        const user = await loginAccount(form);
        redirectByUser(user);
      }
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const showDevQuickLogins = false;

  return (
    <div className="min-h-screen bg-[#0F172A] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-2xl space-y-5">
        <div className="text-center space-y-1.5">
          <img
            src="/images/icon.png"
            alt="ABUSRC Sports Hub Icon"
            className="w-14 h-14 rounded-2xl object-cover mx-auto shadow-md border border-slate-200"
          />
          <h1 className="font-display font-bold text-2xl text-[#0F172A]">
            ABUSRC Sports Hub
          </h1>
          <p className="text-xs text-slate-500">
            One Campus. Every Sport. Verified. Sign up or log in to access your portal.
          </p>
        </div>

        {/* Sign Up / Login Switcher */}
        <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError('');
            }}
            className={`py-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 min-h-[40px] transition ${
              mode === 'signup'
                ? 'bg-[#006837] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <UserPlus className="w-4 h-4" />
            Sign Up
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`py-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 min-h-[40px] transition ${
              mode === 'login'
                ? 'bg-[#006837] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <LogIn className="w-4 h-4" />
            Login
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-[#FEE2E2] text-[#B91C1C] text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'signup' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Account Role *
                </label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm font-semibold min-h-[44px] bg-slate-50"
                >
                  <option value="student">Student / Player</option>
                  <option value="faculty_dos">Faculty DOS (Requires Super Admin Approval)</option>
                  <option value="faculty_ambassador">Faculty Ambassador (Requires Super Admin Approval)</option>
                </select>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Full Name *
                  </label>
                  <input
                    required
                    placeholder="e.g. Ibrahim Musa"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm min-h-[44px]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    ABU Matric Number *
                  </label>
                  <input
                    required
                    placeholder="e.g. U21CE1042"
                    value={form.matricNumber}
                    onChange={(e) =>
                      setForm({ ...form, matricNumber: e.target.value.toUpperCase() })
                    }
                    className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm font-mono-tabular uppercase min-h-[44px]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Faculty *
                  </label>
                  <select
                    value={form.faculty}
                    onChange={(e) => setForm({ ...form, faculty: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm min-h-[44px]"
                  >
                    {FACULTIES.map((f) => (
                      <option key={f}>{f}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Department *
                  </label>
                  <input
                    required
                    placeholder="e.g. Computer Engineering"
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm min-h-[44px]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Level *
                  </label>
                  <select
                    value={form.level}
                    onChange={(e) => setForm({ ...form, level: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm min-h-[44px]"
                  >
                    {LEVELS.map((l) => (
                      <option key={l}>{l}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Gender *
                  </label>
                  <select
                    value={form.gender}
                    onChange={(e) => setForm({ ...form, gender: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm min-h-[44px]"
                  >
                    <option>Male</option>
                    <option>Female</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    State of Origin *
                  </label>
                  <select
                    value={form.stateOfOrigin}
                    onChange={(e) => setForm({ ...form, stateOfOrigin: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm min-h-[44px]"
                  >
                    {NIGERIAN_STATES.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    WhatsApp Phone *
                  </label>
                  <input
                    required
                    placeholder="0803..."
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm min-h-[44px]"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Email Address *
            </label>
            <input
              type="email"
              required
              placeholder="name@abu.edu.ng"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm min-h-[44px]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Password *
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full border border-slate-300 rounded-lg pl-3 pr-11 py-2.5 text-sm min-h-[44px]"
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-500 hover:text-[#0F172A]"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#006837] hover:bg-[#004D29] text-white font-semibold text-sm rounded-lg py-2.5 min-h-[44px] inline-flex items-center justify-center gap-2"
          >
            {mode === 'signup' ? (
              <>
                <UserPlus className="w-4 h-4" />
                {loading ? 'Creating Account...' : 'Create Account'}
              </>
            ) : (
              <>
                <Lock className="w-4 h-4" />
                {loading ? 'Signing in...' : 'Login to Portal'}
              </>
            )}
          </button>

          {mode === 'signup' && (form.role === 'faculty_dos' || form.role === 'faculty_ambassador') && (
            <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-2.5 text-center">
              Faculty DOS &amp; Ambassador accounts remain <strong>pending</strong> until verified by the Super Admin. You will receive an email once approved.
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
