import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Scale,
  ShieldCheck,
  Calendar,
  MapPin,
  ArrowRight,
  Building2,
  Heart,
  Gavel,
  FileText,
  Clock,
  CheckCircle2,
  Briefcase,
} from 'lucide-react';

export default function Home() {
  const navigate = useNavigate();

  useEffect(() => {
    document.body.style.opacity = '1';
    document.body.style.transition = '';

    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');

    if (token && userStr) {
      try {
        const user = JSON.parse(userStr);
        if (user.role === 'admin' || user.role === 'super_admin') {
          navigate('/admin', { replace: true });
          return;
        }
        if (user.lawyer) {
          if (user.lawyer.verification_status === 'rejected') {
            navigate('/verification-rejected', { replace: true });
          } else if (user.lawyer.status === 'approved') {
            navigate('/lawyer/dashboard', { replace: true });
          } else if (user.lawyer.status === 'pending') {
            navigate('/pending-approval', { replace: true });
          }
        } else {
          navigate('/lawyers', { replace: true });
        }
      } catch {
        // Ignore malformed localStorage
      }
    }
  }, [navigate]);

  const specializations = [
    {
      name: 'Corporate Law',
      summary: 'Incorporations, contracts, compliance, and board governance.',
      icon: Building2,
    },
    {
      name: 'Criminal Defense',
      summary: 'Bail hearings, trial representation, and preliminary investigations.',
      icon: ShieldCheck,
    },
    {
      name: 'Family Law',
      summary: 'Annulment, custody, property settlement, and support.',
      icon: Heart,
    },
    {
      name: 'Real Estate',
      summary: 'Title verification, deeds of sale, leases, and land disputes.',
      icon: MapPin,
    },
    {
      name: 'Labor Law',
      summary: 'Employment disputes, illegal dismissal, and DOLE mediation.',
      icon: Briefcase,
    },
    {
      name: 'Civil Litigation',
      summary: 'Breach of contract, debt recovery, and damages claims.',
      icon: Gavel,
    },
  ];

  const steps = [
    {
      num: '01',
      title: 'Filter by practice & proximity',
      detail: 'Search verified attorneys by specialization, office location, hourly consultation rate, and client ratings.',
    },
    {
      num: '02',
      title: 'Review verified credentials',
      detail: 'Every listed lawyer undergoes manual IBP card, license number, and government ID verification.',
    },
    {
      num: '03',
      title: 'Reserve a live time slot',
      detail: 'Pick an open consultation window directly from the lawyer’s weekly schedule with upfront reservation fees.',
    },
    {
      num: '04',
      title: 'Track your consultation & case',
      detail: 'Upload payment proof, manage reschedules, and follow post-consultation case tasks in one place.',
    },
  ];

  const year = new Date().getFullYear();

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Editorial Hero */}
      <section className="border-b border-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-20 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2.5 mb-5">
                <span className="h-px w-8 bg-brass-500" />
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brass-600">
                  Davao Region Legal Consultation Directory
                </p>
              </div>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-medium text-ink leading-[1.08] tracking-tight mb-6">
                Verified legal counsel,{' '}
                <span className="italic text-chambers-800">scheduled without the guesswork.</span>
              </h1>
              <p className="text-base sm:text-lg text-ink-muted leading-relaxed max-w-xl mb-8">
                Compare IBP-verified attorneys by practice area, location, and transparent consultation rates. Book an in-person or online session directly on their calendar.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-chambers-800 text-white text-sm font-semibold hover:bg-chambers-900 transition-colors shadow-xs"
                >
                  Find a Lawyer
                  <ArrowRight className="w-4 h-4 text-brass-300" />
                </Link>
                <Link
                  to="/lawyer/register"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-white text-chambers-800 text-sm font-semibold border border-line hover:border-chambers-700 hover:bg-chambers-50/40 transition-colors"
                >
                  Apply as Verified Counsel
                </Link>
              </div>

              <div className="mt-10 pt-6 border-t border-line grid grid-cols-3 gap-6 max-w-lg">
                <div>
                  <p className="text-sm font-semibold text-chambers-800">IBP Verified</p>
                  <p className="text-xs text-ink-subtle mt-0.5">Manual credential review</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-chambers-800">Upfront Rates</p>
                  <p className="text-xs text-ink-subtle mt-0.5">Clear consultation fees</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-chambers-800">Direct Booking</p>
                  <p className="text-xs text-ink-subtle mt-0.5">Live weekly availability</p>
                </div>
              </div>
            </div>

            {/* Grounded Product Preview Card */}
            <div className="lg:col-span-5">
              <div className="bg-white border border-line rounded-xl shadow-card overflow-hidden">
                <div className="px-5 py-3.5 bg-chambers-800 flex items-center justify-between border-b-2 border-brass-500">
                  <span className="text-xs font-medium text-chambers-100 tracking-wide">Sample Counsel Profile</span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-brass-200">
                    <CheckCircle2 className="w-3.5 h-3.5 text-brass-300" />
                    IBP Verified
                  </span>
                </div>

                <div className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <div className="w-12 h-12 rounded-lg bg-chambers-800 text-brass-200 font-display text-lg flex items-center justify-center shrink-0 border border-chambers-700">
                        MR
                      </div>
                      <div>
                        <h3 className="text-base font-semibold text-ink">
                          Atty. M. Reyes
                        </h3>
                        <p className="text-xs text-ink-subtle mt-0.5">
                          Corporate &amp; Real Estate Law · 11 yrs experience
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-lg bg-canvas border border-line">
                      <span className="text-ink-subtle block">Consultation Rate</span>
                      <span className="text-sm font-semibold text-ink tabular-nums mt-0.5 block">
                        ₱2,500 / hr
                      </span>
                    </div>
                    <div className="p-3 rounded-lg bg-canvas border border-line">
                      <span className="text-ink-subtle block">Location</span>
                      <span className="text-sm font-semibold text-ink mt-0.5 block">
                        Davao City
                      </span>
                    </div>
                  </div>

                  <div className="mt-5">
                    <p className="text-xs font-medium text-ink-subtle mb-2.5 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-brass-600" />
                      Next open consultation windows
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {['09:00 AM', '01:00 PM', '03:00 PM'].map((slot, idx) => (
                        <div
                          key={slot}
                          className={`text-center py-2 px-2 rounded-md text-xs font-medium border tabular-nums ${
                            idx === 0
                              ? 'bg-chambers-800 text-white border-chambers-800'
                              : 'bg-white text-ink-muted border-line'
                          }`}
                        >
                          {slot}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-line flex items-center justify-between text-xs text-ink-subtle">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-brass-600" />
                      In-person &amp; Video available
                    </span>
                    <span className="font-semibold text-chambers-800">GCash / Bank</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works — Numbered Editorial Grid */}
      <section className="py-16 lg:py-20 border-b border-line bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brass-600 mb-2">
              How It Works
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-ink">
              From finding the right specialist to tracking your case.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px bg-line border border-line rounded-xl overflow-hidden">
            {steps.map((s) => (
              <div key={s.num} className="bg-white p-6 flex flex-col justify-between">
                <div>
                  <span className="font-mono text-xs font-bold text-brass-600">
                    {s.num}
                  </span>
                  <h3 className="text-base font-semibold text-ink mt-3 mb-2">
                    {s.title}
                  </h3>
                  <p className="text-sm text-ink-muted leading-relaxed">{s.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Practice Areas */}
      <section className="py-16 lg:py-20 border-b border-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brass-600 mb-2">
                Practice Areas
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-ink">
                Counsel across core legal matters.
              </h2>
            </div>
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-chambers-800 hover:text-brass-600 transition-colors"
            >
              Browse full directory
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {specializations.map(({ name, summary, icon: Icon }) => (
              <Link
                key={name}
                to={`/lawyers?specialization=${encodeURIComponent(name)}`}
                className="group bg-white p-6 rounded-xl border border-line hover:border-chambers-700 hover:shadow-soft transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="w-9 h-9 rounded-lg bg-chambers-50 text-chambers-800 border border-chambers-100 flex items-center justify-center mb-4 group-hover:bg-chambers-800 group-hover:text-brass-200 transition-colors">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-semibold text-ink mb-1.5">{name}</h3>
                  <p className="text-sm text-ink-muted leading-relaxed">{summary}</p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-chambers-800 group-hover:text-brass-600 transition-colors">
                  Explore {name} counsel
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Standards & Fee Transparency */}
      <section className="py-16 lg:py-20 bg-white border-b border-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brass-600 mb-2">
                Directory Standards
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-ink leading-tight">
                Built around verified credentials and clear fee expectations.
              </h2>
              <p className="text-sm sm:text-base text-ink-muted leading-relaxed mt-3">
                LegalKonect eliminates unverified listings and opaque booking steps so clients and attorneys engage with complete clarity.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-6 rounded-xl bg-canvas border border-line">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-chambers-800 mb-2.5">
                  <ShieldCheck className="w-4 h-4 text-brass-600" />
                  Credential Screening
                </div>
                <h3 className="text-base font-semibold text-ink mb-1.5">
                  Multi-point attorney verification
                </h3>
                <p className="text-sm text-ink-muted leading-relaxed">
                  Practitioners submit their Roll of Attorneys number, IBP membership card, and government ID for manual review before appearing in search results.
                </p>
              </div>

              <div className="p-6 rounded-xl bg-canvas border border-line">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-chambers-800 mb-2.5">
                  <Scale className="w-4 h-4 text-brass-600" />
                  Direct Settlement
                </div>
                <h3 className="text-base font-semibold text-ink mb-1.5">
                  Published rates &amp; verified receipts
                </h3>
                <p className="text-sm text-ink-muted leading-relaxed">
                  Review hourly consultation and slot-reservation fees upfront, settle directly via counsel’s designated GCash or bank account, and track confirmation online.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Heritage Chambers Green & Brass CTA */}
      <section className="py-16 lg:py-20 bg-chambers-900 text-white border-t-2 border-brass-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brass-300 mb-2">
              Begin Consultation
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-white mb-3">
              Ready to schedule a consultation or grow your legal practice?
            </h2>
            <p className="text-chambers-100/90 text-base">
              Create a free client account to browse verified attorneys, or submit your IBP credentials to join the directory.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0 w-full sm:w-auto">
            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-brass-400 text-chambers-950 text-sm font-semibold hover:bg-brass-300 transition-colors"
            >
              Create Client Account
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/lawyer/register"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-transparent text-white text-sm font-semibold border border-chambers-600 hover:border-brass-400 hover:text-brass-200 transition-colors"
            >
              Register as a Lawyer
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-line py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <img
              src="/legalkonect.png"
              alt="LegalKonect"
              className="w-8 h-8 object-contain"
            />
            <span className="text-sm font-semibold text-ink">LegalKonect</span>
            <span className="text-xs text-ink-subtle">·</span>
            <span className="text-xs text-ink-subtle">© {year} LegalKonect. All rights reserved.</span>
          </div>
          <div className="flex items-center gap-6 text-xs font-medium text-ink-muted">
            <Link to="/terms" className="hover:text-chambers-800 transition-colors flex items-center gap-1">
              <FileText className="w-3.5 h-3.5" />
              Terms of Service
            </Link>
            <Link to="/privacy" className="hover:text-chambers-800 transition-colors">
              Privacy Policy
            </Link>
            <Link to="/login" className="hover:text-chambers-800 transition-colors">
              Sign in
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
