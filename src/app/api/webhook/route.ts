import { NextResponse } from 'next/server';
import { addMessage } from '@/lib/messageStore';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    console.log('Webhook received:', body);

    const { event, payload } = body;

    if (event === 'message' || event === 'message.any') {
      const messageData = payload || body; 
      const message = {
        id: messageData.id || `msg-${Date.now()}`,
        from: messageData.from || 'unknown',
        body: messageData.body || '',
        timestamp: messageData.timestamp || Date.now(),
        fromMe: messageData.fromMe || false,
        hasMedia: messageData.hasMedia || false,
        event: event
      };

      addMessage(message);
    } else if (event === 'message.edited' || event === 'message.revoked') {
        const messageData = payload || body; 
        const message = {
            id: messageData.id || `evt-${Date.now()}`,
            from: messageData.from || 'unknown',
            body: `[${event}] ${messageData.body || ''}`,
            timestamp: messageData.timestamp || Date.now(),
            fromMe: messageData.fromMe || false,
            hasMedia: messageData.hasMedia || false,
            event: event
        };
        addMessage(message);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json({ success: false, error: 'Invalid request' }, { status: 400 });
  }
}

export async function GET() {
    return NextResponse.json({ status: 'Webhook endpoint is active' });
}
