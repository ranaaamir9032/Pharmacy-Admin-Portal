import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { backendClient } from '@/lib/api/backend-client';
import { z } from 'zod';

const createParentCategoryBodySchema = z.object({
  name: z.string().min(1, { message: 'Name is required' }),
  slug: z.string().optional(),
});

export async function GET(request: NextRequest) {
  try {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    });

    const accessToken = (token as any)?.accessToken;

    if (!accessToken) {
      return NextResponse.json(
        { error: 'Unauthorized. Please sign in.' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const q = new URLSearchParams();
    const includeChildren = searchParams.get('include_children');
    if (includeChildren === 'false') {
      q.set('include_children', 'false');
    } else {
      q.set('include_children', 'true');
    }
    const page = searchParams.get('page');
    const limit = searchParams.get('limit');
    if (page) q.append('page', page);
    if (limit) q.append('limit', limit);

    const result = await backendClient.request<unknown>(
      `/parent-categories?${q.toString()}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    return NextResponse.json(result, { status: 200 });
  } catch (error: any) {
    console.error('[GET /api/parent-categories]', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch parent categories' },
      { status: error?.status || 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    });

    const accessToken = (token as any)?.accessToken;

    if (!accessToken) {
      return NextResponse.json(
        { error: 'Unauthorized. Please sign in.' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validated = createParentCategoryBodySchema.parse(body);

    const slug =
      validated.slug?.trim() ||
      validated.name.toLowerCase().replace(/\s+/g, '-');

    const result = await backendClient.request<unknown>('/parent-categories', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name: validated.name, slug }),
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }
    console.error('[POST /api/parent-categories]', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create parent category' },
      { status: error?.status || 500 }
    );
  }
}
