import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { backendClient } from '@/lib/api/backend-client';
import { z } from 'zod';

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  slug: z.string().optional(),
});

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    const { id } = params;
    const row = await backendClient.request<unknown>(`/parent-categories/${id}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    return NextResponse.json(row, { status: 200 });
  } catch (error: any) {
    console.error('[GET /api/parent-categories/[id]]', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch parent category' },
      { status: error?.status === 404 ? 404 : 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    const { id } = params;
    const body = await request.json();
    const validated = updateSchema.parse(body);

    const result = await backendClient.request<unknown>(`/parent-categories/${id}`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(validated),
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }
    console.error('[PUT /api/parent-categories/[id]]', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update parent category' },
      { status: error?.status || 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    const { id } = params;
    const result = await backendClient.request<unknown>(`/parent-categories/${id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    return NextResponse.json(
      typeof result === 'object' && result !== null
        ? { message: 'Parent category deleted', ...(result as Record<string, unknown>) }
        : { message: 'Parent category deleted' },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('[DELETE /api/parent-categories/[id]]', error);
    return NextResponse.json(
      { error: error.message || 'Failed to delete parent category' },
      { status: error?.status || 500 }
    );
  }
}
