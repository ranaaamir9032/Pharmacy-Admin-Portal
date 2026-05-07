import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { backendClient } from '@/lib/api/backend-client';
import { extractPaginatedList } from '@/lib/utils/paginated-list-response';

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
    const parentsOnly = searchParams.get('parents_only') === 'true';
    const parentId = searchParams.get('parent_id');
    const includeChildren = searchParams.get('include_children') === 'true';
    const page = searchParams.get('page');
    const limit = searchParams.get('limit');

    console.log('[GET /api/categories] Query params:', {
      parentsOnly,
      parentId,
      includeChildren,
      page,
      limit,
    });

    let result: unknown;

    if (parentsOnly) {
      const pq = new URLSearchParams();
      pq.set('include_children', 'true');
      if (page) pq.append('page', page);
      if (limit) pq.append('limit', limit);
      result = await backendClient.request<unknown>(`/parent-categories?${pq.toString()}`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
    } else {
      const q = new URLSearchParams();
      if (parentId) q.append('parent_id', parentId);
      if (includeChildren) q.append('include_children', 'true');
      if (page) q.append('page', page);
      if (limit) q.append('limit', limit);
      const qs = q.toString();
      result = await backendClient.request<unknown>(`/categories${qs ? `?${qs}` : ''}`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
    }

    const { items, meta } = extractPaginatedList(result);
    console.log('[GET /api/categories] Rows:', items.length, meta);

    return NextResponse.json(result, { status: 200 });
  } catch (error: any) {
    console.error('[GET /api/categories] Error:', {
      message: error?.message,
      name: error?.name,
      stack: error?.stack,
      response: error?.response,
      data: error?.data,
    });

    let errorMessage = 'Failed to fetch categories';

    if (error?.data?.error?.message) {
      errorMessage = error.data.error.message;
    } else if (error?.data?.error) {
      errorMessage =
        typeof error.data.error === 'string'
          ? error.data.error
          : error.data.error.message || JSON.stringify(error.data.error);
    } else if (error?.data?.message) {
      errorMessage = error.data.message;
    } else if (error?.message) {
      errorMessage = error.message;
    }

    return NextResponse.json(
      {
        error: errorMessage,
        details: error?.data || error?.response,
      },
      { status: 500 }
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
    console.log('[POST /api/categories] Request body:', body);

    const { z } = await import('zod');
    const createCategorySchema = z.object({
      name: z.string().min(1, { message: 'Category name is required' }),
      slug: z.string().optional(),
      parent_id: z.string().nullable().optional(),
      description: z.string().optional(),
      display_type: z.string().optional(),
      thumbnail_url: z.string().optional(),
    });

    const validatedData = createCategorySchema.parse(body);

    console.log('[POST /api/categories] Calling backend with:', validatedData);

    const backendPayload: any = {
      name: validatedData.name,
    };

    if (validatedData.slug) {
      backendPayload.slug = validatedData.slug;
    }
    if (validatedData.parent_id !== undefined && validatedData.parent_id !== null) {
      backendPayload.parent_id = validatedData.parent_id;
    }
    if (validatedData.description) {
      backendPayload.description = validatedData.description;
    }
    if (validatedData.display_type) {
      backendPayload.display_type = validatedData.display_type;
    }
    if (validatedData.thumbnail_url) {
      backendPayload.thumbnail_url = validatedData.thumbnail_url;
    }

    console.log('[POST /api/categories] Backend payload:', backendPayload);

    const result = await backendClient.request<any>('/categories', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(backendPayload),
    });

    console.log('[POST /api/categories] Backend response:', result);

    return NextResponse.json(result, { status: 201 });
  } catch (error: any) {
    console.error('[POST /api/categories] Error:', {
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

    let errorMessage = 'Failed to create category';

    if (error?.data?.error?.message) {
      errorMessage = error.data.error.message;
    } else if (error?.data?.error) {
      errorMessage =
        typeof error.data.error === 'string'
          ? error.data.error
          : error.data.error.message || JSON.stringify(error.data.error);
    } else if (error?.data?.message) {
      errorMessage = error.data.message;
    } else if (error?.message) {
      errorMessage = error.message;
    }

    return NextResponse.json(
      {
        error: errorMessage,
        details: error?.data || error?.response,
      },
      { status: 500 }
    );
  }
}
