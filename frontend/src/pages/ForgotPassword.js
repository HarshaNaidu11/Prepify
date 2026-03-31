import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeftIcon, EnvelopeIcon } from '@heroicons/react/24/outline';
import api from '../utils/axios';

const inputClassName =
  'mt-2 block w-full rounded-2xl border border-primary-900/10 bg-white/85 px-4 py-3.5 text-base text-gray-900 shadow-sm outline-none transition focus:border-primary-400 focus:ring-4 focus:ring-primary-100';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email) {
      toast.error('Please enter your email address');
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/api/auth/forgot-password', { email });

      if (response.data.success) {
        setSubmitted(true);
        toast.success('Password reset instructions sent to your email!');

        if (response.data.resetUrl) {
          console.log('Development - Reset URL:', response.data.resetUrl);
          toast.success(
            <div>
              <p>Check console for reset URL (development mode)</p>
              <button
                onClick={() => window.open(response.data.resetUrl, '_blank')}
                className="mt-2 rounded bg-blue-500 px-3 py-1 text-sm text-white"
              >
                Open Reset Link
              </button>
            </div>,
            { duration: 10000 }
          );
        }
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to send reset instructions';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="page-section min-h-screen overflow-hidden px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto grid min-h-[calc(100vh-8rem)] max-w-6xl grid-cols-1 items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="hidden lg:block">
            <span className="eyebrow mb-6">Recovery sent</span>
            <h1 className="max-w-xl font-display text-[4.4rem] leading-[0.95] text-gray-900">
              Check your inbox and finish your
              <span className="headline-gradient"> secure reset.</span>
            </h1>
            <p className="mt-6 max-w-xl text-[1.14rem] leading-9 text-gray-600">
              We sent reset instructions to <span className="font-semibold text-gray-900">{email}</span> so you can create a new password and get back into your workspace.
            </p>
            <div className="mt-10 max-w-2xl">
              <div className="metric-tile rounded-[1.75rem] p-5">
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-gray-500">What to do next</p>
                <div className="mt-4 grid grid-cols-2 gap-4 text-base text-gray-700">
                  <div className="rounded-2xl bg-white/80 p-4">Check your inbox and spam folder</div>
                  <div className="rounded-2xl bg-white/80 p-4">Open the reset link from the email</div>
                  <div className="rounded-2xl bg-white/80 p-4">Choose a strong new password</div>
                  <div className="rounded-2xl bg-white/80 p-4">Return to sign in once complete</div>
                </div>
              </div>
            </div>
          </div>

          <div className="surface-panel-strong mx-auto w-full max-w-xl rounded-[2rem] p-6 sm:p-8 lg:p-10">
            <div className="mb-8 text-center lg:text-left">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[1.5rem] border border-primary-900/10 bg-white/90 shadow-sm lg:mx-0">
                <EnvelopeIcon className="h-8 w-8 text-primary-700" />
              </div>
              <h2 className="mt-6 font-display text-[3rem] text-gray-900 sm:text-[3.35rem]">
                Check your email
              </h2>
              <p className="mt-3 text-[1.05rem] text-gray-600">
                We&apos;ve sent password reset instructions to <span className="font-medium text-gray-900">{email}</span>.
              </p>
            </div>

            <div className="space-y-4">
              <button
                onClick={() => navigate('/login')}
                className="minimal-button minimal-button-primary w-full justify-center py-4"
              >
                Return to login
              </button>

              <button
                onClick={() => {
                  setSubmitted(false);
                  setEmail('');
                }}
                className="minimal-button minimal-button-secondary w-full justify-center py-4"
              >
                Try another email
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-section min-h-screen overflow-hidden px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto grid min-h-[calc(100vh-8rem)] max-w-6xl grid-cols-1 items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="hidden lg:block">
          <Link
            to="/login"
            className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-primary-700 transition hover:text-primary-800"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Back to login
          </Link>
          <span className="eyebrow mb-6">Password recovery</span>
          <h1 className="max-w-xl font-display text-[4.4rem] leading-[0.95] text-gray-900">
            Reset access without breaking your
            <span className="headline-gradient"> preparation flow.</span>
          </h1>
          <p className="mt-6 max-w-xl text-[1.14rem] leading-9 text-gray-600">
            Enter the email linked to your account and we&apos;ll send a secure reset link so you can get back to goals, MCQs, and daily prep quickly.
          </p>
          <div className="mt-10 grid max-w-2xl grid-cols-2 gap-4">
            <div className="metric-tile rounded-[1.75rem] p-5">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-gray-500">Secure by default</p>
              <p className="mt-3 text-2xl font-semibold text-gray-900">Time-limited reset link</p>
              <p className="mt-2 text-base text-gray-600">Use the email link to safely create a fresh password.</p>
            </div>
            <div className="metric-tile rounded-[1.75rem] p-5">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-gray-500">Fast return</p>
              <p className="mt-3 text-2xl font-semibold text-gray-900">Back to study sooner</p>
              <p className="mt-2 text-base text-gray-600">Recover access and continue where you left off.</p>
            </div>
          </div>
        </div>

        <div className="surface-panel-strong mx-auto w-full max-w-xl rounded-[2rem] p-6 sm:p-8 lg:p-10">
          <div className="mb-8 text-center lg:text-left">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[1.5rem] border border-primary-900/10 bg-white/90 shadow-sm lg:mx-0">
              <EnvelopeIcon className="h-8 w-8 text-primary-700" />
            </div>
            <h2 className="mt-6 font-display text-[3rem] text-gray-900 sm:text-[3.35rem]">
              Reset your password
            </h2>
            <p className="mt-3 text-[1.05rem] text-gray-600">
              Enter your email address and we&apos;ll send you a link to reset your password.
            </p>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="email" className="block text-base font-medium text-gray-800">
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClassName}
                placeholder="Enter your email"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="minimal-button minimal-button-primary w-full justify-center py-4 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <span className="flex items-center">
                  <span className="mr-2 h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
                  Sending...
                </span>
              ) : (
                'Send reset instructions'
              )}
            </button>

            <p className="text-center text-[1.02rem] text-gray-600">
              Remember your password?{' '}
              <Link
                to="/login"
                className="font-medium text-primary-700 hover:text-primary-800"
              >
                Sign in
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
