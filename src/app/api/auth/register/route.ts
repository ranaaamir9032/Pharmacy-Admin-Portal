import { NextRequest, NextResponse } from 'next/server';
import { registerSchema } from '@/validators/register.schema';
import { backendClient } from '@/lib/api/backend-client';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate input
    const validatedData = registerSchema.parse(body);
    
    // Call backend API
    const result = await backendClient.register({
      name: validatedData.name,
      email: validatedData.email,
      password: validatedData.password,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error: any) {
    console.error('Registration error:', error);
    
    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      );
    }

    // Handle backend API errors
    const errorMessage = error.message || 'Failed to register user';
    const statusCode = error.status || 500;

    return NextResponse.json(
      { error: errorMessage },
      { status: statusCode }
    );
  }
}
