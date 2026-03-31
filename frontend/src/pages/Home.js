import React from 'react';
import { Link } from 'react-router-dom';
import {
  ChartBarIcon,
  FireIcon,
  AcademicCapIcon,
  CalendarIcon,
  LightBulbIcon,
  BuildingOfficeIcon,
  UserGroupIcon,
  ArrowTrendingUpIcon,
  CheckCircleIcon,
  PlayIcon
} from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';

const Home = () => {
  const features = [
    {
      name: 'Progress Tracking',
      description: 'Track coding practice, interview preparation, and growth signals in one place.',
      icon: ChartBarIcon,
      tone: 'from-primary-100 to-white'
    },
    {
      name: 'Streak System',
      description: 'Build consistency with calm daily cues instead of noisy motivation gimmicks.',
      icon: FireIcon,
      tone: 'from-secondary-100 to-white'
    },
    {
      name: 'Smart Goals',
      description: 'Set daily, weekly, and monthly targets with built-in recovery planning.',
      icon: CalendarIcon,
      tone: 'from-primary-50 to-secondary-50'
    },
    {
      name: 'AI Recommendations',
      description: 'Spot weak areas and get practical next-step recommendations fast.',
      icon: LightBulbIcon,
      tone: 'from-primary-100 to-secondary-50'
    },
    {
      name: 'Company Prep',
      description: 'Organize company-specific prep, patterns, and interview experiences.',
      icon: BuildingOfficeIcon,
      tone: 'from-secondary-100 to-secondary-50'
    },
    {
      name: 'Analytics Dashboard',
      description: 'See momentum, weak topics, and preparation quality with less clutter.',
      icon: ArrowTrendingUpIcon,
      tone: 'from-primary-100 to-primary-50'
    }
  ];

  const stats = [
    { name: 'Problems Solved', value: '10,000+', icon: AcademicCapIcon },
    { name: 'Active Students', value: '5,000+', icon: UserGroupIcon },
    { name: 'Placements', value: '1,200+', icon: CheckCircleIcon },
    { name: 'Success Rate', value: '85%', icon: ArrowTrendingUpIcon }
  ];

  const testimonials = [
    {
      name: 'Sarah Chen',
      role: 'Software Engineer at Google',
      content: 'PrepTrack helped me stay consistent and finally see my preparation clearly instead of juggling scattered notes and spreadsheets.',
      avatar: 'SC'
    },
    {
      name: 'Rahul Kumar',
      role: 'Frontend Developer at Microsoft',
      content: 'The daily flow feels simple. I always knew what to do next, and that made staying disciplined much easier.',
      avatar: 'RK'
    },
    {
      name: 'Priya Sharma',
      role: 'Full Stack Developer at Amazon',
      content: 'The company-specific preparation and analytics made my interview process feel structured instead of overwhelming.',
      avatar: 'PS'
    }
  ];

  return (
    <div className="page-section overflow-hidden">
      <section className="relative">
        <div className="absolute inset-x-0 top-0 h-[34rem] bg-[linear-gradient(180deg,#faf7f2_0%,#f2ece3_52%,transparent_100%)]" />
        <div className="absolute right-0 top-10 h-80 w-80 rounded-full bg-primary-100/60 blur-3xl" />
        <div className="absolute left-0 top-40 h-72 w-72 rounded-full bg-secondary-100/60 blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <span className="eyebrow mb-6">Built for calm, consistent prep</span>
              <h1 className="max-w-xl font-display text-[3.9rem] leading-[0.98] text-gray-900 sm:text-[4.8rem] lg:text-[5.6rem]">
                A quieter way to manage your
                <span className="headline-gradient"> placement prep.</span>
              </h1>
              <p className="mt-6 max-w-2xl text-[1.14rem] leading-9 text-gray-600 sm:text-[1.24rem]">
                PrepTrack brings your daily goals, coding practice, MCQs, interview prep, and progress signals into one clean workspace so you can focus on doing the work.
              </p>

              <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                <Link to="/signup" className="minimal-button minimal-button-primary text-center">
                  <PlayIcon className="w-5 h-5" />
                  Start Free
                </Link>
                <Link to="/login" className="minimal-button minimal-button-secondary text-center">
                  Explore Workspace
                </Link>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="metric-tile rounded-2xl px-4 py-4">
                  <div className="text-sm font-semibold uppercase tracking-[0.16em] text-gray-500">Focus</div>
                  <div className="mt-2 text-2xl font-bold text-gray-900">One dashboard</div>
                  <div className="mt-1 text-base text-gray-600">Goals, progress and recovery in one place</div>
                </div>
                <div className="metric-tile rounded-2xl px-4 py-4">
                  <div className="text-sm font-semibold uppercase tracking-[0.16em] text-gray-500">Consistency</div>
                  <div className="mt-2 text-2xl font-bold text-gray-900">Daily rhythm</div>
                  <div className="mt-1 text-base text-gray-600">Keep streaks and tasks visible, not noisy</div>
                </div>
                <div className="metric-tile rounded-2xl px-4 py-4">
                  <div className="text-sm font-semibold uppercase tracking-[0.16em] text-gray-500">Clarity</div>
                  <div className="mt-2 text-2xl font-bold text-gray-900">Smart cues</div>
                  <div className="mt-1 text-base text-gray-600">See what needs attention next</div>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-6 text-base text-gray-500">
                <div className="flex items-center">
                  <CheckCircleIcon className="mr-2 w-5 h-5 text-primary-600" />
                  No credit card required
                </div>
                <div className="flex items-center">
                  <CheckCircleIcon className="mr-2 w-5 h-5 text-primary-600" />
                  Free forever plan
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative"
            >
              <div className="surface-panel-strong soft-grid relative z-10 rounded-[2rem] p-6 sm:p-8">
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary-700">Today at a glance</p>
                    <h2 className="mt-2 text-2xl font-bold text-gray-900">Your preparation cockpit</h2>
                  </div>
                  <div className="rounded-full bg-white/90 px-3 py-1 text-sm font-semibold text-gray-600 shadow-sm">
                    Focus mode
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: 'Problems solved', value: '156', tone: 'text-primary-700' },
                    { label: 'Current streak', value: '23', tone: 'text-secondary-600' },
                    { label: 'Goal completion', value: '89%', tone: 'text-primary-700' },
                    { label: 'Interview readiness', value: 'Level 12', tone: 'text-secondary-700' }
                  ].map((item) => (
                    <div key={item.label} className="rounded-3xl border border-primary-900/10 bg-white/85 p-4 shadow-sm">
                      <div className={`text-3xl font-bold ${item.tone}`}>{item.value}</div>
                      <div className="mt-1 text-base text-gray-600">{item.label}</div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 rounded-3xl border border-primary-900/10 bg-[#f5f1e8]/90 p-5">
                  <div className="flex items-center justify-between text-base">
                    <span className="font-semibold text-gray-800">Weekly consistency</span>
                    <span className="text-gray-500">5 of 7 active days</span>
                  </div>
                  <div className="mt-4 grid grid-cols-7 gap-2">
                    {[72, 86, 58, 90, 48, 0, 76].map((height, index) => (
                      <div key={index} className="flex h-28 items-end">
                        <div
                          className="w-full rounded-full bg-gradient-to-t from-primary-700 to-primary-200"
                          style={{ height: `${Math.max(height, 12)}%` }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="absolute -right-4 top-8 h-24 w-24 rounded-full border border-white/70 bg-white/50 blur-sm" />
              <div className="absolute -left-6 bottom-10 h-32 w-32 rounded-full bg-primary-100/60 blur-2xl" />
            </motion.div>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="metric-tile rounded-[1.75rem] p-6 text-center"
              >
                <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full bg-primary-50">
                  <stat.icon className="w-7 h-7 text-primary-700" />
                </div>
                <div className="mb-2 text-3xl font-bold text-gray-900">{stat.value}</div>
                <div className="text-gray-600">{stat.name}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-16 text-center">
            <span className="eyebrow mb-4">Product features</span>
            <h2 className="font-display text-4xl text-gray-900 sm:text-5xl">
              Everything you need for
              <span className="headline-gradient"> steady placement prep</span>
            </h2>
            <p className="mx-auto mt-4 max-w-3xl text-xl text-gray-600">
              A thoughtful toolkit designed to reduce friction, surface the right signals, and keep your practice loop simple.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, index) => (
              <motion.div
                key={feature.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="card-lift surface-panel rounded-[1.75rem] p-8"
              >
                <div className={`mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${feature.tone}`}>
                  <feature.icon className="w-7 h-7 text-primary-800" />
                </div>
                <h3 className="mb-3 text-xl font-semibold text-gray-900">{feature.name}</h3>
                <p className="leading-7 text-gray-600">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-16 text-center">
            <span className="eyebrow mb-4">How it flows</span>
            <h2 className="font-display text-4xl text-gray-900 sm:text-5xl">
              A clean system that keeps
              <span className="headline-gradient"> momentum visible</span>
            </h2>
            <p className="mt-4 text-xl text-gray-600">Get started in minutes and turn preparation into a repeatable system.</p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
            {[
              { step: '1', title: 'Sign Up', description: 'Create your free account in seconds' },
              { step: '2', title: 'Set Goals', description: 'Define your preparation objectives' },
              { step: '3', title: 'Track Progress', description: 'Log problems and monitor growth' },
              { step: '4', title: 'Get Placed', description: 'Turn consistency into interview outcomes' }
            ].map((item, index) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="surface-panel rounded-[1.75rem] p-8 text-center"
              >
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-primary-700 to-secondary-500 text-2xl font-bold text-white">
                  {item.step}
                </div>
                <h3 className="mb-2 text-lg font-semibold text-gray-900">{item.title}</h3>
                <p className="text-gray-600">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-16 text-center">
            <span className="eyebrow mb-4">Outcomes</span>
            <h2 className="font-display text-4xl text-gray-900 sm:text-5xl">
              Success stories from
              <span className="headline-gradient"> focused learners</span>
            </h2>
            <p className="mt-4 text-xl text-gray-600">Real experiences from students who achieved their goals.</p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={testimonial.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="surface-panel rounded-[1.75rem] p-8"
              >
                <div className="mb-6 flex items-center">
                  <div className="mr-4 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-primary-600 to-secondary-500 font-semibold text-white">
                    {testimonial.avatar}
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">{testimonial.name}</div>
                    <div className="text-sm text-gray-600">{testimonial.role}</div>
                  </div>
                </div>
                <p className="italic text-gray-700">"{testimonial.content}"</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="surface-panel-strong rounded-[2rem] px-6 py-12 sm:px-12">
            <span className="eyebrow mb-5">Start simply</span>
            <h2 className="font-display text-4xl text-gray-900 mb-6 sm:text-5xl">
              Ready to transform your
              <br />
              placement journey?
            </h2>
            <p className="mx-auto mb-8 max-w-2xl text-lg text-gray-600">
              Join thousands of students using a calmer, sharper workflow to stay on track and prepare with confidence.
            </p>
            <Link to="/signup" className="minimal-button minimal-button-primary">
              Start Your Free Journey
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-primary-900/10 bg-[#f5efe6]/80">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-primary-700/10 bg-white/80 shadow-sm">
                  <div className="h-5 w-5 rounded-full bg-gradient-to-br from-primary-500 via-primary-700 to-secondary-500" />
                </div>
                <div>
                  <div className="font-display text-3xl leading-none text-gray-900">Prepify</div>
                  <div className="mt-1 text-[11px] font-semibold uppercase tracking-[0.28em] text-gray-500">
                    Focused placement prep
                  </div>
                </div>
              </div>
              <p className="mt-5 max-w-md text-base leading-7 text-gray-600">
                A calm workspace for tracking goals, coding practice, MCQs, interview prep, and steady progress.
              </p>
            </div>

            <div>
              <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-gray-500">Quick Links</h3>
              <div className="mt-4 flex flex-col gap-3 text-base">
                <Link to="/" className="text-gray-700 transition-colors hover:text-primary-700">
                  Home
                </Link>
                <Link to="/login" className="text-gray-700 transition-colors hover:text-primary-700">
                  Login
                </Link>
                <Link to="/signup" className="text-gray-700 transition-colors hover:text-primary-700">
                  Sign Up
                </Link>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-gray-500">Platform</h3>
              <div className="mt-4 flex flex-col gap-3 text-base text-gray-600">
                <span>Progress Tracking</span>
                <span>Interview Preparation</span>
                <span>Goal Management</span>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-3 border-t border-primary-900/10 pt-6 text-sm text-gray-500 sm:flex-row sm:items-center sm:justify-between">
            <p>(c) 2026 Prepify. All rights reserved.</p>
            <p>Built for students preparing with clarity and consistency.</p>
          </div>
        </div>
      </footer>

    </div>
  );
};

export default Home;
