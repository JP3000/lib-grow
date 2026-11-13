import { NextResponse } from 'next/server';
import { getProfile } from '@/lib/growth';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(getProfile());
}
