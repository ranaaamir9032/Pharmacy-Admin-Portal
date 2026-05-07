import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { backendClient } from '@/lib/api/backend-client';
import { z } from 'zod';

const updateCategorySchema = z.object({
  name: z.string().min(1).optional(),
  slug: z.string().optional(),
  parent_id: z.string().nullable().optional(),
  description: z.string().optional(),
  display_type: z.string().optional(),
  thumbnail_url: z.string().optional(),
});

// GET handler - Fetch a single category by ID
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
    console.log('[GET /api/categories/[id]] Fetching category:', id);

    // Call backend to get category
    const category = await backendClient.request<any>(`/categories/${id}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    console.log('[GET /api/categories/[id]] Category fetched:', category?.id);

    return NextResponse.json(category, { status: 200 });
  } catch (error: any) {
    console.error('[GET /api/categories/[id]] Error:', {
      message: error?.message,
      name: error?.name,
      stack: error?.stack,
      response: error?.response,
      data: error?.data,
    });

    let errorMessage = 'Failed to fetch category';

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

    // Handle 404 specifically
    if (error?.status === 404 || errorMessage.includes('not found')) {
      return NextResponse.json(
        { error: 'Category not found' },
        { status: 404 }
      );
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

// PUT handler - Update a category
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
    console.log('[PUT /api/categories/[id]] Updating category:', id, body);

    // Validate input
    const validatedData = updateCategorySchema.parse(body);
    console.log('[PUT /api/categories/[id]] Validated data:', validatedData);

    // Map frontend fields to backend fields
    const backendPayload: any = {};
    if (validatedData.name !== undefined) {
      backendPayload.name = validatedData.name;
    }
    if (validatedData.slug !== undefined) {
      backendPayload.slug = validatedData.slug;
    }
    if (validatedData.parent_id !== undefined) {
      backendPayload.parentId = validatedData.parent_id;
    }
    if (validatedData.description !== undefined) {
      backendPayload.description = validatedData.description;
    }
    if (validatedData.display_type !== undefined) {
      backendPayload.displayType = validatedData.display_type;
    }
    if (validatedData.thumbnail_url !== undefined) {
      backendPayload.thumbnailUrl = validatedData.thumbnail_url;
    }

    console.log('[PUT /api/categories/[id]] Backend payload:', backendPayload);

    // Call backend to update category
    const result = await backendClient.request<any>(`/categories/${id}`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(backendPayload),
    });

    console.log('[PUT /api/categories/[id]] Category updated:', result?.id);

    return NextResponse.json(result, { status: 200 });
  } catch (error: any) {
    console.error('[PUT /api/categories/[id]] Error:', {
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

    let errorMessage = 'Failed to update category';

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

// DELETE handler - Delete a category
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
    console.log('[DELETE /api/categories/[id]] Deleting category:', id);

    // Call backend to delete category
    const result = await backendClient.request<any>(`/categories/${id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    console.log('[DELETE /api/categories/[id]] Category deleted:', id);

    return NextResponse.json(
      { message: 'Category deleted successfully', ...result },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('[DELETE /api/categories/[id]] Error:', {
      message: error?.message,
      name: error?.name,
      stack: error?.stack,
      response: error?.response,
      data: error?.data,
    });

    let errorMessage = 'Failed to delete category';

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

    // Handle 404 specifically
    if (error?.status === 404 || errorMessage.includes('not found')) {
      return NextResponse.json(
        { error: 'Category not found' },
        { status: 404 }
      );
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
