import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { backendClient } from '@/lib/api/backend-client';
import { CreateProductInput } from '@/validators/create-product.schema';
import { transformFormToMedicinePayload } from '@/lib/api/transform-medicine-form';

// PUT - Update a product/medicine
export async function PUT(
  request: NextRequest,
  { params }: { params: { slug: string } }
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

    const { slug } = params;
    const body: CreateProductInput = await request.json();
    console.log('[PUT /api/products/:slug] Received form data:', body);

    const backendPayload = transformFormToMedicinePayload(body);
    console.log('[PUT /api/products/:slug] Transformed payload:', backendPayload);

    const result = await backendClient.request<any>(`/medicines/${slug}`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(backendPayload),
    });

    console.log('[PUT /api/products/:slug] Medicine updated:', result?.id);

    return NextResponse.json({ product: result }, { status: 200 });
  } catch (error: any) {
    console.error('[PUT /api/products/:slug] Error:', {
      message: error?.message,
      name: error?.name,
      stack: error?.stack,
      response: error?.response,
      data: error?.data,
    });

    let errorMessage = 'Failed to update product';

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
