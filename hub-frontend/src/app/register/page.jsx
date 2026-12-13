'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Upload, ArrowRight, ArrowLeft, ShieldAlert } from 'lucide-react';
import { useSportsHub } from '../../context/SportsHubContext';
import {
  FACULTIES,
  NIGERIAN_STATES,
  LEVELS,
  SPORTS,
  SPORT_EVENT_PRESETS,
} from '../../lib/constants';
import { compressImageToDataUrl } from '../../lib/imageCompression';

export default function RegisterPage() {
  const { activeSession, currentUser, athletes, checkAthleteExists, registerAthlete } = useSportsHub();
  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [checkingDuplicate, setCheckingDuplicate] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState(null);

  const existingProfile =
    currentUser?.role === 'student'
      ? athletes.find(
          (a) =>
            a.session === activeSession &&
            ((currentUser.matric_number &&
              a.matric_number.toUpperCase() === currentUser.matric_number.toUpperCase()) ||
              (currentUser.email && a.email?.toLowerCase() === currentUser.email.toLowerCase()))
        )
      : null;

  const completedRecord = submittedRecord || existingProfile;

  const [form, setForm] = useState({
    full_name: currentUser?.full_name?.replace(' (Student-Athlete)', '') || '',
    matric_number: currentUser?.matric_number || '',
    gender: 'Male',
    level: '300L',
    faculty: currentUser?.assigned_faculty || FACULTIES[0],
    department: '',
    state_of_origin: 'Kaduna',
    phone: '',
    email: currentUser?.email || '',
    competitions: [],
    sport: SPORTS[0],
    secondary_sport: '',
    event_category: SPORT_EVENT_PRESETS[SPORTS[0]][0],
    headshot_url: '',
    headshot_kb: 0,
    id_card_url: '',
    id_card_kb: 0,
    state_proof_url: '',
    state_proof_kb: 0,
    consent: false,
  });

  const handleFileUpload = async (e, fieldUrl, fieldKb) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageToDataUrl(file, 280, 900);
      setForm((prev) => ({
        ...prev,
        [fieldUrl]: compressed.dataUrl,
        [fieldKb]: compressed.sizeKB,
      }));
    } catch (err) {
      setError(err.message || 'Could not process image.');
    }
  };

  const validateStep = (currentStep) => {
    setError('');
    if (currentStep === 1) {
      if (!form.full_name.trim() || !form.matric_number.trim() || !form.department.trim() || !form.phone.trim()) {
        setError('Please complete Full Name, Matric Number, Department, and WhatsApp Phone Number.');
        return false;
      }
    }
    return true;
  };

  const handleNext = async () => {
    if (!validateStep(step)) return;
    if (step === 1) {
      setCheckingDuplicate(true);
      try {
        const existing = await checkAthleteExists(form.matric_number);
        if (existing) {
          setError(
            `Matric ${existing.matric_number} is already registered for ${activeSession} (Athlete Code: ${existing.athlete_code}, Status: ${existing.status}). Duplicate registration is not permitted.`
          );
          return;
        }
      } finally {
        setCheckingDuplicate(false);
      }
    }
    setStep((s) => Math.min(3, s + 1));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.consent) {
      setError('You must accept the Directorate data privacy & eligibility consent checkbox.');
      return;
    }
    setSubmitting(true);
    try {
      const record = await registerAthlete(form);
      setSubmittedRecord(record);
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (completedRecord) {
    return (
      <div className="max-w-xl mx-auto px-4 py-10">
        <div className="bg-white rounded-2xl border-2 border-[#006837] p-6 sm:p-8 text-center space-y-4 shadow-sm">
          <div className="w-14 h-14 rounded-full bg-[#DCFCE7] text-[#15803D] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h1 className="font-display font-bold text-2xl text-[#0F172A]">
            {submittedRecord ? 'Registration Submitted!' : 'Player Profile Registered'}
          </h1>
          <p className="text-sm text-slate-600">
            Your {activeSession} student-athlete profile is on record for Super Admin verification and tournament eligibility.
          </p>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1">
            <p className="text-xs uppercase tracking-wider text-slate-500 font-semibold">
              Your Official Athlete Code
            </p>
            <p className="font-mono-tabular font-bold text-2xl text-[#006837]">
              {completedRecord.athlete_code}
            </p>
            <p className="text-xs text-slate-500">
              {completedRecord.full_name} • {completedRecord.matric_number} • {completedRecord.faculty}
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href={`/verify?q=${completedRecord.athlete_code}`}
              className="px-5 py-2.5 rounded-lg bg-[#006837] hover:bg-[#004D29] text-white text-sm font-semibold min-h-[44px] inline-flex items-center gap-2"
            >
              View &amp; Download Digital Pass <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/"
              className="px-5 py-2.5 rounded-lg border border-slate-300 text-slate-700 text-sm font-semibold min-h-[44px] inline-flex items-center"
            >
              Return to My Tournaments
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const eventPresets = SPORT_EVENT_PRESETS[form.sport] || [];

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      <div className="space-y-1">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#006837]">
          Student-Athlete Profile • {activeSession}
        </span>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#0F172A]">
          Student-Athlete Registration
        </h1>
        <p className="text-sm text-slate-500">
          Submit your student details once. Your profile goes straight to the Committee &amp; Super Admin portal for verification and approval.
        </p>
      </div>

      {/* Step Indicator */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { num: 1, label: '1. Student Details' },
          { num: 2, label: '2. Sport & Position' },
          { num: 3, label: '3. ID Upload & Consent' },
        ].map((s) => (
          <div
            key={s.num}
            className={`px-3 py-2 rounded-lg text-xs font-semibold text-center border whitespace-nowrap ${
              step === s.num
                ? 'bg-[#006837] text-white border-[#006837]'
                : step > s.num
                ? 'bg-[#DCFCE7] text-[#15803D] border-emerald-200'
                : 'bg-white text-slate-500 border-slate-200'
            }`}
          >
            {s.label}
          </div>
        ))}
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-[#FEE2E2] border border-red-200 text-[#B91C1C] text-sm flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
        {/* STEP 1 */}
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="font-display font-bold text-lg text-[#0F172A]">
              Student Identity &amp; Academic Details
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name *</label>
                <input
                  required
                  placeholder="e.g. Ibrahim Musa"
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm min-h-[44px]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">ABU Matric Number *</label>
                <input
                  required
                  placeholder="e.g. U22CE1042"
                  value={form.matric_number}
                  onChange={(e) => setForm({ ...form, matric_number: e.target.value.toUpperCase() })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm font-mono-tabular uppercase min-h-[44px]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Gender *</label>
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
                <label className="block text-xs font-semibold text-slate-600 mb-1">Level *</label>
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
                <label className="block text-xs font-semibold text-slate-600 mb-1">Faculty *</label>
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
                <label className="block text-xs font-semibold text-slate-600 mb-1">Department *</label>
                <input
                  required
                  placeholder="e.g. Computer Engineering"
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm min-h-[44px]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  State of Origin *
                </label>
                <select
                  value={form.state_of_origin}
                  onChange={(e) => setForm({ ...form, state_of_origin: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm min-h-[44px]"
                >
                  {NIGERIAN_STATES.map((st) => (
                    <option key={st}>{st}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 space-y-3">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Private Contact (Strictly Hidden from Public View)
              </p>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">WhatsApp Number *</label>
                  <input
                    required
                    placeholder="0803..."
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm min-h-[44px]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Email Address</label>
                  <input
                    type="email"
                    placeholder="student@abu.edu.ng"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm min-h-[44px]"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <div className="space-y-4">
            <h2 className="font-display font-bold text-lg text-[#0F172A]">
              Sport &amp; Position / Event
            </h2>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Primary Sport *</label>
                <select
                  value={form.sport}
                  onChange={(e) => {
                    const nextSport = e.target.value;
                    setForm({
                      ...form,
                      sport: nextSport,
                      event_category: SPORT_EVENT_PRESETS[nextSport]?.[0] || '',
                    });
                  }}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm min-h-[44px]"
                >
                  {SPORTS.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Secondary Sport (Optional)
                </label>
                <select
                  value={form.secondary_sport}
                  onChange={(e) => setForm({ ...form, secondary_sport: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm min-h-[44px]"
                >
                  <option value="">None</option>
                  {SPORTS.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Position / Event Category
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {eventPresets.map((preset) => (
                    <button
                      type="button"
                      key={preset}
                      onClick={() => setForm({ ...form, event_category: preset })}
                      className={`px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                        form.event_category === preset
                          ? 'bg-[#006837] text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
                <input
                  placeholder="Or type custom position / event (e.g. 100m & 4x100m Relay)"
                  value={form.event_category}
                  onChange={(e) => setForm({ ...form, event_category: e.target.value })}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm min-h-[44px]"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <div className="space-y-4">
            <h2 className="font-display font-bold text-lg text-[#0F172A]">
              Verification Uploads &amp; Consent
            </h2>
            <p className="text-xs text-slate-500">
              Low-bandwidth campus mode: images are automatically compressed under 300KB before submission.
            </p>

            <div className="grid sm:grid-cols-2 gap-4">
              <label className="border border-dashed border-slate-300 rounded-xl p-4 text-center cursor-pointer hover:border-[#006837] transition">
                <Upload className="w-5 h-5 mx-auto text-[#006837] mb-1.5" />
                <span className="text-xs font-semibold block">Passport Headshot</span>
                <span className="text-[11px] text-slate-500 block mt-0.5">
                  {form.headshot_url ? `Ready (${form.headshot_kb} KB)` : 'Tap to upload photo'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleFileUpload(e, 'headshot_url', 'headshot_kb')}
                />
              </label>

              <label className="border border-dashed border-slate-300 rounded-xl p-4 text-center cursor-pointer hover:border-[#006837] transition">
                <Upload className="w-5 h-5 mx-auto text-[#006837] mb-1.5" />
                <span className="text-xs font-semibold block">ABU Student ID Card</span>
                <span className="text-[11px] text-slate-500 block mt-0.5">
                  {form.id_card_url ? `Ready (${form.id_card_kb} KB)` : 'Tap to upload ID card'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleFileUpload(e, 'id_card_url', 'id_card_kb')}
                />
              </label>

              <label className="sm:col-span-2 border border-dashed border-slate-300 rounded-xl p-4 text-center cursor-pointer hover:border-[#006837] transition">
                <Upload className="w-5 h-5 mx-auto text-[#D97706] mb-1.5" />
                <span className="text-xs font-semibold block">
                  State of Origin Proof (Optional — for Interstate Eligibility)
                </span>
                <span className="text-[11px] text-slate-500 block mt-0.5">
                  {form.state_proof_url
                    ? `Ready (${form.state_proof_kb} KB)`
                    : 'Upload ABU Portal Bio-Data screenshot or Indigene Certificate'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleFileUpload(e, 'state_proof_url', 'state_proof_kb')}
                />
              </label>
            </div>

            <label className="flex items-start gap-2.5 p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.consent}
                onChange={(e) => setForm({ ...form, consent: e.target.checked })}
                className="mt-0.5 accent-[#006837]"
              />
              <span>
                I confirm that all information provided is accurate and I consent to the ABUSRC Directorate of Sports storing my profile for accreditation and the official Student-Athlete Database. Private contact details and ID documents will not be displayed publicly.
              </span>
            </label>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-200">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="px-4 py-2.5 rounded-lg border border-slate-300 text-slate-700 text-sm font-semibold inline-flex items-center gap-1.5 min-h-[44px]"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
          ) : (
            <div />
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={handleNext}
              disabled={checkingDuplicate}
              className="px-5 py-2.5 rounded-lg bg-[#006837] hover:bg-[#004D29] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center gap-1.5 min-h-[44px]"
            >
              {checkingDuplicate ? 'Checking Database...' : 'Continue'}
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-lg bg-[#006837] hover:bg-[#004D29] disabled:opacity-60 text-white text-sm font-semibold min-h-[44px]"
            >
              {submitting ? 'Submitting...' : 'Submit Registration'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
