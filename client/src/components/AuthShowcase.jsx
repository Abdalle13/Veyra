import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Camera, MessageCircle, ShieldCheck } from 'lucide-react';
import { Wordmark } from './Wordmark';

/**
 * AuthShowcase
 * Editorial left-side showcase panel for Login and Register pages on desktop (lg+).
 */
export function AuthShowcase({ mode = 'login' }) {
  const isRegister = mode === 'register';

  return (
    <div className="hidden lg:flex flex-col justify-between rounded-3xl bg-gradient-to-br from-[#0F291E] via-[#133828] to-[#0B1914] p-10 text-white relative overflow-hidden border border-white/10 shadow-2xl">
      {/* Subtle ambient glow */}
      <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-emerald-400/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-teal-300/10 blur-3xl" />

      <div className="relative z-10 flex items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-2 focus-visible:outline-white rounded">
          <Wordmark size="lg" className="text-white" />
        </Link>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/15 px-3 py-1 text-[11px] font-medium text-emerald-100">
          <Sparkles className="w-3 h-3 text-emerald-300" />
          Creative Community
        </span>
      </div>

      <div className="relative z-10 space-y-6 my-10">
        <div className="space-y-3">
          <h2 className="text-3xl xl:text-4xl font-serif font-semibold tracking-tight leading-tight">
            {isRegister
              ? 'Share your perspective with a thoughtful community.'
              : 'Where everyday moments become lasting stories.'}
          </h2>
          <p className="text-sm text-emerald-100/80 leading-relaxed max-w-md">
            {isRegister
              ? 'Create your profile in seconds, post crisp photography, share 24-hour stories, and connect in real time.'
              : 'Catch up with creators you follow, explore curated visual feeds, and share what inspires you today.'}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 pt-2">
          <div className="flex items-center gap-3.5 rounded-2xl bg-white/5 border border-white/10 px-4 py-3 backdrop-blur-sm">
            <div className="w-9 h-9 rounded-xl bg-emerald-400/15 text-emerald-300 flex items-center justify-center shrink-0">
              <Camera className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-white">24-Hour Stories & Photo Posts</p>
              <p className="text-[11px] text-emerald-100/70">Fast media uploads with clean full-screen viewing</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl bg-white/5 border border-white/10 px-4 py-3 backdrop-blur-sm">
            <div className="w-9 h-9 rounded-xl bg-emerald-400/15 text-emerald-300 flex items-center justify-center shrink-0">
              <MessageCircle className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-white">Direct Messaging & Live Feed</p>
              <p className="text-[11px] text-emerald-100/70">Stay connected with likes, comments, and private chats</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl bg-white/5 border border-white/10 px-4 py-3 backdrop-blur-sm">
            <div className="w-9 h-9 rounded-xl bg-emerald-400/15 text-emerald-300 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-white">Built for Creators, Privacy-First</p>
              <p className="text-[11px] text-emerald-100/70">Full profile customization and distraction-free design</p>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-between text-[11px] text-emerald-100/60 border-t border-white/10 pt-5">
        <span>Veyra Social Platform</span>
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
