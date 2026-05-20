import Parser from 'rss-parser';

export type FeedCategory = 'news' | 'developer' | 'research' | 'community';

export interface FeedSource {
  name: string;
  url: string;
  category: FeedCategory;
  color: string;
}

export interface FeedItem {
  id: string;
  title: string;
  link: string;
  pubDate: string;
  excerpt: string;
  source: string;
  category: FeedCategory;
  color: string;
}

export const FEED_SOURCES: FeedSource[] = [
  // Developer
  { name: 'Hacker News', url: 'https://hnrss.org/newest?q=AI+OR+LLM+OR+GPT+OR+Claude+OR+Gemini+OR+Anthropic+OR+OpenAI&points=30', category: 'developer', color: 'bg-orange-500' },
  { name: 'Hugging Face', url: 'https://huggingface.co/blog/feed.xml', category: 'developer', color: 'bg-yellow-500' },
  // News
  { name: 'The Verge', url: 'https://www.theverge.com/ai-artificial-intelligence/rss/index.xml', category: 'news', color: 'bg-purple-500' },
  { name: 'TechCrunch', url: 'https://techcrunch.com/category/artificial-intelligence/feed/', category: 'news', color: 'bg-green-500' },
  { name: 'VentureBeat', url: 'https://venturebeat.com/category/ai/feed/', category: 'news', color: 'bg-blue-500' },
  { name: 'MIT Tech Review', url: 'https://www.technologyreview.com/feed/', category: 'news', color: 'bg-red-600' },
  { name: 'Wired AI', url: 'https://www.wired.com/feed/tag/ai/latest/rss', category: 'news', color: 'bg-gray-500' },
  { name: 'Ars Technica', url: 'https://feeds.arstechnica.com/arstechnica/technology-lab', category: 'news', color: 'bg-red-500' },
  // Research labs
  { name: 'OpenAI', url: 'https://openai.com/news/rss.xml', category: 'research', color: 'bg-teal-500' },
  { name: 'Google DeepMind', url: 'https://deepmind.google/blog/rss/', category: 'research', color: 'bg-indigo-500' },
  { name: 'arXiv cs.AI', url: 'https://arxiv.org/rss/cs.AI', category: 'research', color: 'bg-pink-500' },
  { name: 'arXiv cs.LG', url: 'https://arxiv.org/rss/cs.LG', category: 'research', color: 'bg-pink-400' },
  // Community
  { name: 'r/MachineLearning', url: 'https://www.reddit.com/r/MachineLearning/.rss', category: 'community', color: 'bg-orange-600' },
  { name: 'r/LocalLLaMA', url: 'https://www.reddit.com/r/LocalLLaMA/.rss', category: 'community', color: 'bg-orange-400' },
  { name: 'r/artificial', url: 'https://www.reddit.com/r/artificial/.rss', category: 'community', color: 'bg-orange-300' },
];

const parser = new Parser({
  timeout: 8000,
  headers: {
    'User-Agent': 'Mozilla/5.0 (compatible; AINewsFeed/1.0)',
  },
  customFields: {
    item: [['media:thumbnail', 'thumbnail']],
  },
});

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanExcerpt(raw: string, sourceName: string): string {
  if (sourceName === 'Hacker News') return '';
  return stripHtml(raw).slice(0, 200);
}

async function fetchFeed(source: FeedSource): Promise<FeedItem[]> {
  try {
    const feed = await parser.parseURL(source.url);
    return (feed.items || []).slice(0, 20).map((item) => {
      const raw = item.contentSnippet || item.content || item.summary || '';
      const excerpt = cleanExcerpt(raw, source.name);
      const pubDate = item.pubDate || item.isoDate || new Date().toISOString();
      return {
        id: `${source.name}-${item.link || item.title}-${pubDate}`,
        title: stripHtml(item.title || 'Untitled'),
        link: item.link || '',
        pubDate,
        excerpt,
        source: source.name,
        category: source.category,
        color: source.color,
      };
    });
  } catch {
    return [];
  }
}

export async function fetchAllFeeds(): Promise<{ items: FeedItem[]; fetchedAt: string; errors: string[] }> {
  const results = await Promise.allSettled(FEED_SOURCES.map(fetchFeed));

  const items: FeedItem[] = [];
  const errors: string[] = [];

  results.forEach((result, i) => {
    if (result.status === 'fulfilled') {
      items.push(...result.value);
    } else {
      errors.push(FEED_SOURCES[i].name);
    }
  });

  items.sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime());

  return { items, fetchedAt: new Date().toISOString(), errors };
}
