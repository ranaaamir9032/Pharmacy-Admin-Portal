import { NextResponse } from 'next/server';
import { backendClient } from '@/lib/api/backend-client';

// Test endpoint to verify backend connection
export async function GET() {
  try {
    // Test login with dummy credentials to see the error
    const result = await backendClient.login({
      email: 'test@test.com',
      password: 'test',
    });
    
    return NextResponse.json({ 
      success: true, 
      message: 'Backend is reachable',
      result 
    });
  } catch (error: any) {
    return NextResponse.json({ 
      success: false, 
      error: error.message,
      details: error.stack 
    }, { status: 500 });
  }
}
