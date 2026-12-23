import React, { useState, useEffect } from 'react';
import { useFeed } from '../features/posts/useFeed';
import { usePosts } from '../features/posts/usePosts';
import { PostComposer } from '../features/posts/PostComposer';
import { PostCard } from '../features/posts/PostCard';
import { StoriesBar } from '../features/stories/StoriesBar';
import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { Skeleton } from '../components/Skeleton';
import { RefreshCw, Sparkles, Bell, Search, Compass, Bookmark } from 'lucide-react';
import { Wordmark } from '../components/Wordmark';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';
import { useNotifications } from '../features/notifications/useNotifications';
import { Toast } from '../components/Toast';

export function FeedPage() {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const { posts, isLoading, isLoadingMore, hasMore, error, loadMore, refresh } = useFeed();
  const { deletePost, updatePost } = usePosts();
  const { unreadCount: unreadNotifications } = useNotifications();
  const [feedPosts, setFeedPosts] = useState([]);
  const [toastMessage, setToastMessage] = useState(null);
  const [quickSearch, setQuickSearch] = useState('');

  useEffect(() => {
    setFeedPosts(posts);
  }, [posts]);

  const showToast = (message, type = 'success') => {
    setToastMessage({ message, type });
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handlePostCreated = (newPost) => {
    // Refresh feed to get complete joined data
    refresh();
    showToast('Post published successfully');
  };

  const handlePostDeleted = async (postId) => {
    await deletePost(postId);
    setFeedPosts((prev) => prev.filter((p) => p.id !== postId));
    showToast('Post deleted successfully');
  };

  const handlePostUpdated = async (postId, updates) => {
    const updated = await updatePost(postId, updates);
    setFeedPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, ...updated } : p))
    );
  };

  const handleQuickSearch = (e) => {
    e.preventDefault();
    if (quickSearch.trim()) {
      navigate(`/explore?q=${encodeURIComponent(quickSearch.trim())}`);
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-3 sm:px-5 lg:px-8 py-0 sm:py-6">
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 w-full max-w-sm px-4">
          <Toast
            type={toastMessage.type}
            message={toastMessage.message}
            onClose={() => setToastMessage(null)}
          />
        </div>
      )}

      {/* Mobile Sticky Frosted Top Bar (< lg) */}
      <div className="lg:hidden sticky top-0 z-30 -mx-3 sm:-mx-5 px-4 py-3 mb-4 bg-page/90 backdrop-blur-md border-b border-border/70 flex items-center justify-between">
        <Wordmark size="md" />
        <div className="flex items-center gap-1">
          <Link
            to="/notifications"
            className="relative p-2 rounded-full text-secondary hover:text-primary hover:bg-surface transition-colors"
            title="Notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadNotifications > 0 && (
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-page" />
            )}
          </Link>
          <button
            type="button"
            onClick={refresh}
            disabled={isLoading}
            className="flex items-center p-2 rounded-full text-secondary hover:text-primary hover:bg-surface transition-colors disabled:opacity-50"
            title="Refresh feed"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main 2-Column Desktop Grid (Feed + Right Discovery Rail on xl+) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        {/* Center Feed Column */}
        <div className="xl:col-span-8 w-full max-w-2xl mx-auto">
          {/* Desktop Header Bar */}
          <div className="hidden lg:flex items-center justify-between mb-5 px-1">
            <h1 className="text-lg font-semibold text-primary tracking-tight">
              Home Feed
            </h1>
            <button
              type="button"
              onClick={refresh}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-secondary hover:text-primary hover:bg-surface border border-transparent hover:border-border transition-colors disabled:opacity-50"
              title="Refresh feed"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>

          {/* Post creation box */}
          <div className="mb-4 sm:mb-5">
            <PostComposer onPostCreated={handlePostCreated} />
          </div>

          {/* Stories Bar */}
          <div className="mb-4 sm:mb-5">
            <StoriesBar />
          </div>

      {/* Error Banner */}
      {error && (
        <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-xs text-red-600 dark:text-red-400">
          <p className="font-medium">Could not load latest posts</p>
          <p className="mt-1 opacity-90">{error}</p>
        </div>
      )}

      {/* Loading Skeleton */}
      {isLoading && feedPosts.length === 0 ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-xl border border-border bg-surface p-4 space-y-3">
              <div className="flex items-center gap-3">
                <Skeleton className="w-10 h-10 rounded-full" />
                <div className="space-y-1.5 flex-1">
                  <Skeleton className="w-32 h-4 rounded" />
                  <Skeleton className="w-20 h-3 rounded" />
                </div>
              </div>
              <Skeleton className="w-full h-16 rounded-lg" />
            </div>
          ))}
        </div>
      ) : feedPosts.length === 0 ? (
        /* Empty State */
        <EmptyState
          icon={Sparkles}
          title="Your feed is quiet"
          description="Follow creative minds or share your first post to bring your feed to life."
          action={
            <Link to="/explore">
              <Button variant="primary" size="sm">
                Explore Community
              </Button>
            </Link>
          }
        />
      ) : (
        /* Post Stream */
        <div className="space-y-4">
          {feedPosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onPostDeleted={handlePostDeleted}
              onPostUpdated={handlePostUpdated}
            />
          ))}

          {/* Load More Button */}
          {hasMore && (
            <div className="pt-4 pb-8 text-center">
              <Button
                variant="outline"
                size="md"
                onClick={loadMore}
                isLoading={isLoadingMore}
                disabled={isLoadingMore}
                className="w-full sm:w-auto"
              >
                Load older posts
              </Button>
            </div>
          )}
        </div>
      )}
        </div>

        {/* Desktop Right Discovery Rail (xl+) */}
        <aside className="hidden xl:block xl:col-span-4 sticky top-6 space-y-4">
          <form onSubmit={handleQuickSearch} className="relative">
            <Search className="w-4 h-4 text-secondary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={quickSearch}
              onChange={(e) => setQuickSearch(e.target.value)}
              placeholder="Search people or posts..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-surface text-xs text-primary placeholder:text-secondary focus:outline-none focus:ring-2 focus:ring-accent/40"
            />
          </form>

          <div className="rounded-xl border border-border bg-surface p-4 space-y-3 shadow-sm">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-secondary">
              Quick Access
            </h2>
            <div className="space-y-1.5">
              <Link
                to="/explore"
                className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-primary hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors"
              >
                <Compass className="w-4 h-4 text-accent" />
                <span>Explore Community</span>
              </Link>
              <Link
                to="/saved"
                className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-primary hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors"
              >
                <Bookmark className="w-4 h-4 text-accent" />
                <span>Saved Posts</span>
              </Link>
              {profile?.username && (
                <Link
                  to={`/profile/${profile.username}`}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-primary hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors"
                >
                  <Sparkles className="w-4 h-4 text-accent" />
                  <span>View @{profile.username}</span>
                </Link>
              )}
            </div>
          </div>

          <div className="px-2 text-[11px] text-secondary flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <Link to="/terms" className="hover:text-primary transition-colors">Terms</Link>
            <span>·</span>
            <Link to="/privacy" className="hover:text-primary transition-colors">Privacy</Link>
            <span>·</span>
            <span>Veyra © {new Date().getFullYear()}</span>
            <span>·</span>
            <span>
              Built by{' '}
              <a
                href="https://abdalle-portfolio.netlify.app"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-primary hover:text-accent underline underline-offset-2 transition-colors"
              >
                Abdalle
              </a>
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}

