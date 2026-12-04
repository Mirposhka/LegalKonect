import React from 'react';
import { Clock, CheckCircle2, Mail, Phone } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const PendingApproval = () => {
  const { logout } = useAuth();

  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center p-4">
      <div className="bg-white border border-line rounded-xl shadow-soft p-7 max-w-lg w-full">
        <div className="w-12 h-12 bg-amber-50 border border-amber-200 rounded-lg flex items-center justify-center mb-5">
          <Clock className="w-6 h-6 text-amber-700" />
        </div>

        <h1 className="font-display text-2xl font-medium text-slate-900 mb-1.5">
          Application Under Review
        </h1>
        <p className="text-sm text-slate-600 mb-6">
          Thank you for registering as legal counsel on LegalKonect.
        </p>

        <div className="bg-amber-50/70 border border-amber-200 rounded-lg p-4 mb-6 flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div className="text-xs text-slate-700 space-y-1.5">
            <p className="font-semibold text-slate-900 text-sm">Status: Pending Verification</p>
            <p>
              Our verification team is reviewing your IBP Card, Government ID, and license credentials. Review typically takes 1–3 business days.
            </p>
            <p>You will receive an email once your account is approved.</p>
          </div>
        </div>

        <div className="mb-6">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
            Verification Process
          </h2>
          <ol className="space-y-2.5 text-xs text-slate-700">
            {[
              ['Document Review', 'We inspect your IBP Card, Government ID, and supporting files.'],
              ['Credential Check', 'Your IBP and license numbers are validated against active records.'],
              ['Profile Check', 'Your specializations, rates, and office details are reviewed.'],
              ['Portal Access', 'Once approved, you can set your weekly schedule and accept bookings.'],
            ].map(([title, desc], i) => (
              <li key={title} className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded bg-slate-100 text-slate-700 font-semibold flex items-center justify-center shrink-0">
                  {i + 1}
                </span>
                <span>
                  <strong className="text-slate-900">{title}:</strong> {desc}
                </span>
              </li>
            ))}
          </ol>
        </div>

        <div className="bg-canvas border border-line rounded-lg p-4 mb-6 text-xs text-slate-700 space-y-1.5">
          <p className="font-semibold text-slate-900">Need assistance?</p>
          <p className="flex items-center gap-2">
            <Mail className="w-3.5 h-3.5 text-slate-500" />
            support@legalkonect.com
          </p>
          <p className="flex items-center gap-2">
            <Phone className="w-3.5 h-3.5 text-slate-500" />
            +63 912 345 6789
          </p>
        </div>

        <button
          type="button"
          onClick={logout}
          className="w-full px-4 py-2.5 bg-chambers-800 text-white rounded-lg text-sm font-semibold hover:bg-chambers-900 transition-colors"
        >
          Sign out
        </button>
      </div>
    </div>
  );
};

export default PendingApproval;
