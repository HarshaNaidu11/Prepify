import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import GoogleAuthButton from '../components/GoogleAuthButton';

const inputClassName =
  'mt-2 block w-full rounded-2xl border border-primary-900/10 bg-white/85 px-4 py-3.5 text-base text-gray-900 shadow-sm outline-none transition focus:border-primary-400 focus:ring-4 focus:ring-primary-100';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.state?.fromSignup) {
      toast.success('Account created successfully! Please login to continue.');
    }
  }, [location.state]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await login(formData.email.trim(), formData.password);

      if (result.success) {
        toast.success('Welcome back!');
        navigate('/dashboard');
      } else {
        toast.error(result.error);
      }
    } catch (error) {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-section min-h-screen overflow-hidden px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto grid min-h-[calc(100vh-8rem)] max-w-6xl grid-cols-1 items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="hidden lg:block">
          <span className="eyebrow mb-6">Welcome back</span>
          <h1 className="max-w-xl font-display text-[4.4rem] leading-[0.95] text-gray-900">
            Sign in and continue your
            <span className="headline-gradient"> preparation flow.</span>
          </h1>
          <p className="mt-6 max-w-xl text-[1.14rem] leading-9 text-gray-600">
            Keep your goals, progress, MCQs, and interview preparation in one calm workspace with a cleaner daily rhythm.
          </p>
          <div className="mt-10 grid max-w-2xl grid-cols-2 gap-4">
            <div className="metric-tile rounded-[1.75rem] p-5">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-gray-500">Track clearly</p>
              <p className="mt-3 text-2xl font-semibold text-gray-900">Goals and momentum</p>
              <p className="mt-2 text-base text-gray-600">See what matters without dashboard clutter.</p>
            </div>
            <div className="metric-tile rounded-[1.75rem] p-5">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-gray-500">Practice smarter</p>
              <p className="mt-3 text-2xl font-semibold text-gray-900">MCQs and prep</p>
              <p className="mt-2 text-base text-gray-600">Stay consistent with better visibility and structure.</p>
            </div>
          </div>
        </div>

        <div className="surface-panel-strong mx-auto w-full max-w-xl rounded-[2rem] p-6 sm:p-8 lg:p-10">
          <div className="mb-8 text-center lg:text-left">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[1.5rem] border border-primary-900/10 bg-white/90 shadow-sm lg:mx-0">
              <div className="h-8 w-8 rounded-full bg-gradient-to-br from-primary-500 via-primary-700 to-secondary-500" />
            </div>
            <h2 className="mt-6 font-display text-[3rem] text-gray-900 sm:text-[3.35rem]">
              Sign in
            </h2>
            <p className="mt-3 text-[1.05rem] text-gray-600">
              New here?{' '}
              <Link to="/signup" className="font-medium text-primary-700 hover:text-primary-800">
                Create an account
              </Link>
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
                value={formData.email}
                onChange={handleChange}
                className={inputClassName}
                placeholder="Enter your email"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="block text-base font-medium text-gray-800">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-sm font-medium text-primary-700 hover:text-primary-800"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className={`${inputClassName} pr-12`}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 flex items-center pr-4 text-gray-400"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeSlashIcon className="h-5 w-5" />
                  ) : (
                    <EyeIcon className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            <label className="flex items-center gap-3 text-base text-gray-700">
              <input
                id="remember-me"
                name="remember-me"
                type="checkbox"
                className="h-4 w-4 rounded border-gray-300 text-primary-700 focus:ring-primary-500"
              />
              Remember me
            </label>

            <button
              type="submit"
              disabled={loading}
              className="minimal-button minimal-button-primary w-full justify-center py-4 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <span className="flex items-center">
                  <span className="mr-2 h-5 w-5 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
                  Signing in...
                </span>
              ) : (
                'Sign in'
              )}
            </button>

            <div className="pt-2">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-primary-900/10" />
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-[#faf7f2] px-4 text-sm text-gray-500">Or continue with</span>
                </div>
              </div>

              <GoogleAuthButton
                mode="signin"
                onSuccess={() => {
                  navigate('/dashboard');
                }}
              />
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
