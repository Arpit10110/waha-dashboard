import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';


export async function GET() {
  try {
    if(!process.env.WAHA_BASE_URL || !process.env.WAHA_API_KEY){
      return NextResponse.json(
        { error: 'WAHA_BASE_URL or WAHA_API_KEY is not defined' },
        { status: 500 }
      );
    }
    const response = await fetch(`${process.env.WAHA_BASE_URL}/api/sessions?all=true`, {
      method: 'GET',
      headers: {
        'X-Api-Key': process.env.WAHA_API_KEY,
      },
    });

    if (!response.ok) {
         return NextResponse.json([], { status: 200 });
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Session GET Error:', error);
    return NextResponse.json([], { status: 200 }); 
  }
}

export async function POST(request: Request) {
  try {
    const { action } = await request.json();

    if (!action || (action !== 'start' && action !== 'stop')) {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }
    if(!process.env.WAHA_BASE_URL || !process.env.WAHA_API_KEY){
      return NextResponse.json(
        { error: 'WAHA_BASE_URL or WAHA_API_KEY is not defined' },
        { status: 500 }
      );
    }
    const endpoint = `${process.env.WAHA_BASE_URL}/api/sessions/default/${action}`;
    
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'X-Api-Key': process.env.WAHA_API_KEY,
      },
    });
    
    const data = await response.json().catch(() => ({})); 

    if (!response.ok) {
        return NextResponse.json(data, { status: response.status });
    }

    return NextResponse.json({ success: true, ...data });

  } catch (error) {
    console.error('Session POST Error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
