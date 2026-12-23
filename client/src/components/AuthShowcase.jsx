import React from 'react';
import { Link } from 'react-router-dom';
import { Wordmark } from './Wordmark';

/**
 * AuthShowcase
 * Clean visual left-side showcase panel for Login and Register pages.
 */
export function AuthShowcase({ mode = 'login' }) {
  const isRegister = mode === 'register';

  return (
    <div className="hidden md:flex flex-col justify-between rounded-3xl bg-[#0F241B] p-8 lg:p-10 text-white relative overflow-hidden border border-white/10 shadow-2xl">
      {/* Subtle ambient glow */}
      <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-emerald-400/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-teal-300/10 blur-3xl" />

      {/* Top Brand */}
      <div className="relative z-10 flex items-center justify-between">
        <Link to="/" className="inline-flex items-center focus-visible:outline-white rounded">
          <Wordmark size="lg" className="text-white" />
        </Link>
        <span className="text-[11px] font-medium tracking-wide uppercase text-emerald-200/80">
          Social &middot; Stories
        </span>
      </div>

      {/* Editorial Photo Collage */}
      <div className="relative z-10 my-7 space-y-5">
        <div className="grid grid-cols-12 gap-3">
          <div className="col-span-7 relative rounded-2xl overflow-hidden aspect-[4/5] border border-white/10 shadow-lg">
            <img
              src="https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=700&q=80"
              alt="Minimal architecture sunlight"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent p-3">
              <p className="text-[11px] font-semibold text-white">Layla Hassan</p>
              <p className="text-[10px] text-white/75">@layla_studio</p>
            </div>
          </div>

          <div className="col-span-5 flex flex-col gap-3">
            <div className="relative rounded-2xl overflow-hidden flex-1 border border-white/10 shadow-lg">
              <img
                src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=500&q=80"
                alt="Morning coffee moment"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="relative rounded-2xl overflow-hidden flex-1 border border-white/10 shadow-lg">
              <img
                src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=500&q=80"
                alt="Coastal ocean waves"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <h2 className="text-2xl lg:text-3xl font-serif font-semibold tracking-tight leading-snug">
            {isRegister
              ? 'Share your world in calm, crisp detail.'
              : 'Real moments, shared with the people who matter.'}
          </h2>
          <p className="text-xs lg:text-sm text-emerald-100/75 leading-relaxed">
            {isRegister
              ? 'Post photography, share 24-hour stories, and connect in real time.'
              : 'Follow creators, view 24-hour stories, and stay in touch.'}
          </p>
        </div>
      </div>

      {/* Bottom Credit */}
      <div className="relative z-10 flex items-center justify-between text-[11px] text-emerald-100/60 border-t border-white/10 pt-4">
        <span>Veyra Community</span>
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
