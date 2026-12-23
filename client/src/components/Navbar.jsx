import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Search, Send, Bell, Bookmark, Settings } from 'lucide-react';
import { Wordmark } from './Wordmark';
import { useAuth } from '../features/auth/AuthContext';
import { useNotifications } from '../features/notifications/useNotifications';
import { useMessages } from '../features/messages/useMessages';

export function Navbar() {
  const location = useLocation();
  const { user, profile } = useAuth();
  const { unreadCount: unreadNotifications } = useNotifications();
  const { unreadCount: unreadMessages } = useMessages();

  const isHome = location.pathname === '/' || location.pathname === '/feed';
  const isExplore = location.pathname === '/explore';
  const isMessages = location.pathname === '/messages';
  const isNotifications = location.pathname === '/notifications';
  const isSaved = location.pathname === '/saved';
  const isSettings = location.pathname === '/settings/profile';
  const isProfile =
    Boolean(profile?.username) &&
    location.pathname === `/profile/${profile.username}`;

  if (!user) {
    return null;
  }

  const profileHref = profile?.username ? `/profile/${profile.username}` : '/settings/profile';

  const desktopNavItems = [
    { label: 'Home', to: '/', icon: Home, active: isHome },
    { label: 'Explore', to: '/explore', icon: Search, active: isExplore },
    { label: 'Messages', to: '/messages', icon: Send, active: isMessages, badge: unreadMessages },
    { label: 'Notifications', to: '/notifications', icon: Bell, active: isNotifications, badge: unreadNotifications },
    { label: 'Saved', to: '/saved', icon: Bookmark, active: isSaved },
    { label: 'Settings', to: '/settings/profile', icon: Settings, active: isSettings },
  ];

  return (
    <>
      {/* ─── Desktop Left Sidebar (lg+) ──────────────────────────────────────── */}
      <aside
        className="hidden lg:flex lg:flex-col lg:justify-between lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 bg-surface border-r border-border z-40 px-4 py-6"
        aria-label="Desktop Navigation Sidebar"
      >
        <div className="space-y-8">
          <div className="px-3">
            <Link to="/" className="inline-block">
              <Wordmark size="md" />
            </Link>
          </div>

          <nav className="space-y-1">
            {desktopNavItems.map(({ label, to, icon: Icon, active, badge }) => (
              <Link
                key={to}
                to={to}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? 'bg-accent-soft text-accent font-semibold'
                    : 'text-secondary hover:text-primary hover:bg-neutral-100 dark:hover:bg-neutral-900'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-5 h-5" />
                  <span>{label}</span>
                </span>
                {badge > 0 && (
                  <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-red-500 text-white">
                    {badge > 99 ? '99+' : badge}
                  </span>
                )}
              </Link>
            ))}
          </nav>
        </div>

        {/* User Profile Card at bottom of sidebar */}
        <Link
          to={profileHref}
          className={`flex items-center gap-3 p-3 rounded-xl border transition-colors ${
            isProfile
              ? 'border-accent bg-accent-soft/50'
              : 'border-border hover:bg-neutral-100 dark:hover:bg-neutral-900'
          }`}
        >
          <div className="h-9 w-9 rounded-full overflow-hidden border border-border shrink-0 bg-neutral-100 dark:bg-neutral-800">
            {profile?.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt={profile?.display_name || 'Profile'}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="h-full w-full flex items-center justify-center text-xs font-semibold text-primary">
                {(profile?.display_name || user?.email || 'U')[0].toUpperCase()}
              </div>
            )}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-primary truncate">
              {profile?.display_name || 'My Profile'}
            </p>
            {profile?.username && (
              <p className="text-[11px] text-secondary truncate">@{profile.username}</p>
            )}
          </div>
        </Link>
      </aside>

      {/* ─── Mobile / Tablet Bottom Dock (< lg) ───────────────────────────────── */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 w-full z-50 flex items-center justify-around bg-white dark:bg-black border-t border-neutral-200 dark:border-neutral-800 pt-2 px-3 pb-[calc(0.5rem+env(safe-area-inset-bottom,0px))] sm:bottom-5 sm:left-1/2 sm:-translate-x-1/2 sm:w-auto sm:min-w-[340px] sm:max-w-md sm:rounded-full sm:border sm:px-6 sm:py-2 text-primary shadow-none transition-all duration-200"
        aria-label="Mobile Navigation Bar"
      >
      {/* 1. Home Feed */}
      <Link
        to="/"
        className={`flex-1 sm:flex-initial flex flex-col items-center justify-center py-1 sm:px-3 transition-all ${
          isHome
            ? 'text-accent'
            : 'text-secondary hover:text-primary'
        }`}
        title="Home Feed"
      >
        <div className={`p-1.5 rounded-full transition-colors ${isHome ? 'bg-accent-soft text-accent' : ''}`}>
          <Home className={`w-5 h-5 ${isHome ? 'fill-current' : ''}`} />
        </div>
      </Link>

      {/* 2. Unified Search & Explore */}
      <Link
        to="/explore"
        className={`flex-1 sm:flex-initial flex flex-col items-center justify-center py-1 sm:px-3 transition-all ${
          isExplore
            ? 'text-accent'
            : 'text-secondary hover:text-primary'
        }`}
        title="Search & Explore"
      >
        <div className={`p-1.5 rounded-full transition-colors ${isExplore ? 'bg-accent-soft text-accent' : ''}`}>
          <Search className="w-5 h-5" />
        </div>
      </Link>

      {/* 3. Direct Messages */}
      <Link
        to="/messages"
        className={`flex-1 sm:flex-initial flex flex-col items-center justify-center py-1 sm:px-3 transition-all ${
          isMessages
            ? 'text-accent'
            : 'text-secondary hover:text-primary'
        }`}
        title="Direct Messages"
      >
        <div className={`relative p-1.5 rounded-full transition-colors ${isMessages ? 'bg-accent-soft text-accent' : ''}`}>
          <Send className="w-5 h-5" />
          {unreadMessages > 0 && (
            <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-black" />
          )}
        </div>
      </Link>

      {/* 4. Profile Avatar */}
      <Link
        to={profileHref}
        className={`flex-1 sm:flex-initial flex flex-col items-center justify-center py-1 sm:px-3 transition-all ${
          isProfile
            ? 'text-accent'
            : 'text-secondary hover:text-primary'
        }`}
        title="My Profile"
      >
        <div className="relative">
          <div className={`h-7 w-7 rounded-full overflow-hidden border transition-all ${
            isProfile ? 'ring-2 ring-accent border-transparent scale-105' : 'border-neutral-300 dark:border-neutral-700 hover:opacity-90'
          }`}>
            {profile?.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt={profile?.display_name || 'Profile'}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="h-full w-full flex items-center justify-center text-xs font-semibold bg-neutral-100 dark:bg-neutral-800 text-primary">
                {(profile?.display_name || user?.email || 'U')[0].toUpperCase()}
              </div>
            )}
          </div>
          {unreadNotifications > 0 && (
            <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white dark:ring-black" />
          )}
        </div>
      </Link>
      </nav>
    </>
  );
}
