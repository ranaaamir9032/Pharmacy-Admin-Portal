import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { backendClient } from '@/lib/api/backend-client';

// PUT - Update inventory batch (Admin only)
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    const { id } = params;
    const body = await request.json();
    console.log('[PUT /api/inventory/:id] Updating batch:', id, body);

    // Transform frontend payload to backend format (snake_case)
    const backendPayload: any = {};
    
    if (body.batch_number !== undefined || body.batchNumber !== undefined) {
      backendPayload.batch_number = body.batch_number || body.batchNumber;
    }
    if (body.original_quantity !== undefined || body.originalQuantity !== undefined) {
      backendPayload.original_quantity = Number(body.original_quantity || body.originalQuantity);
    }
    if (body.remaining_quantity !== undefined || body.remainingQuantity !== undefined) {
      backendPayload.remaining_quantity = Number(body.remaining_quantity || body.remainingQuantity);
    }
    if (body.purchase_price !== undefined || body.purchasePrice !== undefined) {
      backendPayload.purchase_price = body.purchase_price || body.purchasePrice 
        ? Number(body.purchase_price || body.purchasePrice) 
        : null;
    }
    if (body.expiry_date !== undefined || body.expiryDate !== undefined) {
      backendPayload.expiry_date = body.expiry_date || body.expiryDate;
    }
    if (body.received_at !== undefined || body.receivedAt !== undefined) {
      backendPayload.received_at = body.received_at || body.receivedAt;
    }
    if (body.status !== undefined) {
      backendPayload.status = body.status;
    }
    if (body.is_expired !== undefined || body.isExpired !== undefined) {
      backendPayload.is_expired = Boolean(body.is_expired || body.isExpired);
    }

    console.log('[PUT /api/inventory/:id] Transformed payload:', backendPayload);

    // Call backend API to update inventory batch
    const result = await backendClient.request<any>(`/inventory/${id}`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(backendPayload),
    });

    console.log('[PUT /api/inventory/:id] Inventory batch updated:', result?.data?.id);

    return NextResponse.json(result, { status: 200 });
  } catch (error: any) {
    console.error('[PUT /api/inventory/:id] Error:', {
      message: error?.message,
      name: error?.name,
      stack: error?.stack,
      response: error?.response,
      data: error?.data,
    });

    let errorMessage = 'Failed to update inventory batch';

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
