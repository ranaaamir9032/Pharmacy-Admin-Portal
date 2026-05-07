import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { backendClient } from '@/lib/api/backend-client';
import { CreateProductInput } from '@/validators/create-product.schema';
import { transformFormToMedicinePayload } from '@/lib/api/transform-medicine-form';

// GET - Fetch all products
export async function GET() {
  try {
    const products = await backendClient.getProducts();
    return NextResponse.json({ products }, { status: 200 });
  } catch (error: any) {
    console.error('Error fetching products:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch products' },
      { status: 500 }
    );
  }
}

// POST - Create a new product/medicine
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

    const body: CreateProductInput = await request.json();
    console.log('[POST /api/products] Received form data:', body);

    const backendPayload = transformFormToMedicinePayload(body);
    console.log('[POST /api/products] Transformed payload:', backendPayload);

    const result = await backendClient.request<any>('/medicines', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(backendPayload),
    });

    console.log('[POST /api/products] Medicine created:', result?.id);

    return NextResponse.json({ product: result }, { status: 201 });
  } catch (error: any) {
    console.error('[POST /api/products] Error:', {
      message: error?.message,
      name: error?.name,
      stack: error?.stack,
      response: error?.response,
      data: error?.data,
    });

    let errorMessage = 'Failed to create product';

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
