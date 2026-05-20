'use client';

import { useState, useEffect, useCallback } from 'react';
import type { FeedItem, FeedCategory } from '@/lib/feeds';
import { FEED_SOURCES } from '@/lib/feeds';

const CATEGORY_LABELS: Record<FeedCategory, string> = {
  news: 'news',
  developer: 'dev',
  research: 'research',
  community: 'community',
};

const CATEGORIES: FeedCategory[] = ['news', 'developer', 'research', 'community'];

function timeAgo(dateStr: string): string {
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return '';
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`;
  return `${Math.floor(seconds / 86400)}d`;
}

function ArticleCard({ item, index }: { item: FeedItem; index: number }) {
  return (
    <a
      href={item.link}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex gap-4 py-4 border-b border-white/5 hover:border-white/10 transition-all"
    >
      {/* Index */}
      <span className="font-mono text-xs text-white/20 w-6 shrink-0 pt-0.5 group-hover:text-emerald-400/60 transition-colors">
        {String(index + 1).padStart(2, '0')}
      </span>

      {/* Content */}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2 mb-1.5">
          <SourceBadgeInline color={item.color} name={item.source} />
          <span className="font-mono text-[10px] text-white/25">{timeAgo(item.pubDate)}</span>
        </div>

        <h2 className="text-sm font-semibold text-white/80 group-hover:text-white leading-snug transition-colors mb-1">
          {item.title}
          <span className="inline-block ml-1 opacity-0 group-hover:opacity-60 transition-opacity text-emerald-400 text-xs">↗</span>
        </h2>

        {item.excerpt && (
          <p className="font-mono text-[11px] text-white/30 line-clamp-1 leading-relaxed">{item.excerpt}</p>
        )}
      </div>
    </a>
  );
}

// Map Tailwind bg class to a readable color string for inline styles
const COLOR_MAP: Record<string, string> = {
  'bg-orange-500': '#f97316',
  'bg-yellow-500': '#eab308',
  'bg-purple-500': '#a855f7',
  'bg-green-500': '#22c55e',
  'bg-blue-500': '#3b82f6',
  'bg-red-600': '#dc2626',
  'bg-gray-500': '#6b7280',
  'bg-red-500': '#ef4444',
  'bg-teal-500': '#14b8a6',
  'bg-indigo-500': '#6366f1',
  'bg-pink-500': '#ec4899',
  'bg-pink-400': '#f472b6',
  'bg-orange-600': '#ea580c',
  'bg-orange-400': '#fb923c',
  'bg-orange-300': '#fdba74',
};

function SourceBadgeInline({ color, name }: { color: string; name: string }) {
  const hex = COLOR_MAP[color] ?? '#6b7280';
  return (
    <span
      className="font-mono text-[10px] px-1.5 py-0.5 rounded border tracking-wider uppercase"
      style={{ color: hex, borderColor: `${hex}40` }}
    >
      {name}
    </span>
  );
}

function SourceBadge({ color, name, active, onClick }: { color: string; name: string; active: boolean; onClick: () => void }) {
  const hex = COLOR_MAP[color] ?? '#6b7280';
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-1.5 font-mono text-[10px] tracking-wider uppercase px-2 py-1 rounded border transition-all"
      style={{
        borderColor: active ? hex : 'rgba(255,255,255,0.08)',
        color: active ? hex : 'rgba(255,255,255,0.25)',
        backgroundColor: active ? `${hex}12` : 'transparent',
      }}
    >
      {name}
    </button>
  );
}

export default function FeedClient({ initial }: { initial: { items: FeedItem[]; fetchedAt: string } }) {
  const [items, setItems] = useState<FeedItem[]>(initial.items);
  const [fetchedAt, setFetchedAt] = useState(initial.fetchedAt);
  const [loading, setLoading] = useState(false);
  const [activeCategories, setActiveCategories] = useState<Set<FeedCategory>>(new Set(CATEGORIES));
  const [activeSources, setActiveSources] = useState<Set<string>>(new Set(FEED_SOURCES.map((s) => s.name)));
  const [search, setSearch] = useState('');
  const [showSources, setShowSources] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/feeds');
      const data = await res.json();
      setItems(data.items);
      setFetchedAt(data.fetchedAt);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const id = setInterval(refresh, 15 * 60 * 1000);
    return () => clearInterval(id);
  }, [refresh]);

  function toggleCategory(cat: FeedCategory) {
    setActiveCategories((prev) => {
      const next = new Set(prev);
      next.has(cat) ? next.delete(cat) : next.add(cat);
      return next;
    });
  }

  function toggleSource(name: string) {
    setActiveSources((prev) => {
      const next = new Set(prev);
      next.has(name) ? next.delete(name) : next.add(name);
      return next;
    });
  }

  const filtered = items.filter((item) => {
    if (!activeCategories.has(item.category)) return false;
    if (!activeSources.has(item.source)) return false;
    if (search) {
      const q = search.toLowerCase();
      return item.title.toLowerCase().includes(q) || item.excerpt.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white selection:bg-emerald-400/20">
      {/* Subtle grid overlay */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.015) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.015) 1px, transparent 1px)`,
          backgroundSize: '40px 40px',
        }}
      />

      <div className="relative max-w-2xl mx-auto px-6 py-12">
        {/* Header */}
        <header className="mb-10">
          <div className="flex items-start justify-between mb-6">
            <div>
              <p className="font-mono text-xs text-emerald-400/70 mb-2 tracking-widest">→ init//</p>
              <h1 className="text-2xl font-bold tracking-tight text-white">AI News Feed</h1>
              <p className="font-mono text-xs text-white/30 mt-1">
                {loading ? 'fetching...' : `${filtered.length} articles · ${timeAgo(fetchedAt)} ago`}
              </p>
            </div>
            <button
              onClick={refresh}
              disabled={loading}
              className="font-mono text-xs px-3 py-1.5 border border-white/10 hover:border-emerald-400/40 hover:text-emerald-400 text-white/40 rounded transition-all disabled:opacity-30 tracking-wider"
            >
              {loading ? '...' : '↺ refresh'}
            </button>
          </div>

          {/* Search */}
          <div className="relative mb-5">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs text-white/25">{'>'}</span>
            <input
              type="text"
              placeholder="search articles_"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white/[0.03] border border-white/10 rounded pl-7 pr-4 py-2.5 font-mono text-xs text-white placeholder-white/20 focus:outline-none focus:border-emerald-400/30 transition-colors"
            />
          </div>

          {/* Category filters */}
          <div className="flex flex-wrap gap-1.5 mb-3">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => toggleCategory(cat)}
                className={`font-mono text-[10px] tracking-widest uppercase px-2.5 py-1 rounded transition-all ${
                  activeCategories.has(cat)
                    ? 'text-emerald-400 border border-emerald-400/30 bg-emerald-400/5'
                    : 'text-white/25 border border-white/10 hover:text-white/40'
                }`}
              >
                {CATEGORY_LABELS[cat]}
              </button>
            ))}
            <button
              onClick={() => setShowSources((v) => !v)}
              className={`ml-auto font-mono text-[10px] tracking-widest uppercase px-2.5 py-1 rounded border transition-all ${
                showSources
                  ? 'text-emerald-400 border-emerald-400/30 bg-emerald-400/5'
                  : 'text-white/25 border-white/10 hover:text-white/40'
              }`}
            >
              sources {showSources ? '▲' : '▼'}
            </button>
          </div>

          {/* Source toggles */}
          {showSources && (
            <div className="flex flex-wrap gap-1.5 p-3 bg-white/[0.02] rounded border border-white/5">
              {FEED_SOURCES.map((src) => (
                <SourceBadge
                  key={src.name}
                  color={src.color}
                  name={src.name}
                  active={activeSources.has(src.name)}
                  onClick={() => toggleSource(src.name)}
                />
              ))}
            </div>
          )}
        </header>

        {/* Divider */}
        <div className="flex items-center gap-3 mb-6">
          <span className="font-mono text-[10px] text-white/20 tracking-widest">01 // FEED</span>
          <div className="flex-1 h-px bg-white/5" />
        </div>

        {/* Feed */}
        {filtered.length === 0 ? (
          <p className="font-mono text-xs text-white/25 py-12 text-center">no articles match //</p>
        ) : (
          <div>
            {filtered.map((item, i) => (
              <ArticleCard key={item.id} item={item} index={i} />
            ))}
          </div>
        )}

        {/* Footer */}
        <footer className="mt-12 pt-6 border-t border-white/5">
          <p className="font-mono text-[10px] text-white/15 tracking-widest text-center">
            {FEED_SOURCES.length} sources · auto-refresh 15m // built with Next.js
          </p>
        </footer>
      </div>
    </div>
  );
}
