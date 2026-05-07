import { NextResponse } from 'next/server';
import { db } from '@/server/db';

// Check if any users exist in the database
export async function GET() {
  try {
    const userCount = await db.user.count();
    return NextResponse.json({ hasUsers: userCount > 0, count: userCount });
  } catch (error) {
    console.error('Error checking users:', error);
    return NextResponse.json(
      { hasUsers: false, error: 'Failed to check users' },
      { status: 500 }
    );
  }
}
