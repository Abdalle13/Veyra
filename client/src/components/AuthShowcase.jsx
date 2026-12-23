import React from 'react';
import { Link } from 'react-router-dom';
import { Wordmark } from './Wordmark';

/**
 * AuthShowcase
 * Full-height left-half brand panel for edge-to-edge split-screen Login and Register pages.
 */
export function AuthShowcase({ mode = 'login' }) {
  const isRegister = mode === 'register';

  return (
    <div className="hidden lg:flex flex-col justify-between min-h-screen bg-[#0D2118] px-12 xl:px-16 py-12 text-white relative overflow-hidden">
      {/* Atmospheric background photo with deep emerald/dark overlay */}
      <img
        src="https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1400&q=80"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-luminosity"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#0B1E16]/95 via-[#102A1F]/88 to-[#07130E]/95" />
      <div className="pointer-events-none absolute -top-28 -right-28 w-96 h-96 rounded-full bg-emerald-400/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 -left-28 w-80 h-80 rounded-full bg-teal-300/10 blur-3xl" />

      {/* Top Brand */}
      <div className="relative z-10 flex items-center justify-between">
        <Link to="/" className="inline-flex items-center focus-visible:outline-white rounded">
          <Wordmark size="lg" className="text-white" />
        </Link>
        <span className="text-[11px] font-medium tracking-[0.2em] uppercase text-emerald-200/75">
          Social &middot; Stories
        </span>
      </div>

      {/* Editorial Copy */}
      <div className="relative z-10 max-w-lg space-y-6 my-auto py-12">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-300">
          {isRegister ? 'Join the community' : 'Welcome to Veyra'}
        </p>

        <h2 className="text-4xl xl:text-5xl font-serif font-semibold tracking-tight leading-[1.15] text-white">
          {isRegister
            ? 'Share your perspective with a thoughtful community.'
            : 'Real moments, shared with the people who matter.'}
        </h2>

        <p className="text-base text-emerald-100/80 leading-relaxed max-w-md">
          {isRegister
            ? 'Create your profile in seconds, share crisp photography and 24-hour stories, and connect in real time.'
            : 'Catch up with creators you follow, explore curated visual feeds, and share what inspires you today.'}
        </p>

        <div className="pt-4 flex items-center gap-6 text-xs text-emerald-100/70">
          <div>
            <p className="text-lg font-semibold text-white">24h</p>
            <p>Disappearing stories</p>
          </div>
          <div className="h-8 w-px bg-white/15" />
          <div>
            <p className="text-lg font-semibold text-white">Direct</p>
            <p>Real-time messaging</p>
          </div>
          <div className="h-8 w-px bg-white/15" />
          <div>
            <p className="text-lg font-semibold text-white">Curated</p>
            <p>Visual community</p>
          </div>
        </div>
      </div>

      {/* Bottom Credit */}
      <div className="relative z-10 flex items-center justify-between text-xs text-emerald-100/60 border-t border-white/10 pt-6">
        <span>&copy; {new Date().getFullYear()} Veyra</span>
        <span>
          Built by{' '}
          <a
            href="https://abdalle-portfolio.netlify.app"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-emerald-300 hover:text-white transition-colors"
          >
            Abdalle Hussein
          </a>
        </span>
      </div>
    </div>
  );
}
