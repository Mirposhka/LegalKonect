import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import GoogleSignInButton from '../components/GoogleSignInButton';
import {
  Scale,
  Eye,
  EyeOff,
  Mail,
  Lock,
  AlertCircle,
  ArrowLeft,
  ShieldCheck,
  Calendar,
  CheckCircle2,
} from 'lucide-react';
import axios from 'axios';
import { API_BASE_URL } from '../config/api.config';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const { login, setSession } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    document.body.style.opacity = '1';
    document.body.style.transition = '';
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const redirectPath = await login(email, password);
      navigate(redirectPath, { replace: true });
    } catch (err: any) {
      setError(err.message || 'Sign in failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (accessToken: string) => {
    setLoading(true);
    setError('');

    try {
      const response = await axios.post(`${API_BASE_URL}/auth/google`, {
        access_token: accessToken,
      });

      if (response.data.token && response.data.user) {
        const redirectPath = setSession(response.data.token, response.data.user);
        navigate(redirectPath, { replace: true });
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Google Sign-In failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink grid grid-cols-1 lg:grid-cols-12">
      {/* Left Editorial Brand Panel */}
      <div className="hidden lg:flex lg:col-span-5 bg-chambers-900 text-white border-r-2 border-brass-500 p-12 flex-col justify-between">
        <div>
          <Link to="/" className="inline-flex items-center gap-3">
            {!logoError ? (
              <img
                src="/legalkonect.png"
                alt="LegalKonect"
                className="w-11 h-11 object-contain"
                onError={() => setLogoError(true)}
              />
            ) : (
              <Scale className="w-7 h-7 text-brass-300" />
            )}
            <div>
              <span className="text-lg font-semibold tracking-tight text-white block leading-none">
                LegalKonect
              </span>
              <span className="text-[11px] uppercase tracking-[0.16em] text-brass-300 font-medium mt-1 block">
                Davao Region Legal Directory
              </span>
            </div>
          </Link>

          <div className="mt-16">
            <div className="inline-flex items-center gap-2.5 mb-4">
              <span className="h-px w-8 bg-brass-400" />
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-brass-300">
                Client &amp; Counsel Portal
              </span>
            </div>
            <h2 className="font-display text-3xl xl:text-4xl font-medium text-white leading-tight">
              Trusted legal consultations, organized in one place.
            </h2>
            <p className="text-sm text-chambers-100/85 leading-relaxed mt-4 max-w-md">
              Access your scheduled appointments, payment verifications, and ongoing case milestones across our verified counsel network.
            </p>
          </div>

          <div className="mt-10 space-y-4 border-t border-chambers-700/80 pt-8">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-4 h-4 text-brass-300 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-white">IBP-Verified Practitioners</p>
                <p className="text-xs text-chambers-100/75 mt-0.5">
                  Manual review of Roll of Attorneys and license credentials before listing.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Calendar className="w-4 h-4 text-brass-300 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-white">Live Schedule &amp; Case Tracking</p>
                <p className="text-xs text-chambers-100/75 mt-0.5">
                  Manage bookings, reschedules, and post-consultation tasks seamlessly.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 text-brass-300 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-white">Direct Fee Transparency</p>
                <p className="text-xs text-chambers-100/75 mt-0.5">
                  Clear consultation rates with direct GCash or bank settlement to counsel.
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="text-xs text-chambers-200/70">
          © {new Date().getFullYear()} LegalKonect · Davao Region Legal Consultation Platform
        </p>
      </div>

      {/* Right Sign-In Form Panel */}
      <div className="lg:col-span-7 flex items-center justify-center py-10 px-4 sm:px-8 lg:px-12">
        <div className="max-w-md w-full space-y-6 animate-fade-in">
          <div className="flex items-center justify-between">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-ink-muted hover:text-ink transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Home
            </Link>

            <Link to="/" className="inline-flex lg:hidden items-center gap-2">
              {!logoError && (
                <img
                  src="/legalkonect.png"
                  alt="LegalKonect"
                  className="w-8 h-8 object-contain"
                  onError={() => setLogoError(true)}
                />
              )}
              <span className="text-sm font-semibold text-ink">LegalKonect</span>
            </Link>
          </div>

          <div>
            <h1 className="font-display text-3xl font-medium text-ink tracking-tight">
              Sign in to your account
            </h1>
            <p className="mt-1.5 text-sm text-ink-muted">
              New to LegalKonect?{' '}
              <Link
                to="/register"
                className="font-semibold text-chambers-800 hover:text-brass-700 transition-colors"
              >
                Create a client account
              </Link>
            </p>
          </div>

          <div className="bg-white border border-line rounded-xl shadow-soft p-6 sm:p-8">
            <form className="space-y-5" onSubmit={handleSubmit}>
              {error && (
                <div
                  role="alert"
                  className="bg-oxblood-50 border border-oxblood-100 rounded-lg p-3.5 flex items-start gap-2.5"
                >
                  <AlertCircle className="w-4 h-4 text-oxblood-600 shrink-0 mt-0.5" />
                  <p className="text-sm text-oxblood-700">{error}</p>
                </div>
              )}

              <div>
                <label htmlFor="email" className="block text-xs font-semibold uppercase tracking-wider text-ink-muted mb-1.5">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full pl-10 pr-3.5 py-2.5 bg-white border border-line rounded-lg text-sm text-ink placeholder-ink-subtle focus:outline-none focus:ring-2 focus:ring-chambers-800/15 focus:border-chambers-800 transition-colors"
                    placeholder="name@example.com"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="password" className="block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    Password
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-xs font-semibold text-chambers-800 hover:text-brass-700 transition-colors"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full pl-10 pr-10 py-2.5 bg-white border border-line rounded-lg text-sm text-ink placeholder-ink-subtle focus:outline-none focus:ring-2 focus:ring-chambers-800/15 focus:border-chambers-800 transition-colors"
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-ink-subtle hover:text-ink"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 bg-chambers-800 text-white rounded-lg text-sm font-semibold hover:bg-chambers-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? 'Signing in...' : 'Sign in'}
              </button>

              <div className="relative py-1">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-line" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="px-2.5 bg-white text-ink-subtle">Or continue with</span>
                </div>
              </div>

              <GoogleSignInButton
                onSuccess={handleGoogleSuccess}
                onError={(err) => setError(err)}
              />
            </form>
          </div>

          <div className="bg-white/70 border border-line rounded-xl p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-ink">Practicing attorney?</p>
              <p className="text-xs text-ink-subtle">Submit your IBP credentials to join the directory.</p>
            </div>
            <Link
              to="/lawyer/register"
              className="shrink-0 px-3.5 py-2 rounded-lg bg-white border border-line hover:border-chambers-700 text-xs font-semibold text-chambers-800 transition-colors"
            >
              Apply as Counsel
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
