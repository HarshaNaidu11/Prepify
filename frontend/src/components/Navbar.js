import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/axios';
import {
  HomeIcon,
  UserCircleIcon,
  Bars3Icon,
  XMarkIcon,
  ChartBarIcon,
  CodeBracketIcon,
  TrophyIcon,
  BuildingOfficeIcon,
  AcademicCapIcon,
  BookOpenIcon,
  QuestionMarkCircleIcon,
  DocumentTextIcon,
  BellIcon
} from '@heroicons/react/24/outline';

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) return;

    const fetchUnreadCount = async () => {
      try {
        const res = await api.get('/api/notifications/unread-count');
        setUnreadCount(res.data.count || 0);
      } catch (e) {
        // Ignore notification polling errors in nav
      }
    };

    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 60000);
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMenuOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  const navigation = [
    { name: 'Home', href: '/', icon: HomeIcon, public: true },
    { name: 'Dashboard', href: '/dashboard', icon: ChartBarIcon, public: false },
    { name: 'Topics', href: '/topics', icon: AcademicCapIcon, public: false },
    { name: 'Resources', href: '/resources', icon: BookOpenIcon, public: false },
    { name: 'MCQ Practice', href: '/mcq', icon: QuestionMarkCircleIcon, public: false },
    { name: 'Resume Builder', href: '/resume', icon: DocumentTextIcon, public: false },
    { name: 'Problems', href: '/problems', icon: CodeBracketIcon, public: false },
    { name: 'Goals', href: '/goals', icon: TrophyIcon, public: false },
    { name: 'Interviews', href: '/interviews', icon: BuildingOfficeIcon, public: false },
    { name: 'Profile', href: '/profile', icon: UserCircleIcon, public: false }
  ];

  return (
    <nav className="sticky top-0 z-50 border-b border-primary-900/5 bg-[#faf7f2]/85 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex min-h-[4.75rem] items-center gap-4 lg:gap-6">
          <Link to="/" className="flex shrink-0 items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-primary-700/10 bg-white/80 shadow-sm">
              <div className="h-5 w-5 rounded-full bg-gradient-to-br from-primary-500 via-primary-700 to-secondary-500" />
            </div>
            <div className="min-w-0">
              <span className="block font-display text-[2.15rem] leading-none text-gray-900">Prepify</span>
              <span className="block text-[11px] font-semibold uppercase tracking-[0.28em] text-gray-500">
                Focused placement prep
              </span>
            </div>
          </Link>

          <div className="hidden min-w-0 flex-1 md:flex md:items-center md:justify-between md:gap-4">
            <div className="nav-scroll flex min-w-0 flex-1 items-center gap-1 overflow-x-auto pr-2 lg:gap-2">
              {navigation.map((item) => {
                if (!item.public && !isAuthenticated) return null;
                if (item.public && isAuthenticated && item.href === '/') return null;
                if (!isAuthenticated && item.href === '/') return null;

                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`shrink-0 rounded-full px-3 py-2 text-[0.98rem] font-medium transition-all lg:px-4 ${
                      isActive(item.href)
                        ? 'bg-white text-primary-800 shadow-sm ring-1 ring-primary-900/10'
                        : 'text-gray-600 hover:bg-white/70 hover:text-primary-800'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <item.icon className="h-4 w-4 shrink-0" />
                      <span className="whitespace-nowrap">{item.name}</span>
                    </div>
                  </Link>
                );
              })}
            </div>

            {isAuthenticated ? (
              <div className="ml-2 flex shrink-0 items-center gap-2 border-l border-primary-900/10 pl-3 lg:gap-3 lg:pl-4">
                <div className="flex items-center gap-2 rounded-full border border-primary-900/10 bg-white/80 px-2 py-2 shadow-sm lg:gap-3 lg:px-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-secondary-500">
                    <span className="text-sm font-semibold text-white">
                      {user?.name?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="hidden 2xl:block pr-1">
                    <div className="text-base font-medium text-gray-900">{user?.name}</div>
                    <div className="text-sm text-gray-500">Level {user?.level || 1}</div>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="shrink-0 rounded-full px-3 py-2 text-[0.98rem] font-medium text-red-700 transition-colors hover:bg-red-50 lg:px-4"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="ml-2 flex shrink-0 items-center gap-2 border-l border-primary-900/10 pl-3 lg:gap-3 lg:pl-4">
                <Link
                  to="/"
                  className={`rounded-full px-4 py-2 text-[0.98rem] font-medium transition-colors ${
                    isActive('/')
                      ? 'bg-white text-primary-800 shadow-sm ring-1 ring-primary-900/10'
                      : 'text-gray-700 hover:bg-white/70 hover:text-primary-700'
                  }`}
                >
                  Home
                </Link>
                <Link
                  to="/login"
                  className="rounded-full px-4 py-2 text-[0.98rem] font-medium text-gray-700 transition-colors hover:bg-white/70 hover:text-primary-700"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="minimal-button minimal-button-primary px-5 py-2.5"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          <div className="ml-auto md:hidden flex items-center">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="inline-flex items-center justify-center rounded-full border border-primary-900/10 bg-white/80 p-2.5 text-gray-700 focus:outline-none"
            >
              {isMenuOpen ? <XMarkIcon className="block h-6 w-6" /> : <Bars3Icon className="block h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {isMenuOpen && (
        <div className="border-t border-primary-900/10 bg-[#faf7f2]/95 md:hidden">
          <div className="space-y-1 px-3 py-4">
            {navigation.map((item) => {
              if (!item.public && !isAuthenticated) return null;
              if (item.public && isAuthenticated && item.href === '/') return null;

              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setIsMenuOpen(false)}
                  className={`block rounded-2xl px-4 py-3 text-base font-medium transition-colors ${
                    isActive(item.href)
                      ? 'bg-white text-primary-800 shadow-sm'
                      : 'text-gray-700 hover:bg-white/80 hover:text-primary-700'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <item.icon className="w-5 h-5" />
                    <span>{item.name}</span>
                  </div>
                </Link>
              );
            })}

            {!isAuthenticated ? (
              <div className="border-t border-primary-900/10 pt-4">
                <div className="space-y-2 px-1">
                  <Link
                    to="/login"
                    onClick={() => setIsMenuOpen(false)}
                    className="block rounded-2xl px-4 py-3 text-base font-medium text-gray-700 hover:bg-white/80 hover:text-primary-700"
                  >
                    Login
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setIsMenuOpen(false)}
                    className="minimal-button minimal-button-primary flex w-full text-base"
                  >
                    Sign Up
                  </Link>
                </div>
              </div>
            ) : (
              <div className="border-t border-primary-900/10 pt-4">
                <Link
                  to="/goals"
                  onClick={() => setIsMenuOpen(false)}
                  className="mx-1 mb-2 flex items-center rounded-2xl bg-white/80 px-4 py-3 text-gray-700"
                >
                  <BellIcon className="w-5 h-5 mr-2" />
                  Notifications
                  {unreadCount > 0 && (
                    <span className="ml-2 rounded-full bg-red-500 px-1.5 py-0.5 text-xs text-white">{unreadCount}</span>
                  )}
                </Link>
                <div className="px-1 py-2">
                  <div className="flex items-center gap-3 rounded-2xl bg-white/80 px-4 py-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-secondary-500">
                      <span className="font-semibold text-white">
                        {user?.name?.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <div className="text-base font-medium text-gray-900">{user?.name}</div>
                      <div className="text-sm text-gray-500">Level {user?.level || 1}</div>
                    </div>
                  </div>
                </div>
                <div className="mt-3 px-1">
                  <button
                    onClick={handleLogout}
                    className="block w-full rounded-2xl px-4 py-3 text-left text-base font-medium text-red-700 hover:bg-red-50"
                  >
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
