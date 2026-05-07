import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { backendClient } from '@/lib/api/backend-client';
import { z } from 'zod';

const createParentCategorySchema = z.object({
  name: z.string().min(1, { message: 'Category name is required' }),
  slug: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    // Get the JWT token which contains the accessToken
    const token = await getToken({ 
      req: request,
      secret: process.env.NEXTAUTH_SECRET 
    });

    console.log('[POST /api/categories/parent] Token:', token ? 'Found' : 'Not found');

    const accessToken = (token as any)?.accessToken;

    if (!accessToken) {
      console.error('[POST /api/categories/parent] No access token found');
      return NextResponse.json(
        { error: 'Unauthorized. Please sign in.' },
        { status: 401 }
      );
    }

    const body = await request.json();
    console.log('[POST /api/categories/parent] Request body:', body);

    const validatedData = createParentCategorySchema.parse(body);

    // Generate slug from name if not provided
    const slug = validatedData.slug || validatedData.name.toLowerCase().replace(/\s+/g, '-');

    console.log('[POST /api/categories/parent] Calling backend with:', { name: validatedData.name, slug });

    // Call backend with token in headers
    const result = await backendClient.createParentCategory(
      {
        name: validatedData.name,
        slug,
      },
      accessToken
    );

    console.log('[POST /api/categories/parent] Backend response:', result);

    return NextResponse.json(result, { status: 201 });
  } catch (error: any) {
    console.error('[POST /api/categories/parent] Error:', {
      message: error?.message,
      name: error?.name,
      stack: error?.stack,
      response: error?.response,
      data: error?.data,
    });

    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }

    // Handle backend client errors - extract the actual error message
    let errorMessage = 'Failed to create parent category';
    
    if (error?.data?.error?.message) {
      // Prisma error or backend error with message
      errorMessage = error.data.error.message;
    } else if (error?.data?.error) {
      // Error object that needs stringification
      errorMessage = typeof error.data.error === 'string' 
        ? error.data.error 
        : error.data.error.message || JSON.stringify(error.data.error);
    } else if (error?.data?.message) {
      errorMessage = error.data.message;
    } else if (error?.message) {
      errorMessage = error.message;
    } else if (error?.error) {
      errorMessage = typeof error.error === 'string' ? error.error : error.error.message || JSON.stringify(error.error);
    }
    
    return NextResponse.json(
      { 
        error: errorMessage,
        details: error?.data || error?.response 
      },
      { status: 500 }
    );
  }
}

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
    q.set('include_children', 'true');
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
    console.error('Error fetching parent categories:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch parent categories' },
      { status: 500 }
    );
  }
}
