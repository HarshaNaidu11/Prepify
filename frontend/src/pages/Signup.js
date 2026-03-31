import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import GoogleAuthButton from '../components/GoogleAuthButton';

const inputClassName =
  'mt-2 block w-full rounded-2xl border border-primary-900/10 bg-white/85 px-4 py-3.5 text-base text-gray-900 shadow-sm outline-none transition focus:border-primary-400 focus:ring-4 focus:ring-primary-100';

const Signup = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    college: '',
    branch: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return;
    }

    setLoading(true);

    try {
      const result = await signup({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        college: formData.college,
        branch: formData.branch
      });

      if (result.success) {
        toast.success('Account created successfully! Please login to continue.');
        navigate('/login', { state: { fromSignup: true } });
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
      <div className="mx-auto grid min-h-[calc(100vh-8rem)] max-w-6xl grid-cols-1 items-center gap-10 lg:grid-cols-[1.02fr_0.98fr]">
        <div className="hidden lg:block">
          <span className="eyebrow mb-6">Create your space</span>
          <h1 className="max-w-xl font-display text-[4.4rem] leading-[0.95] text-gray-900">
            Build a calmer system for your
            <span className="headline-gradient"> placement journey.</span>
          </h1>
          <p className="mt-6 max-w-xl text-[1.14rem] leading-9 text-gray-600">
            Start with one account and bring your goals, preparation, revision, and progress into a cleaner workspace designed to keep you moving.
          </p>
          <div className="mt-10 grid max-w-2xl grid-cols-1 gap-4">
            <div className="metric-tile rounded-[1.75rem] p-5">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-gray-500">What you get</p>
              <div className="mt-4 grid grid-cols-2 gap-4 text-base text-gray-700">
                <div className="rounded-2xl bg-white/80 p-4">Goal tracking with clearer progress</div>
                <div className="rounded-2xl bg-white/80 p-4">Smarter MCQ and interview prep</div>
                <div className="rounded-2xl bg-white/80 p-4">Cleaner analytics and consistency cues</div>
                <div className="rounded-2xl bg-white/80 p-4">A more elegant workspace for daily study</div>
              </div>
            </div>
          </div>
        </div>

        <div className="surface-panel-strong mx-auto w-full max-w-2xl rounded-[2rem] p-6 sm:p-8 lg:p-10">
          <div className="mb-8 text-center lg:text-left">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[1.5rem] border border-primary-900/10 bg-white/90 shadow-sm lg:mx-0">
              <div className="h-8 w-8 rounded-full bg-gradient-to-br from-primary-500 via-primary-700 to-secondary-500" />
            </div>
            <h2 className="mt-6 font-display text-[3rem] text-gray-900 sm:text-[3.35rem]">
              Create account
            </h2>
            <p className="mt-3 text-[1.05rem] text-gray-600">
              Already have an account?{' '}
              <Link to="/login" className="font-medium text-primary-700 hover:text-primary-800">
                Sign in
              </Link>
            </p>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="name" className="block text-base font-medium text-gray-800">
                  Full Name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  className={inputClassName}
                  placeholder="Enter your full name"
                />
              </div>

              <div className="sm:col-span-2">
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
                <label htmlFor="college" className="block text-base font-medium text-gray-800">
                  College
                </label>
                <input
                  id="college"
                  name="college"
                  type="text"
                  value={formData.college}
                  onChange={handleChange}
                  className={inputClassName}
                  placeholder="College name"
                />
              </div>

              <div>
                <label htmlFor="branch" className="block text-base font-medium text-gray-800">
                  Branch
                </label>
                <input
                  id="branch"
                  name="branch"
                  type="text"
                  value={formData.branch}
                  onChange={handleChange}
                  className={inputClassName}
                  placeholder="Branch or stream"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-base font-medium text-gray-800">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={formData.password}
                    onChange={handleChange}
                    className={`${inputClassName} pr-12`}
                    placeholder="Create a password"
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

              <div>
                <label htmlFor="confirmPassword" className="block text-base font-medium text-gray-800">
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className={`${inputClassName} pr-12`}
                    placeholder="Confirm your password"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 flex items-center pr-4 text-gray-400"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? (
                      <EyeSlashIcon className="h-5 w-5" />
                    ) : (
                      <EyeIcon className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <label htmlFor="agree-terms" className="flex items-start gap-3 text-base text-gray-700">
              <input
                id="agree-terms"
                name="agree-terms"
                type="checkbox"
                required
                className="mt-1 h-4 w-4 rounded border-gray-300 text-primary-700 focus:ring-primary-500"
              />
              <span>
                I agree to the{' '}
                <button
                  type="button"
                  onClick={(e) => e.preventDefault()}
                  className="font-medium text-primary-700 hover:text-primary-800"
                >
                  Terms and Conditions
                </button>{' '}
                and{' '}
                <button
                  type="button"
                  onClick={(e) => e.preventDefault()}
                  className="font-medium text-primary-700 hover:text-primary-800"
                >
                  Privacy Policy
                </button>
              </span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="minimal-button minimal-button-primary w-full justify-center py-4 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <span className="flex items-center">
                  <span className="mr-2 h-5 w-5 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
                  Creating account...
                </span>
              ) : (
                'Create Account'
              )}
            </button>

            <div className="pt-2">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-primary-900/10" />
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-[#faf7f2] px-4 text-sm text-gray-500">Or sign up with</span>
                </div>
              </div>

              <GoogleAuthButton
                mode="signup"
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

export default Signup;
