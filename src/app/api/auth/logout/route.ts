import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { backendClient } from '@/lib/api/backend-client';

export async function POST(request: NextRequest) {
  try {
    // Get the JWT token which contains the accessToken
    const token = await getToken({ 
      req: request,
      secret: process.env.NEXTAUTH_SECRET 
    });

    const accessToken = (token as any)?.accessToken;

    if (accessToken) {
      // Call backend logout API
      try {
        console.log('[LOGOUT] Calling backend logout API');
        await backendClient.logout(accessToken);
        console.log('[LOGOUT] Backend logout successful');
      } catch (error: any) {
        // Log error but don't fail - logout should succeed even if backend call fails
        console.error('[LOGOUT] Backend logout error:', error?.message);
      }
    } else {
      console.warn('[LOGOUT] No access token found in JWT, skipping backend logout');
    }

    return NextResponse.json(
      { message: 'Logout successful' },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('[LOGOUT] Logout error:', error);
    return NextResponse.json(
      { error: 'Failed to logout' },
      { status: 500 }
    );
  }
}
