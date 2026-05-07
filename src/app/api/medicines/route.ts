import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { backendClient } from '@/lib/api/backend-client';
import { extractPaginatedList } from '@/lib/utils/paginated-list-response';

// GET - Fetch medicines with optional filters
export async function GET(request: NextRequest) {
  try {
    // Get authentication token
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
    const categoryId = searchParams.get('category_id');
    const search = searchParams.get('search');
    const requiresPrescription = searchParams.get('requires_prescription');
    const isActive = searchParams.get('is_active');
    const status = searchParams.get('status');
    const page = searchParams.get('page');
    const limit = searchParams.get('limit');

    const queryParams = new URLSearchParams();
    if (categoryId) queryParams.append('category_id', categoryId);
    if (search) queryParams.append('search', search);
    if (requiresPrescription !== null && requiresPrescription !== '')
      queryParams.append('requires_prescription', requiresPrescription);
    if (isActive !== null && isActive !== '') queryParams.append('is_active', isActive);
    if (status) queryParams.append('status', status);
    if (page) queryParams.append('page', page);
    if (limit) queryParams.append('limit', limit);

    const queryString = queryParams.toString();
    const endpoint = `/medicines${queryString ? `?${queryString}` : ''}`;

    console.log('[GET /api/medicines] Fetching medicines with params:', {
      categoryId,
      search,
      requiresPrescription,
      isActive,
      status,
      page,
      limit,
    });

    const result = await backendClient.request<unknown>(endpoint, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    });

    const { items, meta } = extractPaginatedList(result);
    console.log('[GET /api/medicines] Response rows:', items.length, meta);


    return NextResponse.json(result, { status: 200 });
  } catch (error: any) {
    console.error('[GET /api/medicines] Error:', {
      message: error?.message,
      name: error?.name,
      stack: error?.stack,
      response: error?.response,
      data: error?.data,
    });

    let errorMessage = 'Failed to fetch medicines';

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
      { error: errorMessage, details: error?.data || error?.response },
      { status: 500 }
    );
  }
}
