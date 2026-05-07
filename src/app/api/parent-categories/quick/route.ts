import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { backendClient } from '@/lib/api/backend-client';
import { z } from 'zod';

const quickSchema = z.object({
  name: z.string().min(1, { message: 'Category name is required' }),
  slug: z.string().optional(),
});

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
    const validatedData = quickSchema.parse(body);

    const slug =
      validatedData.slug?.trim() ||
      validatedData.name.toLowerCase().replace(/\s+/g, '-');

    const result = await backendClient.createParentCategory(
      {
        name: validatedData.name,
        slug,
      },
      accessToken
    );

    return NextResponse.json(result, { status: 201 });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }

    let errorMessage = 'Failed to create parent category';
    if (error?.data?.error?.message) {
      errorMessage = error.data.error.message;
    } else if (typeof error?.data?.error === 'string') {
      errorMessage = error.data.error;
    } else if (error?.message) {
      errorMessage = error.message;
    }

    return NextResponse.json(
      { error: errorMessage, details: error?.data },
      { status: error?.status || 500 }
    );
  }
}
