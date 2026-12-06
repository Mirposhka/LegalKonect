import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import axios from 'axios';
import { API_BASE_URL } from '../config/api.config';

const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await axios.post(`${API_BASE_URL}/auth/forgot-password`, { email });
      setSuccess(true);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex items-center justify-center py-12 px-4 sm:px-6">
      <div className="max-w-md w-full space-y-6 animate-fade-in">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Sign in
        </Link>

        <div>
          <Link to="/" className="inline-flex items-center gap-2.5 mb-5">
            <img
              src="/legalkonect.png"
              alt="LegalKonect"
              className="w-9 h-9 object-contain"
            />
            <span className="text-base font-semibold text-ink tracking-tight">LegalKonect</span>
          </Link>

          <h1 className="font-display text-3xl font-medium text-ink tracking-tight">
            {success ? 'Check your inbox' : 'Reset your password'}
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted">
            {success
              ? 'Password recovery instructions have been dispatched.'
              : 'Enter the email address associated with your account to receive a reset link.'}
          </p>
        </div>

        <div className="bg-white border border-line rounded-xl shadow-soft p-6 sm:p-8">
          {success ? (
            <div className="space-y-5">
              <div className="p-4 rounded-lg bg-chambers-50 border border-chambers-200 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-chambers-800 shrink-0 mt-0.5" />
                <p className="text-sm text-chambers-900 leading-relaxed">
                  If an account exists for <strong className="font-semibold">{email}</strong>, you will receive a password reset link shortly. Please check your spam folder if it does not arrive within a few minutes.
                </p>
              </div>

              <Link
                to="/login"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-chambers-800 text-white rounded-lg text-sm font-semibold hover:bg-chambers-900 transition-colors"
              >
                Return to Sign in
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="p-3.5 bg-oxblood-50 border border-oxblood-100 rounded-lg flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-oxblood-600 shrink-0 mt-0.5" />
                  <p className="text-sm text-oxblood-700">{error}</p>
                </div>
              )}

              <div>
                <label
                  htmlFor="email"
                  className="block text-xs font-semibold uppercase tracking-wider text-ink-muted mb-1.5"
                >
                  Email address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    required
                    className="w-full pl-10 pr-3.5 py-2.5 bg-white border border-line rounded-lg text-sm text-ink placeholder-ink-subtle focus:outline-none focus:ring-2 focus:ring-chambers-800/15 focus:border-chambers-800 transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !email}
                className="w-full py-2.5 px-4 bg-chambers-800 text-white rounded-lg text-sm font-semibold hover:bg-chambers-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? 'Sending reset link...' : 'Send Reset Link'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
