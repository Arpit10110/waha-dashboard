import { NextResponse } from 'next/server';
import { getMessages } from '@/lib/messageStore';

export const dynamic = 'force-dynamic';

export async function GET() {
  const messages = getMessages();
  return NextResponse.json(messages);
}
