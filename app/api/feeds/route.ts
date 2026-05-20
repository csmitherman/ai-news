import { NextResponse } from 'next/server';
import { fetchAllFeeds } from '@/lib/feeds';

export const dynamic = 'force-dynamic';

export async function GET() {
  const data = await fetchAllFeeds();
  return NextResponse.json(data);
}
