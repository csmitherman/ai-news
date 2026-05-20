# AI News Feed

A personal AI news aggregator that pulls 15 RSS feeds into a single ranked feed — no API keys, no accounts, no noise. Built for developers who want to stay current without doomscrolling five different tabs.

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06B6D4?style=flat-square&logo=tailwindcss)

## Features

- **15 sources across 4 categories** — news, developer, research, and community
- **Zero API keys** — everything is pulled from public RSS feeds
- **Server-side aggregation** — no CORS issues, fast initial load
- **Search + filtering** — by category or individual source
- **Auto-refresh** every 15 minutes with a manual refresh button
- **Sorted by recency** — newest articles always at the top

## Sources

| Category | Sources |
|---|---|
| **News** | The Verge, TechCrunch, VentureBeat, MIT Tech Review, Wired AI, Ars Technica |
| **Developer** | Hacker News (AI-filtered, 30+ pts), Hugging Face Blog |
| **Research** | OpenAI, Google DeepMind, arXiv cs.AI, arXiv cs.LG |
| **Community** | r/MachineLearning, r/LocalLLaMA, r/artificial |

## Getting Started

```bash
git clone https://github.com/your-username/ai-news-feed.git
cd ai-news-feed
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Adding Sources

All feed sources live in [`lib/feeds.ts`](lib/feeds.ts). Add an entry to `FEED_SOURCES`:

```ts
{ name: 'My Source', url: 'https://example.com/feed.xml', category: 'news', color: 'bg-sky-500' }
```

Categories: `news` · `developer` · `research` · `community`

## Stack

- **Next.js 16** (App Router, server components)
- **TypeScript**
- **Tailwind CSS 4**
- **rss-parser** for feed fetching and parsing
