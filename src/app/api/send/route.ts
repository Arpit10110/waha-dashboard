import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { phone, message } = await request.json();

    if (!phone || !message) {
      return NextResponse.json(
        { error: 'Phone and message are required' },
        { status: 400 }
      );
    }
    const chatId = `${phone.replace(/\+/g, '')}@c.us`;
    if(!process.env.WAHA_BASE_URL || !process.env.WAHA_API_KEY){
      return NextResponse.json(
        { error: 'WAHA_BASE_URL or WAHA_API_KEY is not defined' },
        { status: 500 }
      );
    }
    const response = await fetch(`${process.env.WAHA_BASE_URL}/api/sendText`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Api-Key': process.env.WAHA_API_KEY,
      },
      body: JSON.stringify({
        session: 'default',
        chatId: chatId,
        text: message,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
        console.error('WAHA Error:', data);
        return NextResponse.json(data, { status: response.status });
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('Send API Error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
