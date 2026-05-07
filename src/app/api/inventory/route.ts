import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { backendClient } from '@/lib/api/backend-client';

// GET - Get all inventory batches (Admin only)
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

    // Get query parameters
    const { searchParams } = new URL(request.url);
    const variantId = searchParams.get('variant_id');
    const expired = searchParams.get('expired');
    const status = searchParams.get('status');

    // Build query string for backend
    const queryParams = new URLSearchParams();
    if (variantId) queryParams.append('variant_id', variantId);
    if (expired !== null) queryParams.append('expired', expired);
    if (status) queryParams.append('status', status);

    const queryString = queryParams.toString();
    const endpoint = `/inventory${queryString ? `?${queryString}` : ''}`;

    console.log('[GET /api/inventory] Fetching inventory with params:', {
      variantId,
      expired,
      status,
    });

    // Call backend API to fetch inventory
    const result = await backendClient.request<any>(endpoint, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    });

    console.log('[GET /api/inventory] Inventory fetched:', result?.count || 0);

    // Backend returns: { success: true, count: number, data: [...] }
    return NextResponse.json(result, { status: 200 });
  } catch (error: any) {
    console.error('[GET /api/inventory] Error:', {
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

// POST - Create inventory batch (Admin only)
export async function POST(request: NextRequest) {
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

    const body = await request.json();
    console.log('[POST /api/inventory] Received batch data:', body);

    // Transform frontend payload to backend format
    const backendPayload: any = {
      variant_id: body.variant_id || body.variantId,
      batch_number: body.batch_number || body.batchNumber,
      quantity: body.quantity ? Number(body.quantity) : undefined,
      purchase_price: body.purchase_price || body.purchasePrice ? Number(body.purchase_price || body.purchasePrice) : undefined,
      expiry_date: body.expiry_date || body.expiryDate,
      received_at: body.received_at || body.receivedAt,
      status: body.status || 'active',
    };

    // Remove undefined fields
    Object.keys(backendPayload).forEach((key) => {
      if (backendPayload[key] === undefined) {
        delete backendPayload[key];
      }
    });

    console.log('[POST /api/inventory] Transformed payload:', backendPayload);

    // Call backend API to create inventory batch
    const result = await backendClient.request<any>('/inventory', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(backendPayload),
    });

    console.log('[POST /api/inventory] Inventory batch created:', result?.data?.id);

    return NextResponse.json(result, { status: 201 });
  } catch (error: any) {
    console.error('[POST /api/inventory] Error:', {
      message: error?.message,
      name: error?.name,
      stack: error?.stack,
      response: error?.response,
      data: error?.data,
    });

    let errorMessage = 'Failed to create inventory batch';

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
