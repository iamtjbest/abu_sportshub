import React from 'react';
import Link from 'next/link';
import { SearchX, ArrowLeft } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 text-[#D97706] flex items-center justify-center mx-auto">
          <SearchX className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <span className="inline-block px-3 py-1 rounded-full bg-slate-100 text-slate-700 font-mono-tabular text-xs font-bold tracking-wider">
            ERROR 404
          </span>
          <h1 className="font-display font-bold text-2xl text-[#0F172A]">
            Page Not Found
          </h1>
          <p className="text-sm text-slate-500 leading-relaxed">
            The competition, pass, or portal page you requested does not exist or may have been moved.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3 pt-1">
          <Link
            href="/"
            className="px-5 py-2.5 rounded-lg bg-[#006837] hover:bg-[#004D29] text-white text-xs font-semibold inline-flex items-center gap-2 min-h-[44px]"
          >
            <ArrowLeft className="w-4 h-4" />
            Return to Portal Home
          </Link>
        </div>
      </div>
    </div>
  );
}
