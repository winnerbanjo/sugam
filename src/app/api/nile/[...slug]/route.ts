import { NextRequest, NextResponse } from 'next/server';

const NILE_API_BASE = (process.env.NEXT_PUBLIC_NILE_API_URL || 'https://api.nile.ng').replace(/\/$/, '');
const NILE_API_KEY = process.env.NEXT_PUBLIC_NILE_API_KEY || 'pk_live_-yRL-Qwa7l5Z90edscNrGs8PpUNNwahLCMN5AGX_VaY';

async function forwardRequest(
  req: NextRequest,
  context: { params: Promise<{ slug: string[] }> }
) {
  const { slug } = await context.params;
  const path = slug.join('/');
  const searchParams = req.nextUrl.searchParams.toString();
  const targetUrl = `${NILE_API_BASE}/${path}${searchParams ? `?${searchParams}` : ''}`;

  const headers: Record<string, string> = {
    'Content-Type': req.headers.get('content-type') || 'application/json',
    Accept: 'application/json',
    'x-api-key': NILE_API_KEY,
  };

  const cartId = req.headers.get('x-anonymous-cart-id');
  if (cartId) headers['x-anonymous-cart-id'] = cartId;

  const auth = req.headers.get('authorization');
  if (auth) headers['Authorization'] = auth;

  let body: string | undefined = undefined;
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    body = await req.text();
  }

  try {
    const res = await fetch(targetUrl, {
      method: req.method,
      headers,
      body,
      cache: 'no-store',
    });

    const data = await res.text();
    return new NextResponse(data, {
      status: res.status,
      headers: {
        'Content-Type': res.headers.get('content-type') || 'application/json',
      },
    });
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : 'Failed to communicate with Nile upstream';
    return NextResponse.json(
      { error: { code: 'proxy_error', message: errorMessage } },
      { status: 502 }
    );
  }
}

export const GET = forwardRequest;
export const POST = forwardRequest;
export const PUT = forwardRequest;
export const PATCH = forwardRequest;
export const DELETE = forwardRequest;
