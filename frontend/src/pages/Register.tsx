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
  User,
  Phone,
  AlertCircle,
  Briefcase,
  ArrowLeft,
  Check,
  ShieldCheck,
  Clock,
  FileCheck2,
} from 'lucide-react';
import axios from 'axios';
import { API_BASE_URL } from '../config/api.config';

const Register: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    password_confirmation: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const [passwordRequirements, setPasswordRequirements] = useState({
    minLength: false,
    hasUppercase: false,
    hasLowercase: false,
    hasNumber: false,
    hasSpecialChar: false,
  });

  const { register, setSession } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    document.body.style.opacity = '1';
    document.body.style.transition = '';
  }, []);

  const handleBack = () => {
    window.history.length > 1 ? navigate(-1) : navigate('/');
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (name === 'password') {
      setPasswordRequirements({
        minLength: value.length >= 8,
        hasUppercase: /[A-Z]/.test(value),
        hasLowercase: /[a-z]/.test(value),
        hasNumber: /[0-9]/.test(value),
        hasSpecialChar: /[^A-Za-z0-9]/.test(value),
      });
    }
  };

  const validatePassword = (password: string): string | null => {
    if (password.length < 8) return 'Password must be at least 8 characters';
    if (!/[A-Z]/.test(password)) return 'Password must contain at least one uppercase letter';
    if (!/[a-z]/.test(password)) return 'Password must contain at least one lowercase letter';
    if (!/[0-9]/.test(password)) return 'Password must contain at least one number';
    if (!/[^A-Za-z0-9]/.test(password)) return 'Password must contain at least one special character';
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!agreedToTerms) {
      setError('Please agree to the Terms and Conditions and Privacy Policy to continue.');
      return;
    }

    const passwordError = validatePassword(formData.password);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    if (formData.password !== formData.password_confirmation) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await register(formData);
      navigate('/lawyers');
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (token: string) => {
    setLoading(true);
    setError('');

    try {
      const response = await axios.post(`${API_BASE_URL}/auth/google`, {
        access_token: token,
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

  const reqItems = [
    { ok: passwordRequirements.minLength, label: '8+ characters' },
    { ok: passwordRequirements.hasUppercase, label: 'Uppercase letter' },
    { ok: passwordRequirements.hasLowercase, label: 'Lowercase letter' },
    { ok: passwordRequirements.hasNumber, label: 'At least 1 number' },
    { ok: passwordRequirements.hasSpecialChar, label: 'Special symbol' },
  ];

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
                Client Onboarding
              </span>
            </div>
          </Link>

          <div className="mt-16">
            <div className="inline-flex items-center gap-2.5 mb-4">
              <span className="h-px w-8 bg-brass-400" />
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-brass-300">
                Verified Legal Directory
              </span>
            </div>
            <h2 className="font-display text-3xl xl:text-4xl font-medium text-white leading-tight">
              Find the right attorney for your legal matter in minutes.
            </h2>
            <p className="text-sm text-chambers-100/85 leading-relaxed mt-4 max-w-md">
              Compare verified practitioners across Corporate, Family, Real Estate, Labor, Civil, and Criminal law with upfront consultation fees.
            </p>
          </div>

          <div className="mt-10 space-y-4 border-t border-chambers-700/80 pt-8">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-4 h-4 text-brass-300 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-white">Credential-Screened Roster</p>
                <p className="text-xs text-chambers-100/75 mt-0.5">
                  Every listed lawyer is vetted against IBP and Roll of Attorneys records.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-brass-300 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-white">Real-Time Weekly Windows</p>
                <p className="text-xs text-chambers-100/75 mt-0.5">
                  Reserve open in-person or video consultation slots without phone tag.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <FileCheck2 className="w-4 h-4 text-brass-300 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-white">Structured Case Follow-Through</p>
                <p className="text-xs text-chambers-100/75 mt-0.5">
                  Track post-consultation action items and case updates in your portal.
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="text-xs text-chambers-200/70">
          © {new Date().getFullYear()} LegalKonect · Free client account registration
        </p>
      </div>

      {/* Right Registration Form Panel */}
      <div className="lg:col-span-7 flex items-center justify-center py-10 px-4 sm:px-8 lg:px-12">
        <div className="max-w-lg w-full space-y-5 animate-fade-in">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-ink-muted hover:text-ink transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>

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

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h1 className="font-display text-3xl font-medium text-ink tracking-tight">
                Create client account
              </h1>
              <p className="mt-1 text-sm text-ink-muted">
                Already registered?{' '}
                <Link
                  to="/login"
                  className="font-semibold text-chambers-800 hover:text-brass-700 transition-colors"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </div>

          {/* Counsel Callout */}
          <div className="bg-white border border-line rounded-xl px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <Briefcase className="w-4 h-4 text-brass-600 shrink-0" />
              <p className="text-xs text-ink-muted truncate">
                <strong className="text-ink font-semibold">Practicing lawyer?</strong> Use the dedicated credential onboarding.
              </p>
            </div>
            <Link
              to="/lawyer/register"
              className="shrink-0 px-3 py-1.5 bg-chambers-800 text-white text-xs font-semibold rounded-md hover:bg-chambers-900 transition-colors"
            >
              Counsel Sign Up
            </Link>
          </div>

          {/* Form Card */}
          <div className="bg-white border border-line rounded-xl shadow-soft p-6 sm:p-7">
            <form className="space-y-4" onSubmit={handleSubmit}>
              {error && (
                <div
                  role="alert"
                  className="bg-oxblood-50 border border-oxblood-100 rounded-lg p-3.5 flex items-start gap-2.5"
                >
                  <AlertCircle className="w-4 h-4 text-oxblood-600 shrink-0 mt-0.5" />
                  <p className="text-sm text-oxblood-700">{error}</p>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="name" className="block text-xs font-semibold uppercase tracking-wider text-ink-muted mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="name"
                      name="name"
                      type="text"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      className="block w-full pl-10 pr-3.5 py-2.5 bg-white border border-line rounded-lg text-sm text-ink placeholder-ink-subtle focus:outline-none focus:ring-2 focus:ring-chambers-800/15 focus:border-chambers-800 transition-colors"
                      placeholder="Juan Dela Cruz"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="phone" className="block text-xs font-semibold uppercase tracking-wider text-ink-muted mb-1.5">
                    Phone <span className="text-ink-subtle font-normal normal-case">(Optional)</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={handleChange}
                      className="block w-full pl-10 pr-3.5 py-2.5 bg-white border border-line rounded-lg text-sm text-ink placeholder-ink-subtle focus:outline-none focus:ring-2 focus:ring-chambers-800/15 focus:border-chambers-800 transition-colors"
                      placeholder="+63 912 345 6789"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="email" className="block text-xs font-semibold uppercase tracking-wider text-ink-muted mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="block w-full pl-10 pr-3.5 py-2.5 bg-white border border-line rounded-lg text-sm text-ink placeholder-ink-subtle focus:outline-none focus:ring-2 focus:ring-chambers-800/15 focus:border-chambers-800 transition-colors"
                    placeholder="juan@example.com"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="password" className="block text-xs font-semibold uppercase tracking-wider text-ink-muted mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={formData.password}
                      onChange={handleChange}
                      className="block w-full pl-10 pr-9 py-2.5 bg-white border border-line rounded-lg text-sm text-ink placeholder-ink-subtle focus:outline-none focus:ring-2 focus:ring-chambers-800/15 focus:border-chambers-800 transition-colors"
                      placeholder="Create password"
                    />
                    <button
                      type="button"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-ink-subtle hover:text-ink"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="password_confirmation" className="block text-xs font-semibold uppercase tracking-wider text-ink-muted mb-1.5">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="password_confirmation"
                      name="password_confirmation"
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      value={formData.password_confirmation}
                      onChange={handleChange}
                      className="block w-full pl-10 pr-9 py-2.5 bg-white border border-line rounded-lg text-sm text-ink placeholder-ink-subtle focus:outline-none focus:ring-2 focus:ring-chambers-800/15 focus:border-chambers-800 transition-colors"
                      placeholder="Confirm password"
                    />
                    <button
                      type="button"
                      aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-ink-subtle hover:text-ink"
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              {formData.password && (
                <div className="bg-canvas/70 border border-line rounded-lg p-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {reqItems.map((item) => (
                    <div key={item.label} className="flex items-center gap-1.5 text-xs">
                      <span
                        className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                          item.ok ? 'bg-chambers-800 text-white' : 'bg-line text-ink-subtle'
                        }`}
                      >
                        <Check className="w-2.5 h-2.5" strokeWidth={3} />
                      </span>
                      <span className={item.ok ? 'text-chambers-900 font-medium' : 'text-ink-subtle'}>
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-start pt-1">
                <input
                  id="terms"
                  name="terms"
                  type="checkbox"
                  checked={agreedToTerms}
                  onChange={(e) => setAgreedToTerms(e.target.checked)}
                  className="h-4 w-4 mt-0.5 text-chambers-800 focus:ring-chambers-800/20 border-line rounded cursor-pointer"
                />
                <label htmlFor="terms" className="ml-2.5 text-xs sm:text-sm text-ink-muted cursor-pointer">
                  I agree to the{' '}
                  <a
                    href="/terms"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-chambers-800 hover:text-brass-700"
                  >
                    Terms of Service
                  </a>{' '}
                  and{' '}
                  <a
                    href="/privacy"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-chambers-800 hover:text-brass-700"
                  >
                    Privacy Policy
                  </a>
                </label>
              </div>

              <button
                type="submit"
                disabled={loading || !agreedToTerms}
                className="w-full py-2.5 px-4 bg-chambers-800 text-white rounded-lg text-sm font-semibold hover:bg-chambers-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? 'Creating account...' : 'Create Account'}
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
        </div>
      </div>
    </div>
  );
};

export default Register;
