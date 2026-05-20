import { fetchAllFeeds } from '@/lib/feeds';
import FeedClient from '@/components/FeedClient';

export default async function Home() {
  const data = await fetchAllFeeds();
  return <FeedClient initial={{ items: data.items, fetchedAt: data.fetchedAt }} />;
}
