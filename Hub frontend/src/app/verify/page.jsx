'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { QRCodeSVG } from 'qrcode.react';
import {
  Search,
  ShieldCheck,
  AlertTriangle,
  Lock,
  CheckCircle2,
  Clock,
  XCircle,
  Download,
  Printer,
} from 'lucide-react';
import { useSportsHub } from '../../context/SportsHubContext';
import { StatusPill } from '../../components/StatusPill';

function VerifyContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const { athletes, currentUser, activeSession, showToast } = useSportsHub();
  const [query, setQuery] = useState(initialQuery);
  const [origin, setOrigin] = useState('https://abusrcsports.com.ng');

  const isStudent = currentUser?.role === 'student';

  const myStudentPass = isStudent
    ? athletes.find(
        (a) =>
          a.session === activeSession &&
          ((currentUser.matric_number &&
            a.matric_number.toUpperCase() === currentUser.matric_number.toUpperCase()) ||
            (currentUser.email && a.email?.toLowerCase() === currentUser.email.toLowerCase()))
      )
    : null;

  useEffect(() => {
    if (typeof window !== 'undefined') setOrigin(window.location.origin);
  }, []);

  useEffect(() => {
    if (initialQuery) setQuery(initialQuery);
  }, [initialQuery]);

  const trimmed = query.trim().toLowerCase();
  const matched = isStudent
    ? myStudentPass
    : trimmed
    ? athletes.find(
        (a) =>
          a.matric_number.toLowerCase() === trimmed ||
          a.athlete_code.toLowerCase() === trimmed
      )
    : null;

  const handleDownloadPassPNG = () => {
    if (!matched) return;
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 520;
    const ctx = canvas.getContext('2d');

    // Background card
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, 900, 520);

    // Header band
    ctx.fillStyle = '#006837';
    ctx.fillRect(0, 0, 900, 110);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('ABUSRC SPORTS HUB — DIGITAL ATHLETE PASS', 36, 52);
    ctx.font = '16px sans-serif';
    ctx.fillStyle = '#D1FAE5';
    ctx.fillText(`Ahmadu Bello University, Zaria • ${matched.session} Session`, 36, 82);

    // Athlete Details
    ctx.fillStyle = '#006837';
    ctx.font = 'bold 22px monospace';
    ctx.fillText(matched.athlete_code, 36, 160);

    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText(matched.full_name, 36, 206);

    ctx.fillStyle = '#475569';
    ctx.font = '18px monospace';
    ctx.fillText(`Matric: ${matched.matric_number}  |  ${matched.level}  |  ${matched.gender}`, 36, 242);

    // Faculty & State boxes
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(36, 275, 400, 100);
    ctx.strokeStyle = '#E2E8F0';
    ctx.strokeRect(36, 275, 400, 100);

    ctx.fillRect(464, 275, 400, 100);
    ctx.strokeRect(464, 275, 400, 100);

    ctx.fillStyle = '#64748B';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('FACULTY ELIGIBILITY', 54, 302);
    ctx.fillText('STATE OF ORIGIN', 482, 302);

    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(matched.faculty, 54, 332);
    ctx.fillText(`${matched.state_of_origin} State`, 482, 332);

    ctx.fillStyle = '#15803D';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(`Status: ${matched.status.toUpperCase()}`, 54, 358);
    ctx.fillText(matched.state_verified ? 'State Verified & Locked' : 'State Pending', 482, 358);

    // Sport footer
    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(
      `Primary Sport: ${matched.sport}${matched.event_category ? ` (${matched.event_category})` : ''}`,
      36,
      430
    );

    ctx.fillStyle = '#64748B';
    ctx.font = '13px sans-serif';
    ctx.fillText('Verify live status at /verify • One Campus. Every Sport. Verified.', 36, 480);

    const url = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = url;
    link.download = `ABUSRC_Pass_${matched.athlete_code}.png`;
    link.click();
    showToast('Digital Athlete Pass downloaded', 'success');
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-8 space-y-6">
      <div className="space-y-1">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#006837]">
          {isStudent ? 'My Official Accreditation Pass' : 'Pitch-Side Matchday Screening'}
        </span>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#0F172A]">
          {isStudent ? 'My Digital Athlete Pass' : 'Verify Digital Athlete Pass'}
        </h1>
        {!isStudent && (
          <p className="text-sm text-slate-500">
            Enter an ABU Matric Number (e.g., <code className="font-mono-tabular">U21CE1042</code>) or Athlete Code (<code className="font-mono-tabular">ABU-27-1001</code>).
          </p>
        )}
      </div>

      {/* Instant Lookup Bar (Hidden for Students — locked to their own pass) */}
      {!isStudent && (
        <div className="no-print bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Matric No. or Athlete Code..."
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 text-sm font-mono-tabular focus:outline-none focus:border-[#006837] min-h-[44px]"
            />
          </div>
        </div>
      )}

      {/* Pass Card */}
      {matched ? (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border-2 border-[#006837] shadow-md overflow-hidden">
            {matched.disciplinary_status === 'suspended' && (
              <div className="bg-[#B91C1C] text-white px-4 py-2.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                SUSPENDED — {matched.suspension_reason || `${matched.suspension_matches} Match Ban`}
              </div>
            )}

            <div className="p-5 sm:p-6 space-y-5 relative">
              <img
                src="/images/crest.png"
                alt=""
                aria-hidden="true"
                className="pointer-events-none select-none w-44 h-44 object-contain opacity-[0.06] absolute right-4 top-1/2 -translate-y-1/2"
              />
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  {matched.headshot_url ? (
                    <img
                      src={matched.headshot_url}
                      alt={matched.full_name}
                      className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-xl bg-[#006837] text-white flex items-center justify-center font-display font-bold text-xl shrink-0">
                      {matched.full_name
                        .split(' ')
                        .map((n) => n[0])
                        .slice(0, 2)
                        .join('')}
                    </div>
                  )}

                  <div>
                    <p className="font-mono-tabular text-xs font-bold text-[#006837]">
                      {matched.athlete_code} • {matched.session}
                    </p>
                    <h2 className="font-display font-bold text-xl text-[#0F172A]">
                      {matched.full_name}
                    </h2>
                    <p className="font-mono-tabular text-xs text-slate-500">
                      {matched.matric_number} • {matched.level} • {matched.gender}
                    </p>
                  </div>
                </div>

                <StatusPill status={matched.status} />
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold block">
                    Faculty Eligibility
                  </span>
                  <p className="font-semibold text-sm text-[#0F172A]">{matched.faculty}</p>
                  <p className="text-xs text-slate-500">{matched.department}</p>
                  <div className="pt-1 flex items-center gap-1.5 text-xs font-semibold">
                    {matched.status === 'accredited' ? (
                      <span className="text-[#15803D] inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Faculty Verified
                      </span>
                    ) : matched.status === 'rejected' ? (
                      <span className="text-[#B91C1C] inline-flex items-center gap-1">
                        <XCircle className="w-3.5 h-3.5" /> Rejected
                      </span>
                    ) : (
                      <span className="text-[#B45309] inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> {matched.status.replace('_', ' ')}
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold block">
                    Interstate Representation
                  </span>
                  <p className="font-semibold text-sm text-[#0F172A]">
                    {matched.state_of_origin} State
                  </p>
                  <p className="text-xs text-slate-500">
                    {matched.state_locked ? 'Locked across ABU sessions' : 'Pending State Proof Check'}
                  </p>
                  <div className="pt-1 flex items-center gap-1.5 text-xs font-semibold">
                    {matched.state_verified ? (
                      <span className="text-[#15803D] inline-flex items-center gap-1">
                        <Lock className="w-3.5 h-3.5" /> State Verified &amp; Locked
                      </span>
                    ) : (
                      <span className="text-[#B45309] inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> State Pending
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-4">
                <div className="space-y-1.5 text-xs">
                  <p>
                    <strong className="text-slate-700">Primary Sport:</strong>{' '}
                    <span className="font-semibold text-[#006837]">{matched.sport}</span>{' '}
                    {matched.event_category && `(${matched.event_category})`}
                  </p>
                  {matched.secondary_sport && (
                    <p>
                      <strong className="text-slate-700">Secondary Sport:</strong>{' '}
                      {matched.secondary_sport}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-1 pt-1">
                    {(matched.competitions || []).map((c) => (
                      <span
                        key={c}
                        className="px-2 py-0.5 rounded bg-emerald-50 text-[#006837] border border-emerald-200 text-[10px] font-semibold whitespace-nowrap"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="p-2 bg-white border border-slate-200 rounded-xl shrink-0">
                  <QRCodeSVG
                    value={`${origin}/verify?q=${matched.athlete_code}`}
                    size={76}
                    level="M"
                  />
                </div>
              </div>

              <p className="text-[11px] text-slate-400 flex items-center gap-1.5 pt-2 border-t border-slate-100">
                <ShieldCheck className="w-3.5 h-3.5 text-[#006837]" />
                Privacy Protected: Phone numbers, emails, and uploaded ID documents are stripped from public view.
              </p>
            </div>
          </div>

          <div className="no-print flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleDownloadPassPNG}
              className="flex-1 py-2.5 px-4 rounded-xl bg-[#006837] hover:bg-[#004D29] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 min-h-[44px]"
            >
              <Download className="w-4 h-4" />
              Download Pass (PNG)
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="py-2.5 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-2 min-h-[44px]"
            >
              <Printer className="w-4 h-4" />
              Print / Save PDF
            </button>
          </div>
        </div>
      ) : isStudent ? (
        <div className="bg-white rounded-xl border border-slate-200 p-6 text-center space-y-3">
          <p className="text-sm text-slate-600">
            You haven&apos;t registered your sportsperson details yet for {activeSession}.
          </p>
          <Link
            href="/register"
            className="inline-block px-5 py-2.5 rounded-lg bg-[#006837] text-white text-xs font-semibold"
          >
            Register Your Details
          </Link>
        </div>
      ) : (
        trimmed && (
          <div className="bg-white rounded-xl border border-slate-200 p-6 text-center text-sm text-slate-500">
            No athlete record found for <strong className="font-mono-tabular">{query}</strong>.
          </div>
        )
      )}
    </div>
  );
}

export default function VerifyPage() {
  return (
    <Suspense fallback={<div className="max-w-xl mx-auto px-4 py-8 text-sm text-slate-500">Loading pass...</div>}>
      <VerifyContent />
    </Suspense>
  );
}
