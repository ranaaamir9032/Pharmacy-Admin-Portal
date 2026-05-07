import { NextRequest, NextResponse } from 'next/server';
import { backendClient } from '@/lib/api/backend-client';

// GET - Get inventory by variant (Public endpoint)
export async function GET(
  request: NextRequest,
  { params }: { params: { variantId: string } }
) {
  try {
    const { variantId } = params;

    console.log('[GET /api/inventory/variant/:variantId] Fetching inventory for variant:', variantId);

    // Call backend API to fetch inventory by variant
    const result = await backendClient.request<any>(`/inventory/variant/${variantId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    console.log('[GET /api/inventory/variant/:variantId] Inventory fetched:', result?.count || 0);

    // Backend returns: { success: true, count: number, data: [...] }
    return NextResponse.json(result, { status: 200 });
  } catch (error: any) {
    console.error('[GET /api/inventory/variant/:variantId] Error:', {
      message: error?.message,
      name: error?.name,
      stack: error?.stack,
      response: error?.response,
      data: error?.data,
    });

    let errorMessage = 'Failed to fetch inventory';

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
