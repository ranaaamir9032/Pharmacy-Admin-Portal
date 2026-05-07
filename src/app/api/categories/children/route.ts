import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { backendClient, getBackendApiBaseUrl } from '@/lib/api/backend-client';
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
    const q = new URLSearchParams();
    searchParams.forEach((value, key) => {
      q.append(key, value);
    });
    const qs = q.toString();

    console.log('[GET /api/categories/children] Fetching child categories...');
    console.log('[GET /api/categories/children] Backend URL:', getBackendApiBaseUrl());

    let result: unknown;
    try {
      result = await backendClient.request<unknown>(
        `/categories/children${qs ? `?${qs}` : ''}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );
    } catch (backendError: any) {
      console.error('[GET /api/categories/children] Backend request failed:', {
        message: backendError?.message,
        status: backendError?.status,
        data: backendError?.data,
      });

      if (backendError?.status === 504) {
        throw new Error(
          'Backend server timeout. Please check if the backend is running and the /categories/children endpoint exists.'
        );
      } else if (backendError?.status === 503) {
        throw new Error(
          'Backend server is not reachable. Check BACKEND_API_URL in .env.local and that the API process is running.'
        );
      }
      throw backendError;
    }

    const { items, meta } = extractPaginatedList(result);
    console.log('[GET /api/categories/children] Response rows:', items.length, meta);

    return NextResponse.json(result, { status: 200 });
  } catch (error: any) {
    console.error('[GET /api/categories/children] Error:', {
      message: error?.message,
      name: error?.name,
      stack: error?.stack,
      response: error?.response,
      data: error?.data,
    });

    let errorMessage = 'Failed to fetch child categories';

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
